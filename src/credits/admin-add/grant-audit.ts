/**
 * Admin credit grant audit: who granted credits, from which surface, for whom.
 *
 * Every admin grant (grant-credits from web, CLI, MCP or a remote instance)
 * carries a CreditGrantActor. CreditRepository.addUserCredits writes it to
 * credit_grant_audit inside the grant's own transaction and refuses a grant
 * without one. After the grant commits, an alert mail goes to the ops inboxes
 * through the platform SYSTEM mailer (hi@). A failed alert is logged as an
 * error and never undoes the grant.
 *
 * Incident 2026-12-01: two grants (1 and 10,500 credits) reached a customer
 * account through a hole in the relay path, and nothing recorded or announced
 * who issued them.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { scopedTranslation as rolesTranslation } from "next-vibe/identity/roles/i18n";
import { users } from "next-vibe/identity/user/db";
import { readProxyCallerAddress } from "next-vibe/logger/http-client-address";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { remoteConnections } from "next-vibe/remote-connection/db";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import type { CreditGrantReasonValue } from "../enum";
import { scopedTranslation as creditsTranslation } from "../i18n";
import {
  type CreditGrantActor,
  maskGrantEmail,
  resolveGrantSurface,
} from "./grant-actor";

/** Ops inboxes that receive every admin credit grant alert. */
export const CREDIT_GRANT_ALERT_RECIPIENTS: readonly string[] = [
  "hi@unbottled.ai",
  "thea@unbottled.ai",
];

/** Build the actor of a grant from the handler's own call context. */
export async function buildCreditGrantActor(params: {
  user: JwtPayloadType;
  platform: Platform;
  request: NextRequest | undefined;
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
}): Promise<CreditGrantActor> {
  const { user, platform, request, toolExecutionContext: ctx, logger } = params;
  const actorUserId = user.isPublic ? null : user.id;
  const remoteInstanceId = ctx.remoteOriginInstanceId ?? null;
  let remoteUserId: string | null = null;
  if (actorUserId !== null && remoteInstanceId !== null) {
    try {
      const [row] = await db
        .select({ remoteUserId: remoteConnections.remoteUserId })
        .from(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, actorUserId),
            eq(remoteConnections.instanceId, remoteInstanceId),
          ),
        )
        .limit(1);
      remoteUserId = row?.remoteUserId ?? null;
    } catch (error) {
      logger.error("Credit grant audit: remote user lookup failed", {
        remoteInstanceId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  const authorization = request?.headers.get("authorization") ?? "";
  return {
    actorUserId,
    actorLeadId: user.leadId ?? null,
    actorRoles: [...user.roles],
    surface: resolveGrantSurface({
      platform,
      remoteOriginInstanceId: ctx.remoteOriginInstanceId,
      bearerAuth:
        ctx.remoteHttpDispatch === true ||
        authorization.toLowerCase().startsWith("bearer "),
      cronTaskId: ctx.cronTaskId,
    }),
    platform,
    remoteInstanceId,
    remoteUserId,
    threadId: ctx.threadId ?? null,
    toolCallId: ctx.callerToolCallId ?? ctx.currentToolMessageId ?? null,
    aiMessageId: ctx.aiMessageId ?? null,
    cronTaskId: ctx.cronTaskId ?? null,
    requestId: ctx.requestId ?? request?.headers.get("x-request-id") ?? null,
    ip: request ? readProxyCallerAddress(request.headers).ip : null,
  };
}

export interface CreditGrantAlertInput {
  targetUserId: string;
  targetEmail: string;
  amount: number;
  reason: CreditGrantReasonValue;
  packId: string | null;
  actor: CreditGrantActor;
  grantedAt: Date;
}

/** Plain-text alert body. Emails are masked; ids stay whole. */
export async function buildCreditGrantAlert(
  input: CreditGrantAlertInput,
  locale: CountryLanguage,
): Promise<{ subject: string; text: string }> {
  const { actor } = input;
  const { t } = creditsTranslation.scopedT(locale);
  const { t: tRole } = rolesTranslation.scopedT(locale);
  const [actorRow] =
    actor.actorUserId !== null
      ? await db
          .select({ email: users.email })
          .from(users)
          .where(eq(users.id, actor.actorUserId))
          .limit(1)
      : [];
  const intl = toIntlLocale(locale);
  const amount = t(
    input.amount === 1 ? "get.balance.credit" : "get.balance.credits",
    { count: new Intl.NumberFormat(intl).format(input.amount) },
  );
  const target = `${maskGrantEmail(input.targetEmail)} (${input.targetUserId})`;
  const surface = t(actor.surface);
  const actorLabel =
    actor.actorUserId !== null
      ? `${actorRow ? maskGrantEmail(actorRow.email) : t("grantMail.unknown")} (${actor.actorUserId})`
      : t("grantMail.lead", { id: actor.actorLeadId ?? "-" });
  const lines: Array<[string, string | null]> = [
    [t("grantMail.target"), target],
    [t("grantMail.amount"), amount],
    [t("grantMail.reason"), t(input.reason)],
    [t("grantMail.pack"), input.packId],
    [t("grantMail.actor"), actorLabel],
    [
      t("grantMail.roles"),
      actor.actorRoles.map((role) => tRole(role)).join(", ") ||
        t("grantMail.none"),
    ],
    [t("grantMail.surface"), `${surface} (${actor.platform})`],
    [t("grantMail.instance"), actor.remoteInstanceId],
    [t("grantMail.account"), actor.remoteUserId],
    [t("grantMail.thread"), actor.threadId],
    [t("grantMail.toolCall"), actor.toolCallId],
    [t("grantMail.aiMessage"), actor.aiMessageId],
    [t("grantMail.cron"), actor.cronTaskId],
    [t("grantMail.request"), actor.requestId],
    [t("grantMail.ip"), actor.ip],
    [
      t("grantMail.time"),
      new Intl.DateTimeFormat(intl, {
        dateStyle: "medium",
        timeStyle: "medium",
        timeZone: "UTC",
      }).format(input.grantedAt),
    ],
  ];
  const text = [
    t("grantMail.intro"),
    "",
    ...lines
      .filter((line): line is [string, string] => line[1] !== null)
      .map(([label, value]) => `${label}: ${value}`),
    "",
    t("grantMail.action"),
  ].join("\n");
  return {
    subject: `[unbottled] ${t("grantMail.subject", { amount, target: maskGrantEmail(input.targetEmail), surface })}`,
    text,
  };
}

export interface CreditGrantAlertDeps {
  /** Only production processes mail; dev/test log the alert instead. */
  enabled(): boolean;
  send(
    mail: { to: string; subject: string; text: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<{ ok: boolean; detail: string }>;
}

export const defaultCreditGrantAlertDeps: CreditGrantAlertDeps = {
  enabled: isProductionMailer,
  send: sendViaPlatformMailer,
};

/**
 * Mail the ops inboxes about a committed grant. Never fails the caller: a
 * send failure is logged at error level (it shows up in the error log).
 */
export async function sendCreditGrantAlert(
  input: CreditGrantAlertInput,
  logger: EndpointLogger,
  deps: CreditGrantAlertDeps = defaultCreditGrantAlertDeps,
): Promise<void> {
  try {
    const locale = getInternalMailLocale();
    const mail = await buildCreditGrantAlert(input, locale);
    if (!deps.enabled()) {
      logger.info("Credit grant alert (not mailed outside production)", {
        subject: mail.subject,
      });
      return;
    }
    for (const to of CREDIT_GRANT_ALERT_RECIPIENTS) {
      const result = await deps.send({ to, ...mail }, logger, locale);
      if (!result.ok) {
        logger.error("Credit grant alert mail failed", {
          to,
          detail: result.detail,
          targetUserId: input.targetUserId,
          packId: input.packId,
        });
      }
    }
  } catch (error) {
    logger.error("Credit grant alert mail failed", {
      error: error instanceof Error ? error.message : String(error),
      targetUserId: input.targetUserId,
      packId: input.packId,
    });
  }
}
