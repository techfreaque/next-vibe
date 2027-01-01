import "server-only";

import { and, asc, count, desc, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { formatCreditAmount } from "@/products/credit-money";

import { creditLimitRequests, creditLimits, creditLimitSettings } from "./db";
import type { LimitSettingsChangeInput } from "./definition";
import {
  LimitMode,
  LimitRequestStatus,
  LimitSource,
  LimitWindow,
  LimitWindowDB,
  type LimitWindowKey,
} from "./enum";
import type { LimitRequestOutput, LimitSettingsOutput } from "./fields";
import type { CreditLimitsT } from "./i18n";
import {
  limitAnswerMail,
  type LimitMail,
  type LimitPerson,
  limitRequestMail,
} from "./mail";
import type { LimitRequestInput, MyLimitsOutput } from "./mine/definition";
import { readLimits } from "./policy";
import type limitRequestsEndpoints from "./requests/definition";
import { readLimitSettings } from "./settings";
import type {
  UserLimitsChangeInput,
  UserLimitsOutput,
} from "./user/[userId]/definition";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type LimitRequestsOutput =
  typeof limitRequestsEndpoints.GET.types.ResponseOutput;

/** One row per person and period, or per period for everybody (no person). */
async function saveLimit(
  tx: Transaction,
  userId: string | null,
  window: LimitWindowKey,
  amount: number | null,
): Promise<void> {
  const updatedAt = new Date();
  await tx
    .insert(creditLimits)
    .values({ userId, window, amount, updatedAt })
    .onConflictDoUpdate({
      target: [creditLimits.userId, creditLimits.window],
      set: { amount, updatedAt },
    });
}

function requestOutput(
  row: typeof creditLimitRequests.$inferSelect,
): LimitRequestOutput {
  const { id, window, amount, reason, status, answer, createdAt } = row;
  return { id, window, amount, reason, status, answer, createdAt };
}

async function findPerson(
  userId: string,
): Promise<(LimitPerson & { isAdmin: boolean }) | undefined> {
  const rows = await db
    .select({
      id: users.id,
      name: users.privateName,
      email: users.email,
      locale: users.locale,
      role: userRoles.role,
    })
    .from(users)
    .leftJoin(userRoles, eq(userRoles.userId, users.id))
    .where(eq(users.id, userId));
  const [first] = rows;
  if (!first) {
    return undefined;
  }
  const { id, name, email, locale } = first;
  return {
    id,
    name,
    email,
    locale,
    isAdmin: rows.some(({ role }) => role === UserPermissionRole.ADMIN),
  };
}

async function sendLimitMail(
  mail: LimitMail,
  person: Pick<LimitPerson, "id" | "name" | "email" | "locale">,
  logger: EndpointLogger,
): Promise<void> {
  const sent = await EmailSendingRepository.sendEmail(
    {
      ...mail,
      templateId: "usage-limit",
      toEmail: person.email,
      toName: person.name,
      locale: person.locale,
    },
    logger,
    person.locale,
  );
  if (!sent.success) {
    logger.error("Limit mail was not sent", {
      userId: person.id,
      error: sent.message,
    });
  }
}

/** Everybody whose limits differ from the defaults, by name. */
async function listOwnLimits(): Promise<LimitSettingsOutput["own"]> {
  const rows = await db
    .select({
      userId: users.id,
      name: users.privateName,
      email: users.email,
      window: creditLimits.window,
      amount: creditLimits.amount,
    })
    .from(creditLimits)
    .innerJoin(users, eq(users.id, creditLimits.userId))
    .orderBy(asc(users.privateName), asc(users.id));
  const people = new Map<string, LimitSettingsOutput["own"][number]>();
  for (const { userId, name, email, window, amount } of rows) {
    const person = people.get(userId) ?? { userId, name, email };
    if (window === LimitWindow.DAY) {
      person.day = amount;
    } else if (window === LimitWindow.WEEK) {
      person.week = amount;
    } else {
      person.month = amount;
    }
    people.set(userId, person);
  }
  return [...people.values()];
}

export class CreditLimitsRepository {
  static async getSettings(): Promise<
    ResponseType<{ settings: LimitSettingsOutput }>
  > {
    const { mode, savedTimeZone, defaults, locked } = await readLimitSettings();
    const [open] = locked
      ? []
      : await db
          .select({ total: count() })
          .from(creditLimitRequests)
          .where(isNull(creditLimitRequests.decidedAt));
    return success({
      settings: {
        mode,
        timeZone: savedTimeZone,
        ...defaults,
        locked,
        openRequests: open?.total ?? 0,
        own: locked ? [] : await listOwnLimits(),
      },
    });
  }

  /** What is left out stays as it is. Null takes a default away. */
  static async changeSettings(
    data: LimitSettingsChangeInput,
    t: CreditLimitsT,
  ): Promise<ResponseType<{ settings: LimitSettingsOutput }>> {
    if ((await readLimitSettings()).locked) {
      return fail({
        message: t("errors.locked"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    await db.transaction(async (tx) => {
      const { timeZone } = data;
      if (timeZone !== undefined) {
        await tx
          .insert(creditLimitSettings)
          .values({ timeZone })
          .onConflictDoUpdate({
            target: creditLimitSettings.singleton,
            set: { timeZone },
          });
      }
      const amounts = [data.day, data.week, data.month];
      for (const [i, window] of LimitWindowDB.entries()) {
        const amount = amounts[i];
        if (amount !== undefined) {
          await saveLimit(tx, null, window, amount);
        }
      }
    });
    return CreditLimitsRepository.getSettings();
  }

  static async getUserLimits(
    userId: string,
    t: CreditLimitsT,
  ): Promise<ResponseType<UserLimitsOutput>> {
    const [person, settings] = await Promise.all([
      findPerson(userId),
      readLimitSettings(),
    ]);
    if (!person) {
      return fail({
        message: t("errors.notFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const [limits, [open]] = await Promise.all([
      readLimits(userId, new Date(), settings),
      db
        .select()
        .from(creditLimitRequests)
        .where(
          and(
            eq(creditLimitRequests.userId, userId),
            isNull(creditLimitRequests.decidedAt),
          ),
        ),
    ]);
    return success({
      name: person.name,
      exempt: person.isAdmin,
      locked: settings.locked,
      timeZone: settings.timeZone,
      limits,
      request: open ? requestOutput(open) : null,
    });
  }

  /** Sets a person's own limits and, in the same step, answers their request. */
  static async changeUserLimits(
    userId: string,
    data: UserLimitsChangeInput,
    admin: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: CreditLimitsT,
  ): Promise<ResponseType<UserLimitsOutput>> {
    const [person, settings] = await Promise.all([
      findPerson(userId),
      readLimitSettings(),
    ]);
    if (!person) {
      return fail({
        message: t("errors.notFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (settings.locked) {
      return fail({
        message: t("errors.locked"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const changes = [
      { window: LimitWindow.DAY, source: data.daySource, amount: data.day },
      { window: LimitWindow.WEEK, source: data.weekSource, amount: data.week },
      {
        window: LimitWindow.MONTH,
        source: data.monthSource,
        amount: data.month,
      },
    ].map((change) => ({
      ...change,
      // An amount alone means: this is their own limit.
      source:
        change.source ??
        (change.amount === undefined ? undefined : LimitSource.OWN),
    }));
    const { decision, requestId, note } = data;
    if (
      (decision === undefined) !== (requestId === undefined) ||
      changes.some(
        ({ source, amount }) =>
          source === LimitSource.OWN && amount === undefined,
      )
    ) {
      return fail({
        message: t(
          (decision === undefined) === (requestId === undefined)
            ? "errors.amountMissing"
            : "errors.validation",
        ),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const outcome = await db.transaction(
      async (
        tx,
      ): Promise<
        | { refusal: ErrorResponseType }
        | { decided?: typeof creditLimitRequests.$inferSelect }
      > => {
        const [decided] =
          decision && requestId
            ? await tx
                .update(creditLimitRequests)
                .set({
                  status: decision,
                  answer: note || null,
                  decidedBy: admin.id,
                  decidedAt: new Date(),
                })
                .where(
                  and(
                    eq(creditLimitRequests.id, requestId),
                    eq(creditLimitRequests.userId, userId),
                    isNull(creditLimitRequests.decidedAt),
                  ),
                )
                .returning()
            : [];
        if (requestId && !decided) {
          return {
            refusal: fail({
              message: t("errors.alreadyDecided"),
              errorType: ErrorResponseTypes.CONFLICT,
            }),
          };
        }
        for (const { window, source, amount } of changes) {
          if (source === LimitSource.DEFAULT) {
            await tx
              .delete(creditLimits)
              .where(
                and(
                  eq(creditLimits.userId, userId),
                  eq(creditLimits.window, window),
                ),
              );
          } else if (source === LimitSource.NONE) {
            await saveLimit(tx, userId, window, null);
          } else if (source === LimitSource.OWN && amount !== undefined) {
            await saveLimit(tx, userId, window, amount);
          } else if (
            decided?.window === window &&
            decision === LimitRequestStatus.APPROVED
          ) {
            // Approved without another amount: they get what they asked for.
            await saveLimit(tx, userId, window, decided.amount);
          }
        }
        return { decided };
      },
    );
    if ("refusal" in outcome) {
      return outcome.refusal;
    }
    const current = await CreditLimitsRepository.getUserLimits(userId, t);
    const { decided } = outcome;
    if (decided && current.success) {
      await sendLimitMail(
        limitAnswerMail(person, {
          approved: decision === LimitRequestStatus.APPROVED,
          window: decided.window,
          amount:
            current.data.limits.find(({ window }) => window === decided.window)
              ?.amount ?? null,
          note: decided.answer,
        }),
        person,
        logger,
      );
    }
    return current;
  }

  static async listRequests(): Promise<ResponseType<LimitRequestsOutput>> {
    const rows = await db
      .select({
        request: creditLimitRequests,
        name: users.privateName,
        email: users.email,
      })
      .from(creditLimitRequests)
      .innerJoin(users, eq(users.id, creditLimitRequests.userId))
      .where(isNull(creditLimitRequests.decidedAt))
      .orderBy(asc(creditLimitRequests.createdAt));
    return success({
      requests: rows.map(({ request, name, email }) => ({
        ...requestOutput(request),
        userId: request.userId,
        name,
        email,
      })),
    });
  }

  static async getMine(
    user: JwtPrivatePayloadType,
  ): Promise<ResponseType<MyLimitsOutput>> {
    const settings = await readLimitSettings();
    const [limits, [last]] = await Promise.all([
      readLimits(user.id, new Date(), settings),
      db
        .select()
        .from(creditLimitRequests)
        .where(eq(creditLimitRequests.userId, user.id))
        .orderBy(desc(creditLimitRequests.createdAt))
        .limit(1),
    ]);
    return success({
      mode: settings.mode,
      exempt: user.roles.includes(UserPermissionRole.ADMIN),
      timeZone: settings.timeZone,
      limits,
      request: last ? requestOutput(last) : null,
    });
  }

  /** One open request per person. Every administrator gets a mail. */
  static async requestLimit(
    { window, amount, reason }: LimitRequestInput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: CreditLimitsT,
  ): Promise<ResponseType<{ request: LimitRequestOutput }>> {
    const [person, settings] = await Promise.all([
      findPerson(user.id),
      readLimitSettings(),
    ]);
    if (settings.mode !== LimitMode.ASK) {
      return fail({
        message: t("errors.onlyAsk"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const limits = await readLimits(user.id, new Date(), settings);
    const current = limits.find((limit) => limit.window === window)?.amount;
    if (!person || person.isAdmin || typeof current !== "number") {
      return fail({
        message: t("errors.noLimitSet"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (amount <= current) {
      return fail({
        message: t("errors.notHigher", {
          limit: formatCreditAmount(current, locale),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [created] = await db
      .insert(creditLimitRequests)
      .values({ userId: user.id, window, amount, reason })
      .onConflictDoNothing()
      .returning();
    if (!created) {
      return fail({
        message: t("errors.alreadyOpen"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const admins = await db
      .selectDistinct({
        id: users.id,
        name: users.privateName,
        email: users.email,
        locale: users.locale,
      })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id))
      .where(
        and(
          eq(userRoles.role, UserPermissionRole.ADMIN),
          eq(users.isActive, true),
          eq(users.isBanned, false),
        ),
      );
    if (admins.length === 0) {
      logger.error("No administrator can read a limit request", {
        requestId: created.id,
      });
    }
    await Promise.all(
      admins.map((admin) =>
        sendLimitMail(
          limitRequestMail(person, created, limits, admin.locale),
          admin,
          logger,
        ),
      ),
    );
    return success({ request: requestOutput(created) });
  }
}
