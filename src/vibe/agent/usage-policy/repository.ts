import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentSourcePolicies, agentUserSourceGrants } from "./db";
import type { OverrideAction, UserSourceGrantOutput } from "./fields";
import { scopedTranslation } from "./i18n";
import {
  activePacingOverride,
  defaultSourcePacing,
  overrideExpiry,
  type PacingOverride,
  pacingOverrideSchema,
  type SourcePacing,
  sourcePacingSchema,
  subscriptionPolicySources,
} from "./pacing";

export interface StoredSourcePolicy {
  source: string;
  pacing: SourcePacing;
  override: PacingOverride | null;
  updatedAt: string | null;
}

export function policyReadFailure(
  locale: CountryLanguage,
  error?: Error,
): ResponseType<never> {
  if (error) {
    createEndpointLogger(false, locale).error(
      "[UsagePolicy] Could not read source policy",
      error,
    );
  }
  return fail({
    message: scopedTranslation.scopedT(locale).t("errors.policyUnavailable"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

function defaultPolicy(source: string): StoredSourcePolicy {
  return {
    source,
    pacing: { ...defaultSourcePacing },
    override: null,
    updatedAt: null,
  };
}

function decodePolicy(
  row: typeof agentSourcePolicies.$inferSelect,
  nowMs: number,
  locale: CountryLanguage,
): ResponseType<StoredSourcePolicy> {
  const compatible = sourcePacingSchema.safeParse(row.pacing);
  const override = pacingOverrideSchema.nullable().safeParse(row.override);
  if (!compatible.success || !override.success) {
    return policyReadFailure(
      locale,
      parseError(compatible.error ?? override.error),
    );
  }
  return success({
    source: row.source,
    pacing: compatible.data,
    override: activePacingOverride(override.data, nowMs),
    updatedAt: row.updatedAt.toISOString(),
  });
}

function toIsoString(value: Date | string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

/** Defaults apply only after a successful lookup finds no stored policy. */
export async function readSourcePolicy(
  source: string,
  nowMs: number = Date.now(),
  locale: CountryLanguage = defaultLocale,
  query: Pick<typeof db, "select"> = db,
): Promise<ResponseType<StoredSourcePolicy>> {
  try {
    const [row] = await query
      .select()
      .from(agentSourcePolicies)
      .where(eq(agentSourcePolicies.source, source))
      .limit(1);
    return row
      ? decodePolicy(row, nowMs, locale)
      : success(defaultPolicy(source));
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

export async function readAllSourcePolicies(
  nowMs: number = Date.now(),
  locale: CountryLanguage = defaultLocale,
): Promise<ResponseType<Map<string, StoredSourcePolicy>>> {
  try {
    const rows = await db
      .select()
      .from(agentSourcePolicies)
      .orderBy(asc(agentSourcePolicies.source));
    const policies = new Map<string, StoredSourcePolicy>(
      subscriptionPolicySources.map((source) => [
        source,
        defaultPolicy(source),
      ]),
    );
    for (const row of rows) {
      const decoded = decodePolicy(row, nowMs, locale);
      if (!decoded.success) {
        return decoded;
      }
      policies.set(row.source, decoded.data);
    }
    return success(policies);
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

export interface SaveSourcePolicyInput {
  source: string;
  enabled?: boolean;
  reservePercent?: number;
  resetDayReservePercent?: number | null;
  burnHours?: number;
  timezone?: string;
  maxValuePerRunUsd?: number | null;
  weeklyBudgetUsd?: number | null;
}

type SourcePolicyUpdate = Pick<StoredSourcePolicy, "pacing" | "override">;

export type SourcePolicyTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

/** Policy, grants, admissions and settlement share this source lock. */
export async function withSourcePolicyLock<T>(
  source: string,
  action: (tx: SourcePolicyTransaction) => Promise<T>,
  database: typeof db = db,
): Promise<T> {
  return database.transaction(
    async (tx) => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${`usage-policy:${source}`}, 0))`,
      );
      return action(tx);
    },
    { isolationLevel: "read committed" },
  );
}

/** Serialize read/modify/write even when two admins create the first policy row together. */
async function updateSourcePolicy(
  source: string,
  locale: CountryLanguage,
  nowMs: number,
  update: (existing: StoredSourcePolicy) => ResponseType<SourcePolicyUpdate>,
): Promise<ResponseType<StoredSourcePolicy>> {
  try {
    return await withSourcePolicyLock(source, async (tx) => {
      const current = await readSourcePolicy(source, nowMs, locale, tx);
      if (!current.success) {
        return current;
      }
      const result = update(current.data);
      if (!result.success) {
        return result;
      }
      const values = { ...result.data, updatedAt: new Date(nowMs) };
      const [saved] = await tx
        .insert(agentSourcePolicies)
        .values({ source, ...values })
        .onConflictDoUpdate({ target: agentSourcePolicies.source, set: values })
        .returning();
      return saved
        ? decodePolicy(saved, nowMs, locale)
        : policyReadFailure(locale);
    });
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

export async function saveSourcePolicy(
  input: SaveSourcePolicyInput,
  locale: CountryLanguage = defaultLocale,
  nowMs: number = Date.now(),
): Promise<ResponseType<StoredSourcePolicy>> {
  const { t } = scopedTranslation.scopedT(locale);
  const { source, ...fields } = input;
  return updateSourcePolicy(source, locale, nowMs, (existing) => {
    const suppliedFields = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );
    const parsed = sourcePacingSchema.safeParse({
      ...existing.pacing,
      ...suppliedFields,
    });
    return parsed.success
      ? success({ pacing: parsed.data, override: existing.override })
      : fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
  });
}

export async function applySourceOverride(
  params: { source: string; mode: OverrideAction; resetsAt: string | null },
  locale: CountryLanguage = defaultLocale,
  nowMs: number = Date.now(),
): Promise<ResponseType<StoredSourcePolicy>> {
  const { t } = scopedTranslation.scopedT(locale);
  return updateSourcePolicy(params.source, locale, nowMs, (existing) => {
    if (params.mode === "clear") {
      return success({ pacing: existing.pacing, override: null });
    }
    const expiresAt = overrideExpiry(
      params.mode,
      existing.pacing.timezone,
      params.resetsAt,
      nowMs,
    );
    if (!expiresAt) {
      return fail({
        message: t("override.post.errors.burnRequiresReset", {
          source: params.source,
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    return success({
      pacing: existing.pacing,
      override: { mode: params.mode, expiresAt },
    });
  });
}

export async function readUserSourceGrant(
  userId: string,
  source: string,
  locale: CountryLanguage = defaultLocale,
  query: Pick<typeof db, "select"> = db,
): Promise<ResponseType<UserSourceGrantOutput | null>> {
  const result = await listUserSourceGrants({ userId, source }, locale, query);
  return result.success ? success(result.data[0] ?? null) : result;
}

export async function listUserSourceGrants(
  filters: { userId?: string; source?: string } = {},
  locale: CountryLanguage = defaultLocale,
  query: Pick<typeof db, "select"> = db,
): Promise<ResponseType<UserSourceGrantOutput[]>> {
  try {
    const conditions = [];
    if (filters.userId) {
      conditions.push(eq(agentUserSourceGrants.userId, filters.userId));
    }
    if (filters.source) {
      conditions.push(eq(agentUserSourceGrants.source, filters.source));
    }
    const baseQuery = query
      .select({
        userId: agentUserSourceGrants.userId,
        source: agentUserSourceGrants.source,
        allowed: agentUserSourceGrants.allowed,
        weeklyValueBudgetUsd: agentUserSourceGrants.weeklyValueBudgetUsd,
        updatedAt: agentUserSourceGrants.updatedAt,
      })
      .from(agentUserSourceGrants);
    const rows =
      conditions.length > 0
        ? await baseQuery
            .where(and(...conditions))
            .orderBy(
              asc(agentUserSourceGrants.source),
              asc(agentUserSourceGrants.userId),
            )
        : await baseQuery.orderBy(
            asc(agentUserSourceGrants.source),
            asc(agentUserSourceGrants.userId),
          );
    return success(
      rows.map((row) => ({
        userId: row.userId,
        source: row.source,
        allowed: row.allowed,
        weeklyValueBudgetUsd: row.weeklyValueBudgetUsd ?? null,
        updatedAt: toIsoString(row.updatedAt) ?? new Date(0).toISOString(),
      })),
    );
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

export async function upsertUserSourceGrant(
  input: {
    userId: string;
    source: string;
    allowed: boolean;
    weeklyValueBudgetUsd: number | null;
  },
  locale: CountryLanguage = defaultLocale,
  nowMs: number = Date.now(),
): Promise<ResponseType<UserSourceGrantOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    return await withSourcePolicyLock(input.source, async (tx) => {
      const [existingUser] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);
      if (!existingUser) {
        return fail({
          message: t("grants.put.errors.userNotFound", {
            userId: input.userId,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const updatedAt = new Date(nowMs);
      const [saved] = await tx
        .insert(agentUserSourceGrants)
        .values({
          userId: input.userId,
          source: input.source,
          allowed: input.allowed,
          weeklyValueBudgetUsd: input.weeklyValueBudgetUsd,
          updatedAt,
        })
        .onConflictDoUpdate({
          target: [agentUserSourceGrants.userId, agentUserSourceGrants.source],
          set: {
            allowed: input.allowed,
            weeklyValueBudgetUsd: input.weeklyValueBudgetUsd,
            updatedAt,
          },
        })
        .returning({
          userId: agentUserSourceGrants.userId,
          source: agentUserSourceGrants.source,
          allowed: agentUserSourceGrants.allowed,
          weeklyValueBudgetUsd: agentUserSourceGrants.weeklyValueBudgetUsd,
          updatedAt: agentUserSourceGrants.updatedAt,
        });
      if (!saved) {
        return fail({
          message: t("errors.internal.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({
        userId: saved.userId,
        source: saved.source,
        allowed: saved.allowed,
        weeklyValueBudgetUsd: saved.weeklyValueBudgetUsd ?? null,
        updatedAt: toIsoString(saved.updatedAt) ?? updatedAt.toISOString(),
      });
    });
  } catch {
    return fail({
      message: t("errors.internal.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

export async function deleteUserSourceGrant(
  input: { userId: string; source: string },
  locale: CountryLanguage = defaultLocale,
): Promise<ResponseType<{ deleted: boolean }>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    return await withSourcePolicyLock(input.source, async (tx) => {
      const deleted = await tx
        .delete(agentUserSourceGrants)
        .where(
          and(
            eq(agentUserSourceGrants.userId, input.userId),
            eq(agentUserSourceGrants.source, input.source),
          ),
        )
        .returning({ userId: agentUserSourceGrants.userId });
      return success({ deleted: deleted.length > 0 });
    });
  } catch {
    return fail({
      message: t("errors.internal.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
