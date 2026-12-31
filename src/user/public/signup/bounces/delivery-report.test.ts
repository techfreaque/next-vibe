import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

import { SignupBounceReason } from "../bounce-reason";
import {
  isRecipientDeliveryFailure,
  parseDeliveryReport,
} from "./delivery-report";
import { DeliveryReportParser } from "./delivery-report-parser";

async function sample(name: string): ReturnType<typeof parseDeliveryReport> {
  return parseDeliveryReport(
    await readFile(new URL(`./fixtures/${name}.eml`, import.meta.url)),
  );
}

describe("signup delivery reports", () => {
  it("preserves parsed reports when the mailbox uses a worker", async () => {
    const parser = new DeliveryReportParser();
    try {
      for (const name of ["rfc3464-mixed-outcomes", "office365-policy"]) {
        const raw = await readFile(
          new URL(`./fixtures/${name}.eml`, import.meta.url),
        );
        expect(await parser.parse(raw)).toEqual(await parseDeliveryReport(raw));
      }
    } finally {
      await parser.close();
    }
  });

  it("classifies the Office 365 external mail rule rejection", async () => {
    const report = await sample("office365-policy");
    expect(report).toMatchObject({
      failures: [
        {
          recipient: "student@live.cvesd.org",
          reason: SignupBounceReason.POLICY,
        },
      ],
      messageId: "<signup-office365@unbottled.ai>",
      subject: "Confirm my email",
      sender: "hi@unbottled.ai",
    });
  });

  it("extracts a provider-wide S3150 block from a folded Postfix report", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const report = await parseDeliveryReport(
      Buffer.from(
        raw
          .replaceAll("student@live.cvesd.org", "recipient@outlook.com")
          .replace(
            /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
            "Diagnostic-Code: smtp; 550 5.7.1 Messages from [203.0.113.8] weren’t sent.\n Part of their network is on our block list (S3150).",
          ),
      ),
    );
    expect(report?.failures).toEqual([
      {
        recipient: "recipient@outlook.com",
        reason: SignupBounceReason.POLICY,
        policy: { status: "5.7.1", block: "S3150" },
        smtpStatus: "5.7.1",
        deliveryStatus: "5.7.1",
        remoteSmtpStatus: "550",
        remoteEnhancedStatus: "5.7.1",
      },
    ]);
  });

  it.each(["failed", "delayed"])(
    "names a sender block refused in the greeting (%s, t-online.de)",
    async (action) => {
      const raw = await readFile(
        new URL("./fixtures/office365-policy.eml", import.meta.url),
        "utf8",
      );
      const report = await parseDeliveryReport(
        Buffer.from(
          raw
            .replaceAll("student@live.cvesd.org", "recipient@t-online.de")
            .replace("Action: failed", `Action: ${action}`)
            .replace("Status: 5.7.1", "Status: 4.0.0")
            .replace(
              /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
              "Diagnostic-Code: X-Postfix; host mx00.t-online.de[203.0.113.9] refused to talk to me:\n 554 IP=203.0.113.8 - None/bad reputation. Ask your postmaster for help or to\n contact the provider for reset. (NOWL)",
            ),
        ),
      );
      expect(report?.failures).toEqual([
        {
          recipient: "recipient@t-online.de",
          reason: SignupBounceReason.POLICY,
          smtpStatus: "4.0.0",
          deliveryStatus: "4.0.0",
          remoteSmtpStatus: "554",
          remoteGreetingRefusal: true,
          policy: { status: "4.0.0", block: "sender-blocklisted" },
          temporary: true,
          ...(action === "delayed" && { delayed: true }),
        },
      ]);
    },
  );

  it("classifies Gmail 550 5.1.1 and reads the returned message ID", async () => {
    const report = await sample("gmail-address-not-found");
    expect(report).toMatchObject({
      failures: [
        {
          recipient: "missing@example.com",
          reason: SignupBounceReason.MAILBOX_MISSING,
        },
      ],
      messageId: "<signup-gmail@unbottled.ai>",
    });
  });

  it("uses the relay's original message ID when SES rewrites the returned ID", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const ses = raw
      .replace(/^(From: ).*$/m, "$1MAILER-DAEMON@eu-north-1.amazonses.com")
      .replace(
        /^Message-ID: <signup-office365@unbottled\.ai>$/m,
        "Message-ID: <replacement@eu-north-1.amazonses.com>\n" +
          "X-Original-Transport-Message-ID: <signup-office365@unbottled.ai>",
      );
    expect(await parseDeliveryReport(Buffer.from(ses))).toMatchObject({
      messageId: "<signup-office365@unbottled.ai>",
      sender: "hi@unbottled.ai",
    });
    expect(
      await parseDeliveryReport(
        Buffer.from(
          ses.replace(
            "MAILER-DAEMON@eu-north-1.amazonses.com",
            "postmaster@example.com",
          ),
        ),
      ),
    ).toMatchObject({ messageId: "<replacement@eu-north-1.amazonses.com>" });
  });

  it("recognizes an authenticated SES abuse report as a complaint", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const complaint = raw
      .replace(
        /^From: .*$/m,
        "From: complaints@eu-north-1.email-abuse.amazonses.com\n" +
          "Authentication-Results: mx.example.com;\n" +
          " dkim=pass header.d=amazonses.com header.s=example;",
      )
      .replace("report-type=delivery-status", "report-type=feedback-report")
      .replace("message/delivery-status", "message/feedback-report")
      .replace(
        /Reporting-MTA:[\s\S]*?(?=\n--report)/,
        "Feedback-Type: abuse\nOriginal-Rcpt-To: <Reader@example.org>\n",
      );
    expect(await parseDeliveryReport(Buffer.from(complaint))).toMatchObject({
      complaint: true,
      complainant: "reader@example.org",
      failures: [],
    });
    expect(
      await parseDeliveryReport(
        Buffer.from(complaint.replace("dkim=pass", "dkim=fail")),
      ),
    ).toBeNull();
  });

  it("reads RFC 3464 recipients independently and flags a delay as temporary", async () => {
    const report = await sample("rfc3464-mixed-outcomes");
    expect(report).toEqual({
      failures: [
        {
          recipient: "full@example.org",
          reason: SignupBounceReason.MAILBOX_FULL,
          smtpStatus: "5.2.2",
          deliveryStatus: "5.2.2",
          remoteSmtpStatus: "552",
          remoteEnhancedStatus: "5.2.2",
        },
        {
          recipient: "delayed@example.org",
          reason: SignupBounceReason.MAILBOX_FULL,
          smtpStatus: "4.2.2",
          deliveryStatus: "4.2.2",
          remoteSmtpStatus: "452",
          remoteEnhancedStatus: "4.2.2",
          temporary: true,
          delayed: true,
        },
        {
          recipient: "other@example.org",
          reason: SignupBounceReason.OTHER,
          smtpStatus: "5.4.6",
          deliveryStatus: "5.4.6",
          remoteSmtpStatus: "554",
          remoteEnhancedStatus: "5.4.6",
        },
      ],
      messageId: undefined,
      reportingMta: "mx.example.org",
      reportedAt: new Date("2026-11-18T22:24:00Z"),
      sentAt: new Date("2026-11-18T22:23:00Z"),
      sender: "hi@unbottled.ai",
      subject: "Confirm my email",
    });
  });

  it("keeps the relay and recipient MX for a terminal transient reply", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const receipt = raw
      .replace(
        /^Reporting-MTA:.*$/m,
        "Reporting-MTA: dns; Relay.Example.org.\nX-Postfix-Queue-ID: 4dG6q76kLJz1234",
      )
      .replace(
        "Status: 5.7.1",
        "Status: 4.6.0\nRemote-MTA: dns; mx.example.org",
      )
      .replace(
        /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
        "Diagnostic-Code: smtp; 421 4.7.0 Temporary mail system problem",
      );
    const report = await parseDeliveryReport(Buffer.from(receipt));
    expect(report?.reportingMta).toBe("relay.example.org");
    expect(report?.relayQueueId).toBe("4dG6q76kLJz1234");
    expect(report?.failures).toMatchObject([
      {
        temporary: true,
        reason: SignupBounceReason.OTHER,
        deliveryStatus: "4.6.0",
        remoteSmtpStatus: "421",
        remoteEnhancedStatus: "4.7.0",
        remoteMta: "mx.example.org",
      },
    ]);
    expect(report?.failures[0]?.delayed).toBeUndefined();
    expect(report?.failures[0]?.remoteGreetingRefusal).toBeUndefined();
    const invalid = await parseDeliveryReport(
      Buffer.from(
        receipt
          .replace("dns; mx.example.org", "dns; private@example.org")
          .replace("4dG6q76kLJz1234", "private@example.org"),
      ),
    );
    expect(invalid?.failures[0]?.remoteMta).toBeUndefined();
    expect(invalid?.relayQueueId).toBeUndefined();
  });

  it("keeps a permanent dispatch failure from suppressing an address when Postfix could not connect", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const receipt = raw
      .replace("Status: 5.7.1", "Status: 5.4.0")
      .replace(
        /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
        "Diagnostic-Code: X-Postfix; delivery temporarily suspended: connect to\n mx.example.net[2001:db8::8]:25: Connection refused",
      );
    const report = await parseDeliveryReport(Buffer.from(receipt));
    expect(report?.failures).toMatchObject([
      {
        deliveryStatus: "5.4.0",
        remoteMta: "mx.example.net",
        relayConnectFailure: "refused",
        temporary: true,
      },
    ]);
    expect(report?.failures.filter(isRecipientDeliveryFailure)).toEqual([]);
    const addressOnly = await parseDeliveryReport(
      Buffer.from(
        receipt.replace(
          "mx.example.net[2001:db8::8]",
          "203.0.113.8.[203.0.113.8]",
        ),
      ),
    );
    expect(addressOnly?.failures[0]?.relayConnectFailure).toBe("refused");
    expect(addressOnly?.failures[0]?.remoteMta).toBeUndefined();
  });

  it("suppresses an address only once its domain stayed unresolved to the end", async () => {
    const raw = await readFile(
      new URL("./fixtures/office365-policy.eml", import.meta.url),
      "utf8",
    );
    const receipt = raw
      .replace("Status: 5.7.1", "Status: 4.4.3")
      .replace(
        /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
        "Diagnostic-Code: X-Postfix; Host or domain name not found. Name service error\n for name=example.net type=MX: Host not found, try again",
      );
    const failed = await parseDeliveryReport(Buffer.from(receipt));
    expect(failed?.failures).toMatchObject([
      { deliveryStatus: "4.4.3", domainUnresolved: true, temporary: true },
    ]);
    expect(failed?.failures.filter(isRecipientDeliveryFailure)).toHaveLength(1);
    const delayed = await parseDeliveryReport(
      Buffer.from(receipt.replace(/^Action: failed/im, "Action: delayed")),
    );
    expect(delayed?.failures[0]?.delayed).toBe(true);
    expect(delayed?.failures.filter(isRecipientDeliveryFailure)).toEqual([]);
  });

  it("accepts a Gmail failure without a structured MIME part", async () => {
    const report = await parseDeliveryReport(
      Buffer.from(
        [
          "From: Mail Delivery Subsystem <mailer-daemon@googlemail.com>",
          "Subject: Delivery Status Notification (Failure)",
          "In-Reply-To: <original@unbottled.ai>",
          "",
          "Your message wasn't delivered to missing@example.com because the address couldn't be found.",
          "",
          "550 5.1.1 The email account that you tried to reach does not exist.",
        ].join("\r\n"),
      ),
    );
    expect(report).toMatchObject({
      failures: [
        {
          recipient: "missing@example.com",
          reason: SignupBounceReason.MAILBOX_MISSING,
        },
      ],
      messageId: "<original@unbottled.ai>",
    });
    expect(report?.reportedAt).toBeUndefined();
  });

  it("recognizes a plain text mailbox-full delay", async () => {
    const report = await parseDeliveryReport(
      Buffer.from(
        [
          "From: Mail Delivery System <postmaster@example.com>",
          "In-Reply-To: <original@example.com>",
          "",
          "There was a temporary problem delivering your message to <recipient@example.com>.",
          "452 4.2.2 The recipient's inbox is out of storage space",
        ].join("\r\n"),
      ),
    );
    expect(report?.failures).toEqual([
      {
        recipient: "recipient@example.com",
        reason: SignupBounceReason.MAILBOX_FULL,
        smtpStatus: "4.2.2",
        temporary: true,
        delayed: true,
      },
    ]);
  });

  it("ignores ordinary emails quoting delivery errors", async () => {
    const result = await parseDeliveryReport(
      Buffer.from(
        "From: user@example.com\r\n\r\nYour message wasn't delivered to example@example.com. 550 5.1.1",
      ),
    );
    expect(result).toBeNull();
  });
});
