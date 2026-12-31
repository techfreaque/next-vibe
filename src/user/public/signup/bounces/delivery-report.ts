import "server-only";

import { isIP } from "node:net";

import { beginPhase } from "next-vibe/tasks/watchdog/phase-tracker";

import { parseMail } from "@/messenger/mail-parser/parse-mail";

import {
  SignupBounceReason,
  type SignupBounceReasonValue,
} from "../bounce-reason";

export interface FailedRecipient {
  temporary?: true;
  delayed?: true;
  smtpStatus?: string;
  deliveryStatus?: string;
  remoteSmtpStatus?: string;
  remoteEnhancedStatus?: string;
  remoteGreetingRefusal?: true;
  remoteMta?: string;
  relayConnectFailure?: "timeout" | "refused" | "unreachable";
  /** The relay found no mail server because the recipient's DNS fails. */
  domainUnresolved?: true;
  policy?: { status: string; block?: "S3150" | "sender-blocklisted" };
  recipient: string;
  reason: typeof SignupBounceReasonValue;
}

export interface DeliveryReport {
  failures: FailedRecipient[];
  delivery?: { envelopeId: string; recipients: string[] };
  complaint?: true;
  /** Who complained, when the report names the address. */
  complainant?: string;
  messageId?: string;
  envelopeMessageId?: string;
  reportedAt?: Date;
  reportingMta?: string;
  relayQueueId?: string;
  sentAt?: Date;
  sender?: string;
  subject?: string;
}

export function isRecipientDeliveryFailure(failure: FailedRecipient): boolean {
  return (
    !failure.relayConnectFailure &&
    !failure.policy?.block &&
    (failure.reason === SignupBounceReason.MAILBOX_FULL ||
      (failure.domainUnresolved && !failure.delayed) ||
      (!failure.temporary && !failure.delayed))
  );
}

function readHeaders(block: string): Map<string, string> {
  const headers = new Map<string, string>();
  const unfolded = block.replace(/\r?\n[ \t]+/g, " ");
  for (const line of unfolded.split(/\r?\n/)) {
    const match = /^([\w-]+):[ \t]*(.*)$/.exec(line);
    if (match) {
      headers.set(match[1].toLowerCase(), match[2].trim());
    }
  }
  return headers;
}

function dnsMta(header: string | undefined): string | undefined {
  const host = /^dns;\s*([a-z0-9.-]{1,253})$/i
    .exec(header ?? "")?.[1]
    ?.toLowerCase()
    .replace(/\.$/, "");
  return host &&
    !isIP(host) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(
      host,
    )
    ? host
    : undefined;
}

function postfixConnectDiagnostic(diagnostic: string):
  | {
      remoteMta: string | undefined;
      failure: NonNullable<FailedRecipient["relayConnectFailure"]>;
    }
  | undefined {
  // Postfix can omit Remote-MTA when the connection never opened. Keep
  // the validated DNS target and reason, never the address or raw text.
  const [, host, reason] =
    /^x-postfix;\s*(?:delivery temporarily suspended:\s*)?connect to ([a-z0-9.-]{1,253})\[[a-f0-9:.]+\]:\d{1,5}: (Connection timed out|Connection refused|No route to host|Network is unreachable)\.?$/i.exec(
      diagnostic,
    ) ?? [];
  if (!host || !reason) {
    return undefined;
  }
  const normalized = reason.toLowerCase();
  return {
    remoteMta: dnsMta(`dns; ${host}`),
    failure:
      normalized === "connection timed out"
        ? "timeout"
        : normalized === "connection refused"
          ? "refused"
          : "unreachable",
  };
}

/** Postfix's own words after a DNS failure for the recipient's domain or its mail server. */
const DOMAIN_UNRESOLVED =
  /^x-postfix;\s*(?:delivery temporarily suspended:\s*)?host or domain name not found\. name service error for name=/i;

function recipientAddress(value: string): string | undefined {
  return /^(?:rfc822;\s*|utf-8;\s*)?<?([^\s<>,;@]+@[^\s<>,;@]+)>?$/iu
    .exec(value.trim())?.[1]
    ?.toLowerCase();
}

/**
 * The provider refuses our sending address, not the recipient. Deutsche
 * Telekom does so in its greeting, without an enhanced status, so Postfix
 * reports it as a temporary 4.x failure and three signups of a t-online.de
 * customer failed without an alert (prod 2026-12-25).
 */
const SENDER_BLOCK =
  /(?:sending ip|ip address|their network|your network).{0,180}(?:block[- ]?list|black[- ]?list|blocked)|\b(?:bad|poor|low) reputation\b/i;

function classify(diagnostic: string): typeof SignupBounceReasonValue {
  if (
    SENDER_BLOCK.test(diagnostic) ||
    /\b5\.7\.\d{1,3}\b|mail flow rule|not permitted to receive email from outside|external senders? (?:are |is )?not (?:allowed|permitted)/i.test(
      diagnostic,
    )
  ) {
    return SignupBounceReason.POLICY;
  }
  if (
    /\b5\.1\.(?:1|10)\b|user unknown|(?:recipient|address|account|mailbox).{0,70}(?:not found|does not exist|doesn.t exist)/i.test(
      diagnostic,
    )
  ) {
    return SignupBounceReason.MAILBOX_MISSING;
  }
  if (
    /\b[45]\.2\.2\b|mailbox full|out of storage space|over quota|quota exceeded/i.test(
      diagnostic,
    )
  ) {
    return SignupBounceReason.MAILBOX_FULL;
  }
  return SignupBounceReason.OTHER;
}

function policyEvidence(diagnostic: string): FailedRecipient["policy"] {
  const status = /\b5\.7\.\d{1,3}\b/.exec(diagnostic)?.[0];
  if (status && /\bS3150\b/i.test(diagnostic)) {
    return { status, block: "S3150" };
  }
  const anyStatus =
    status ?? /\b[45]\.\d{1,3}\.\d{1,3}\b/.exec(diagnostic)?.[0];
  if (anyStatus && SENDER_BLOCK.test(diagnostic)) {
    return { status: anyStatus, block: "sender-blocklisted" };
  }
  return status ? { status } : undefined;
}

function reportRecipient(fields: Map<string, string>): string | undefined {
  return (
    recipientAddress(fields.get("original-recipient") ?? "") ??
    recipientAddress(fields.get("final-recipient") ?? "")
  );
}

function deliveredRecipients(status: string): string[] {
  return status.split(/\r?\n[ \t]*\r?\n/).flatMap((block) => {
    const fields = readHeaders(block);
    if (
      fields.get("action")?.toLowerCase() !== "delivered" ||
      !/^2\.\d{1,3}\.\d{1,3}$/.test(fields.get("status") ?? "")
    ) {
      return [];
    }
    const recipient = reportRecipient(fields);
    return recipient ? [recipient] : [];
  });
}

function structuredFailures(status: string): FailedRecipient[] {
  const failures: FailedRecipient[] = [];
  for (const block of status.split(/\r?\n[ \t]*\r?\n/)) {
    const fields = readHeaders(block);
    const action = fields.get("action")?.toLowerCase();
    const code = fields.get("status") ?? "";
    const delayed = action === "delayed";
    if (!delayed && action !== "failed" && (action || !code.startsWith("5."))) {
      continue;
    }
    const recipient = reportRecipient(fields);
    if (recipient) {
      const remoteDiagnostic = fields.get("diagnostic-code") ?? "";
      const diagnostic = `${code} ${remoteDiagnostic}`;
      const policy = policyEvidence(diagnostic);
      const deliveryStatus = /^[45]\.\d{1,3}\.\d{1,3}$/.test(code)
        ? code
        : undefined;
      const [, greetingRefusal, remoteSmtpStatus, remoteEnhancedStatus] =
        /^(?:smtp;\s*|(x-postfix;.*?refused to talk to me:\s*))([45]\d{2})(?:[ -]|$)(?:([45]\.\d{1,3}\.\d{1,3})(?=\s|$))?/i.exec(
          remoteDiagnostic,
        ) ?? [];
      const connect = postfixConnectDiagnostic(remoteDiagnostic);
      const remoteMta = dnsMta(fields.get("remote-mta")) ?? connect?.remoteMta;
      const smtpStatus =
        policy?.status ??
        (/\b[45]\.\d{1,3}\.\d{1,3}\b/.exec(diagnostic)?.[0] || undefined);
      failures.push({
        recipient,
        reason: classify(diagnostic),
        ...(smtpStatus && { smtpStatus }),
        ...(deliveryStatus && { deliveryStatus }),
        ...(remoteSmtpStatus && { remoteSmtpStatus }),
        ...(remoteEnhancedStatus && { remoteEnhancedStatus }),
        ...(greetingRefusal && { remoteGreetingRefusal: true as const }),
        ...(remoteMta && { remoteMta }),
        ...(connect && { relayConnectFailure: connect.failure }),
        ...(DOMAIN_UNRESOLVED.test(remoteDiagnostic) && {
          domainUnresolved: true as const,
        }),
        ...(policy && { policy }),
        ...((connect ||
          delayed ||
          code.startsWith("4.") ||
          code === "5.4.7") && {
          temporary: true as const,
        }),
        ...(delayed && { delayed: true as const }),
      });
    }
  }
  return failures;
}

function textFailures(
  text: string,
  headerRecipients: string | undefined,
): FailedRecipient[] {
  const permanent =
    /\b5[0-9]{2}(?:[ -]|$)|\b5\.\d{1,3}\.\d{1,3}\b|mail flow rule|not permitted to receive email from outside/i.test(
      text,
    );
  const delayed =
    !permanent && /\b4[0-9]{2}(?:[ -]|$)|\b4\.\d{1,3}\.\d{1,3}\b/i.test(text);
  if (!permanent && !delayed) {
    return [];
  }
  const explicitRecipient =
    /(?:your message (?:wasn.t|was not|could not be) delivered to|temporary problem delivering your message to|delivery (?:has )?failed (?:permanently )?to:)\s*<?([^\s<>@]+@[^\s<>@,;)]+)/i.exec(
      text,
    )?.[1] ??
    /^delivery has failed to these recipients or groups:\s*(?:[^\r\n]*?\()?<?([^\s<>@]+@[^\s<>@,;)]+)>?\)?\s*$/im.exec(
      text,
    )?.[1];
  const recipients = headerRecipients?.split(",") ?? [explicitRecipient ?? ""];
  const policy = policyEvidence(text);
  const smtpStatus =
    policy?.status ??
    (/\b[45]\.\d{1,3}\.\d{1,3}\b/.exec(text)?.[0] || undefined);
  return recipients.flatMap((value) => {
    const recipient = recipientAddress(value);
    return recipient
      ? [
          {
            recipient,
            reason: classify(text),
            ...(smtpStatus && { smtpStatus }),
            ...(policy && { policy }),
            ...(delayed && {
              delayed: true as const,
              temporary: true as const,
            }),
          },
        ]
      : [];
  });
}

function originalMessageId(value: string | undefined): string | undefined {
  const id = /^<?([^<>\s]+@[^<>\s]+)>?$/.exec(value?.trim() ?? "")?.[1];
  return id ? `<${id}>` : undefined;
}

export async function parseDeliveryReport(
  raw: Buffer,
): Promise<DeliveryReport | null> {
  const root = readHeaders(raw.toString("utf8").split(/\r?\n\r?\n/, 1)[0]);
  const standardReport =
    /^multipart\/report\b.*\breport-type\s*=\s*"?delivery-status\b/i.test(
      root.get("content-type") ?? "",
    );
  const feedbackReport =
    /^multipart\/report\b.*\breport-type\s*=\s*"?feedback-report\b/i.test(
      root.get("content-type") ?? "",
    );
  const failedRecipients = root.get("x-failed-recipients");
  const deliveryAgent =
    /(?:mailer-daemon|postmaster)@|mail delivery (?:system|subsystem)/i.test(
      root.get("from") ?? "",
    );
  if (
    !standardReport &&
    !feedbackReport &&
    !deliveryAgent &&
    !failedRecipients
  ) {
    return null;
  }
  const endParse = beginPhase("signup-bounce:parse-delivery-report");
  const parsed = await parseMail(raw, {
    keepDeliveryStatus: true,
    keepCidLinks: true,
    skipTextToHtml: true,
    maxHtmlLengthToParse: 256_000,
  }).finally(endParse);
  const relaySender = parsed.from?.value[0]?.address ?? "";
  if (feedbackReport) {
    const fromSes =
      /^complaints@(?:[a-z0-9-]+\.)?email-abuse\.amazonses\.com$/i.test(
        relaySender,
      ) &&
      /\bdkim=pass\s+header\.d=amazonses\.com(?:\s|;|$)/i.test(
        parsed.headerLines.find(({ key }) => key === "authentication-results")
          ?.line ?? "",
      );
    const feedback = parsed.attachments
      .filter((part) => part.contentType === "message/feedback-report")
      .map((part) => readHeaders(part.content.toString("utf8")))
      .find((fields) => fields.get("feedback-type")?.toLowerCase() === "abuse");
    if (!fromSes || !feedback) {
      return null;
    }
    const complainant = recipientAddress(
      feedback.get("original-rcpt-to") ?? "",
    );
    return {
      failures: [],
      complaint: true,
      ...(complainant && { complainant }),
    };
  }
  const status = parsed.attachments
    .filter((part) => part.contentType === "message/delivery-status")
    .map((part) => part.content.toString("utf8"));
  const [text, quotedHeaders] = (parsed.text ?? "").split(
    /^original message headers\s*:/im,
    2,
  );
  const failures = status.length
    ? status.flatMap(structuredFailures)
    : textFailures(text, failedRecipients);
  const reportFields = status.map((part) =>
    readHeaders(part.split(/\r?\n[ \t]*\r?\n/, 1)[0]),
  );
  const envelopeIds = [
    ...new Set(
      reportFields
        .map((fields) => fields.get("original-envelope-id"))
        .filter((id) => id !== undefined),
    ),
  ];
  const [deliveryEnvelopeId] = envelopeIds;
  const confirmed = standardReport ? status.flatMap(deliveredRecipients) : [];
  const delivery =
    envelopeIds.length === 1 && deliveryEnvelopeId && confirmed.length > 0
      ? { envelopeId: deliveryEnvelopeId, recipients: [...new Set(confirmed)] }
      : undefined;
  if (!failures.length && !delivery) {
    return null;
  }

  const originalPart = parsed.attachments.find(
    (part) =>
      part.contentType === "message/rfc822" ||
      part.contentType === "text/rfc822-headers",
  );
  const originalSource = originalPart?.content ?? quotedHeaders?.trim();
  const original = originalSource
    ? await parseMail(originalSource, {
        keepCidLinks: true,
        skipHtmlToText: true,
        skipTextToHtml: true,
      })
    : undefined;
  // SES replaces Message-ID on delivery. The SMTP relay copies it to a
  // separate header before submitting the original message to SES.
  const preservedMessageId =
    standardReport &&
    originalPart &&
    /^mailer-daemon@(?:[a-z0-9-]+\.)?amazonses\.com$/i.test(relaySender) &&
    /@(?:[a-z0-9-]+\.)?amazonses\.com>$/i.test(original?.messageId ?? "")
      ? readHeaders(
          originalPart.content.toString("utf8").split(/\r?\n\r?\n/, 1)[0],
        ).get("x-original-transport-message-id")
      : undefined;
  const messageId = [
    preservedMessageId,
    original?.messageId,
    root.get("original-message-id"),
    root.get("x-original-message-id"),
    ...reportFields.map((fields) => fields.get("original-message-id")),
    parsed.inReplyTo,
  ]
    .map(originalMessageId)
    .find(Boolean);
  const reportingFields = reportFields.find((fields) =>
    dnsMta(fields.get("reporting-mta")),
  );
  const reportingMta = dnsMta(reportingFields?.get("reporting-mta"));
  const relayQueueId = /^[a-z0-9]{5,32}$/i.exec(
    reportingFields?.get("x-postfix-queue-id") ?? "",
  )?.[0];
  const envelopeMessageId = reportFields
    .map((fields) => fields.get("original-envelope-id"))
    .map((id) => originalMessageId(id?.replace(/~[a-f\d]{32}$/i, "")))
    .find((id) => id && /^<(?:delivery|lifecycle)-/.test(id));
  const dateHeader = root.get("date");
  const reportTimestamp = dateHeader ? Date.parse(dateHeader) : Number.NaN;
  return {
    failures,
    ...(delivery && { delivery }),
    messageId,
    ...(envelopeMessageId && { envelopeMessageId }),
    ...(reportingMta && { reportingMta }),
    ...(relayQueueId && { relayQueueId }),
    ...(Number.isFinite(reportTimestamp) && {
      reportedAt: new Date(reportTimestamp),
    }),
    sentAt: original?.date,
    sender: original?.from?.value[0]?.address?.toLowerCase(),
    subject: original?.subject,
  };
}
