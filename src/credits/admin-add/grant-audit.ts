/**
 * Admin credit grant audit: who granted credits, from which surface, for whom.
 *
 * Every admin grant (grant-credits from web, CLI, MCP or a remote instance)
 * carries a CreditGrantActor. CreditRepository.addUserCredits writes it to
 * credit_grant_audit inside the grant's own transaction and refuses a grant
 * without one. After the grant commits, an unusual one is mailed to the ops
 * inboxes through the platform SYSTEM mailer (hi@). The others stay in the audit
 * and the account's history. A failed alert is logged as an error and never
 * undoes the grant.
 *
 * Incident 2026-12-01: two grants (1 and 10,500 credits) reached a customer
 * account through a hole in the relay path, and nothing recorded or announced
 * who issued them.
 */

import "server-only";

import { and, eq, gt, isNull, ne, or, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { scopedTranslation as rolesTranslation } from "next-vibe/identity/roles/i18n";
import { userRoles, users } from "next-vibe/identity/user/db";
import { readProxyCallerAddress } from "next-vibe/logger/http-client-address";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { remoteConnections } from "next-vibe/remote-connection/db";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  isProductionMailer,
  type PlatformMailInput,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";
import { scopedTranslation as usersTranslation } from "@/users/view/i18n";

import { creditGrantAudit, creditTransactions } from "../db";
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

/** The most one person normally gets: what testers and creators receive. */
const USUAL_GRANT_CREDITS = 3000;
const DAY_MS = 24 * 60 * 60 * 1000;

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

/** Why a person should look at a grant. */
export type UnusualGrant =
  | { why: "amount"; total: number }
  | { why: "outsider" }
  | { why: "newWay" };

/**
 * Null for the daily work of the team. The roles come from the database, since
 * those of the call are what an attacker would bring along. A known admin on an
 * unknown way counts too: that is how the grants of 2026-12-01 came in.
 */
export async function unusualGrant(
  input: CreditGrantAlertInput,
): Promise<UnusualGrant | null> {
  const { actor, grantedAt } = input;
  if (actor.actorUserId === null) {
    return { why: "outsider" };
  }
  const [admin] = await db
    .select({ id: userRoles.id })
    .from(userRoles)
    .where(
      and(
        eq(userRoles.userId, actor.actorUserId),
        eq(userRoles.role, UserPermissionRole.ADMIN),
      ),
    )
    .limit(1);
  if (!admin) {
    return { why: "outsider" };
  }
  const [known] = await db
    .select({ id: creditGrantAudit.id })
    .from(creditGrantAudit)
    .where(
      and(
        eq(creditGrantAudit.actorUserId, actor.actorUserId),
        eq(creditGrantAudit.surface, actor.surface),
        actor.remoteInstanceId === null
          ? isNull(creditGrantAudit.remoteInstanceId)
          : eq(creditGrantAudit.remoteInstanceId, actor.remoteInstanceId),
        input.packId === null
          ? undefined
          : or(
              isNull(creditGrantAudit.packId),
              ne(creditGrantAudit.packId, input.packId),
            ),
      ),
    )
    .limit(1);
  if (!known) {
    return { why: "newWay" };
  }
  const [day] = await db
    .select({
      total: sql<number>`coalesce(sum(${creditGrantAudit.amount}), 0)::float8`,
    })
    .from(creditGrantAudit)
    .where(
      and(
        eq(creditGrantAudit.targetUserId, input.targetUserId),
        gt(creditGrantAudit.amount, 0),
        gt(creditGrantAudit.createdAt, new Date(grantedAt.getTime() - DAY_MS)),
      ),
    );
  const total = Math.max(input.amount, day?.total ?? 0);
  return total > USUAL_GRANT_CREDITS ? { why: "amount", total } : null;
}

/** Render the audit with the grant facts first. Account IDs remain in the audit trail. */
export async function buildCreditGrantAlert(
  input: CreditGrantAlertInput,
  unusual: UnusualGrant,
  locale: CountryLanguage,
): Promise<{ subject: string } & ReturnType<typeof renderInternalMail>> {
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
  const [booked] =
    input.packId === null
      ? []
      : await db
          .select({
            amount: creditTransactions.amount,
            after: creditTransactions.balanceAfter,
          })
          .from(creditGrantAudit)
          .innerJoin(
            creditTransactions,
            eq(creditTransactions.id, creditGrantAudit.transactionId),
          )
          .where(
            and(
              eq(creditGrantAudit.packId, input.packId),
              eq(creditGrantAudit.targetUserId, input.targetUserId),
              eq(creditGrantAudit.amount, input.amount),
            ),
          )
          .limit(1);
  const intl = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 6 });
  const credits = (count: number): string =>
    t(count === 1 ? "get.balance.credit" : "get.balance.credits", {
      count: number.format(count),
    });
  const amount = credits(input.amount);
  const target = `${maskGrantEmail(input.targetEmail)} (${input.targetUserId})`;
  const surface = t(actor.surface);
  const actorName =
    actor.actorUserId === null
      ? t("grantMail.lead", { id: actor.actorLeadId ?? "-" })
      : actorRow
        ? maskGrantEmail(actorRow.email)
        : t("grantMail.unknown");
  const actorLabel =
    actor.actorUserId === null
      ? actorName
      : `${actorName} (${actor.actorUserId})`;
  const lines: Array<[string, string | null]> = [
    [t("grantMail.target"), target],
    [t("grantMail.pack"), input.packId],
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
  return {
    subject: `[unbottled] ${t("grantMail.subject", { amount, target: maskGrantEmail(input.targetEmail), surface })}`,
    ...renderInternalMail({
      locale,
      headline: t("grantMail.intro", {
        actor: actorName,
        amount,
        target: maskGrantEmail(input.targetEmail),
        why: t(`grantMail.why.${unusual.why}`, {
          total: unusual.why === "amount" ? credits(unusual.total) : "",
          usual: credits(USUAL_GRANT_CREDITS),
        }),
      }),
      figures: [
        {
          label: t("grantMail.amount"),
          value: amount,
          comparison: booked
            ? t("adminAdd.post.preview", {
                before: number.format(booked.after - booked.amount),
                after: number.format(booked.after),
                amount: number.format(booked.amount),
              })
            : undefined,
        },
        { label: t("grantMail.reason"), value: t(input.reason) },
        { label: t("grantMail.actor"), value: actorLabel },
      ],
      action: { title: "", text: t("grantMail.action") },
      buttons: [
        {
          label: usersTranslation.scopedT(locale).t("get.title"),
          href: adminToolUrl(
            coreEnv.NEXT_PUBLIC_APP_URL,
            locale,
            "users-view",
            { userId: input.targetUserId, tab: "billing" },
          ),
        },
      ],
      details: lines.flatMap(([label, value]) =>
        value === null ? [] : [{ label, value }],
      ),
    }),
  };
}

export interface CreditGrantAlertDeps {
  /** Only production processes mail; dev/test log the alert instead. */
  enabled(): boolean;
  send(
    mail: PlatformMailInput & { text: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<{ ok: boolean; detail: string }>;
}

export const defaultCreditGrantAlertDeps: CreditGrantAlertDeps = {
  enabled: isProductionMailer,
  send: sendViaPlatformMailer,
};

/**
 * Mail the ops inboxes about an unusual grant. Never fails the caller: a
 * send failure is logged at error level (it shows up in the error log).
 */
export async function sendCreditGrantAlert(
  input: CreditGrantAlertInput,
  logger: EndpointLogger,
  deps: CreditGrantAlertDeps = defaultCreditGrantAlertDeps,
): Promise<void> {
  try {
    const locale = getInternalMailLocale();
    const unusual = await unusualGrant(input);
    if (!unusual) {
      return;
    }
    const mail = await buildCreditGrantAlert(input, unusual, locale);
    if (!deps.enabled()) {
      logger.info("Credit grant alert (not mailed outside production)", {
        subject: mail.subject,
      });
      return;
    }
    for (const to of CREDIT_GRANT_ALERT_RECIPIENTS) {
      const result = await deps.send(
        { templateId: "credit-grant-alert", to, ...mail },
        logger,
        locale,
      );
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
