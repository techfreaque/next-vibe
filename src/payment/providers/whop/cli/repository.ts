import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";

import { and, eq, isNotNull } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";
import { acquireDevStartupLock } from "next-vibe/platforms/web/dev/startup-lock";
import { z } from "zod";

import { subscriptions } from "@/subscription/db";

import { paymentTransactions } from "../../../db";
import { PaymentProvider, PaymentStatus } from "../../../enum";
import { paymentEnv } from "../../../env";
import { getWhopAccountId } from "../api";
import { getWhopCredentials } from "../config";
import { signWhopPayload } from "../signature";
import type { WhopListenerRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import {
  ensureListenerWebhook,
  type ListenerEvent,
  type LocalWhopObjects,
  readListenerDeliveries,
  readListenerSnapshots,
  WHOP_LISTENER_LOOKBACK_MS,
  whopListenerEvents,
} from "./source";

export class WhopListenerRepository {
  private static readonly pollIntervalMs = 5_000;
  private static readonly deliveryOverlapMs = 60_000;
  private static readonly acknowledgementsSchema = z.record(
    z.string(),
    z.number(),
  );
  private static readonly receiptSchema = z.object({
    received: z.literal(true),
  });
  private static readonly checkoutMetadataSchema = z.object({
    subscriptionId: z.string(),
  });

  private static async forwardEvent(params: {
    event: ListenerEvent;
    secret: string;
    port: number;
    locale: CountryLanguage;
    signal: AbortSignal;
  }): Promise<number> {
    const { event, secret, port, locale, signal } = params;
    const timestamp = String(Math.floor(Date.now() / 1000));
    return new Promise<number>((resolve) => {
      const req = request(
        {
          hostname: "localhost",
          port,
          path: `/api/${locale}/payment/providers/whop/webhook`,
          method: "POST",
          signal,
          headers: {
            "content-type": "application/json",
            "content-length": Buffer.byteLength(event.body),
            "webhook-id": event.id,
            "webhook-timestamp": timestamp,
            "webhook-signature": signWhopPayload({
              secret,
              id: event.id,
              timestamp,
              body: event.body,
            }),
            "x-vibe-whop-sandbox-listener": "1",
          },
        },
        (response) => {
          const status = response.statusCode ?? 0;
          if (status !== 200) {
            response.resume();
            resolve(status);
            return;
          }
          let body = "";
          response.setEncoding("utf8");
          response.on("data", (chunk: string) => {
            body += chunk;
          });
          response.on("error", () => resolve(0));
          response.on("end", () => {
            try {
              resolve(
                WhopListenerRepository.receiptSchema.safeParse(JSON.parse(body))
                  .success
                  ? status
                  : 0,
              );
            } catch {
              resolve(0);
            }
          });
        },
      );
      req.on("error", () => resolve(0));
      req.end(event.body);
    }).catch(() => 0);
  }

  private static async localWhopObjects(
    checkoutFilter?: ReadonlySet<string>,
  ): Promise<LocalWhopObjects> {
    // Resource polling covers the whole Whop sandbox account. Match only
    // checkouts and memberships belonging to the current local database.
    const { db } = await import("next-vibe/database");
    const [checkouts, memberships] = await Promise.all([
      db
        .select({
          id: paymentTransactions.providerSessionId,
          userId: paymentTransactions.userId,
          paymentId: paymentTransactions.providerPaymentIntentId,
          status: paymentTransactions.status,
          metadata: paymentTransactions.metadata,
        })
        .from(paymentTransactions)
        .where(
          and(
            eq(paymentTransactions.provider, PaymentProvider.WHOP),
            isNotNull(paymentTransactions.userId),
          ),
        ),
      db
        .select({ id: subscriptions.providerSubscriptionId })
        .from(subscriptions)
        .where(eq(subscriptions.provider, PaymentProvider.WHOP)),
    ]);
    return {
      checkouts: new Map(
        checkouts.flatMap(({ id, userId }) =>
          id && userId ? [[id, userId]] : [],
        ),
      ),
      settledPayments: new Set(
        checkouts.flatMap(({ paymentId, status }) =>
          paymentId &&
          (status === PaymentStatus.SUCCEEDED ||
            status === PaymentStatus.REFUNDED)
            ? [paymentId]
            : [],
        ),
      ),
      memberships: checkoutFilter
        ? new Set(
            checkouts.flatMap(({ id, metadata }) => {
              const membership =
                WhopListenerRepository.checkoutMetadataSchema.safeParse(
                  metadata,
                );
              return id && checkoutFilter.has(id) && membership.success
                ? [membership.data.subscriptionId]
                : [];
            }),
          )
        : new Set(memberships.flatMap(({ id }) => (id ? [id] : []))),
      checkoutFilter,
    };
  }

  static async listen(params: {
    port: number;
    events?: string;
    checkoutIds?: ReadonlySet<string>;
    locale: CountryLanguage;
    logger: EndpointLogger;
    signal: AbortSignal;
    announce?: (line: string) => void;
  }): Promise<ResponseType<{ message: string }>> {
    const { port, locale, logger, signal, checkoutIds } = params;
    const { t } = scopedTranslation.scopedT(locale);
    const credentials = getWhopCredentials();
    if (
      coreEnv.NODE_ENV === Environment.PRODUCTION ||
      credentials.environment !== "sandbox" ||
      (credentials.apiKey && credentials.apiKey === paymentEnv.WHOP_API_KEY)
    ) {
      return fail({
        message: t("errors.sandboxOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!credentials.apiKey || !credentials.webhookSecret) {
      return fail({
        message: t("errors.credentials"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const { webhookSecret: secret } = credentials;
    const requested =
      params.events?.split(",").map((event) => event.trim()) ??
      whopListenerEvents;
    const events = new Set<string>(requested);
    if (
      requested.some(
        (event) => !whopListenerEvents.some((supported) => supported === event),
      )
    ) {
      return fail({
        message: t("errors.events"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const root = join(".tmp", "whop-listener");
    const lock = acquireDevStartupLock(join(root, String(port)));
    if (!lock.acquired) {
      return "ownerPid" in lock
        ? fail({
            message: t("errors.running", { port }),
            errorType: ErrorResponseTypes.CONFLICT,
          })
        : fail({
            message: t("errors.state"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
    }

    const announce = params.announce ?? ((line): void => logger.info(line));
    try {
      const account = await getWhopAccountId(signal);
      if (!account.ok) {
        return fail({
          message: t("errors.account", { status: account.status }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const accountId = z
        .string()
        .regex(/^biz_[a-zA-Z0-9]+$/u)
        .safeParse(account.data);
      if (!accountId.success) {
        return fail({
          message: t("errors.account", { status: 0 }),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const statePath = join(root, `${port}-${accountId.data}.json`);
      await mkdir(root, { recursive: true });
      const saved = await readFile(statePath, "utf8").catch(
        (error: NodeJS.ErrnoException) =>
          error.code === "ENOENT" ? "{}" : null,
      );
      const parsedState =
        saved === null
          ? null
          : WhopListenerRepository.acknowledgementsSchema.safeParse(
              JSON.parse(saved),
            );
      if (!parsedState?.success) {
        return fail({
          message: t("errors.state"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const acknowledged = new Map(Object.entries(parsedState.data));
      const failed = new Map<string, number>();
      const webhook = checkoutIds
        ? undefined
        : await ensureListenerWebhook(accountId.data, signal);
      if (signal.aborted) {
        return success({ message: t("status.stopped") });
      }
      announce(
        !webhook
          ? t("status.filtered", { port })
          : webhook.ok
            ? t("status.started", { port })
            : t("status.snapshots", { port, status: webhook.status }),
      );

      let deliverySince = Date.now() - WHOP_LISTENER_LOOKBACK_MS;
      let lastSourceProblem = "";
      let recoveryNeeded = true;
      let lastConflict = "";
      let blockedCheckouts = new Set<string>();
      while (!signal.aborted) {
        const now = Date.now();
        const earliest = now - WHOP_LISTENER_LOOKBACK_MS;
        const deliveries = webhook?.ok
          ? await readListenerDeliveries(
              webhook.data,
              new Date(Math.max(deliverySince, earliest)).toISOString(),
              signal,
            )
          : undefined;
        const pollSnapshots =
          recoveryNeeded ||
          !deliveries?.ok ||
          deliveries.data.events.length === 0 ||
          deliveries.data.missingBody;
        if (deliveries && (!deliveries.ok || deliveries.data.missingBody)) {
          const problem = deliveries.ok
            ? t("status.missingBody")
            : t("errors.poll", { status: deliveries.status });
          if (lastSourceProblem !== problem && !signal.aborted) {
            logger.warn(problem);
            lastSourceProblem = problem;
          }
        } else {
          lastSourceProblem = "";
        }
        const snapshots =
          pollSnapshots && !signal.aborted
            ? await readListenerSnapshots(
                accountId.data,
                new Date(earliest).toISOString(),
                await WhopListenerRepository.localWhopObjects(checkoutIds),
                signal,
                events,
              )
            : undefined;
        if (snapshots && !snapshots.ok && !signal.aborted) {
          logger.warn(t("errors.poll", { status: snapshots.status }));
        }
        if (snapshots?.ok) {
          blockedCheckouts = new Set(snapshots.data.conflictingCheckouts);
        }
        const conflict = [...blockedCheckouts]
          .filter(
            (id) =>
              /^ch_[a-zA-Z0-9]+$/u.test(id) &&
              (!checkoutIds || checkoutIds.has(id)),
          )
          .toSorted()
          .join(", ");
        if (conflict && conflict !== lastConflict && !signal.aborted) {
          logger.warn(t("status.conflict", { checkouts: conflict }));
        }
        lastConflict = conflict;
        const batch = [
          ...(deliveries?.ok ? deliveries.data.events : []),
          ...(snapshots?.ok ? snapshots.data.events : []),
        ].toSorted((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
        let allAcknowledged = true;
        let changed = false;
        for (const event of batch) {
          if (signal.aborted) {
            break;
          }
          if (!events.has(event.type) || acknowledged.has(event.id)) {
            continue;
          }
          if (event.checkoutId && blockedCheckouts.has(event.checkoutId)) {
            allAcknowledged = false;
            continue;
          }
          const status = await WhopListenerRepository.forwardEvent({
            event,
            secret,
            port,
            locale,
            signal,
          });
          if (signal.aborted) {
            break;
          }
          const eventId = event.id
            .replace(/[^a-zA-Z0-9_.:-]/gu, "")
            .slice(0, 160);
          const line =
            status === 0
              ? t("status.unreachable", { event: event.type, id: eventId })
              : t("status.event", { event: event.type, id: eventId, status });
          if (status === 200) {
            announce(line);
            acknowledged.set(event.id, now);
            failed.delete(event.id);
            changed = true;
          } else {
            if (failed.get(event.id) !== status) {
              logger.warn(line);
            }
            failed.set(event.id, status);
            allAcknowledged = false;
          }
        }
        if (changed) {
          for (const [id, seenAt] of acknowledged) {
            if (seenAt < earliest) {
              acknowledged.delete(id);
            }
          }
          const temp = `${statePath}.new`;
          await writeFile(
            temp,
            JSON.stringify(Object.fromEntries(acknowledged)),
            { mode: 0o600 },
          );
          await rename(temp, statePath);
        }
        if (allAcknowledged && deliveries?.ok && !deliveries.data.missingBody) {
          deliverySince = now - WhopListenerRepository.deliveryOverlapMs;
        }
        if (allAcknowledged && snapshots?.ok) {
          recoveryNeeded = false;
        }
        await setTimeout(WhopListenerRepository.pollIntervalMs, undefined, {
          signal,
        }).catch(() => undefined);
      }
      return success({ message: t("status.stopped") });
    } catch {
      return fail({
        message: t("errors.state"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    } finally {
      if (lock.release()) {
        logger.error(t("errors.state"));
      }
    }
  }

  static async runCli(
    data: WhopListenerRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ message: string }>> {
    const controller = new AbortController();
    const stop = (): void => controller.abort();
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
    try {
      const defaultPort =
        Number(new URL(coreEnv.NEXT_PUBLIC_APP_URL).port) || 3000;
      return await WhopListenerRepository.listen({
        port: data.port ?? defaultPort,
        events: data.events,
        checkoutIds: data.checkoutIds
          ? new Set(data.checkoutIds.split(",").map((id) => id.trim()))
          : undefined,
        locale,
        logger,
        signal: controller.signal,
        announce: (line) => process.stdout.write(`${line}\n`),
      });
    } finally {
      process.off("SIGINT", stop);
      process.off("SIGTERM", stop);
    }
  }

  static async startDev(params: {
    port: number;
    locale: CountryLanguage;
    logger: EndpointLogger;
    signal: AbortSignal;
  }): Promise<void> {
    const result = await WhopListenerRepository.listen(params);
    if (!result.success && !params.signal.aborted) {
      params.logger.error(result.message);
    }
  }
}
