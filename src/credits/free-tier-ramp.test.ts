/**
 * The free tier is exempt from the paid price ramp (Max 2026-12-14): a charge
 * drawn from free credits debits `getFreeTierCreditRatio` free credits per
 * listed credit, so the free allowance and the free daily cap keep buying the
 * same provider dollars while paid prices step up.
 * Requires the dev DB, like the other credits repository tests.
 */

import { afterAll, describe, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import * as models from "@/vibe/agent/models/models";

import { creditTransactions, creditWallets } from "./db";
import { CreditTransactionType } from "./enum";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as publicCapTranslation } from "./public-cap/i18n";
import { PublicCapRepository } from "./public-cap/repository";
import { CreditRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const createdLeadIds: string[] = [];

/** Paid prices 25% above the free tier's (a ramp step in the future). */
const RAMPED_RATIO = 0.8;

async function guestUser(): Promise<JwtPayloadType> {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
    })
    .returning({ id: leads.id });
  createdLeadIds.push(lead.id);
  return { isPublic: true, leadId: lead.id, roles: [UserPermissionRole.PUBLIC] };
}

async function freeBalance(user: JwtPayloadType): Promise<number> {
  const res = await CreditRepository.getBalance(user, logger, t, defaultLocale);
  expect(res.success).toBe(true);
  return res.success ? res.data.free : -1;
}

/** A feature charge in the real settlement path, daily cap gate stubbed. */
async function charge(
  user: JwtPayloadType,
  amount: number,
  feature: string,
): ReturnType<typeof CreditRepository.deductCreditsForFeature> {
  const { t: capT } = publicCapTranslation.scopedT(defaultLocale);
  const gate = spyOn(PublicCapRepository, "gate").mockResolvedValue(
    success({
      remaining: amount,
      limitMessage: capT("repository.leadCapExceeded"),
    }),
  );
  const incrementSpend = spyOn(
    PublicCapRepository,
    "incrementSpend",
  ).mockResolvedValue(undefined);
  try {
    return await CreditRepository.deductCreditsForFeature(
      user,
      amount,
      feature,
      logger,
      t,
      defaultLocale,
    );
  } finally {
    incrementSpend.mockRestore();
    gate.mockRestore();
  }
}

afterAll(async () => {
  mock.restore();
  if (createdLeadIds.length > 0) {
    await db
      .delete(creditWallets)
      .where(inArray(creditWallets.leadId, createdLeadIds));
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
});

describe("free tier price ramp exemption", () => {
  it("prices free credits at the free markup, never above the listed price", () => {
    expect(models.getFreeTierCreditRatio()).toBeCloseTo(
      (1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE) /
        (1 + STANDARD_MARKUP_PERCENTAGE),
      9,
    );
    expect(
      models.getFreeTierCreditRatio(models.ApiProvider.OPENROUTER),
    ).toBeCloseTo(
      (1 + FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE) /
        (1 + OPENROUTER_MARKUP_PERCENTAGE),
      9,
    );
    expect(models.getFreeTierCreditRatio()).toBeLessThanOrEqual(1);
  });

  it("debits free credits at the free price when paid prices are higher", async () => {
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    try {
      const user = await guestUser();
      const before = await freeBalance(user);
      expect(before).toBeGreaterThanOrEqual(15);
      const feature = `free-ramp-${user.leadId}`;
      const first = await charge(user, 10, feature);
      expect(first.success).toBe(true);
      expect(await freeBalance(user)).toBeCloseTo(before - 8, 6);
      const rows = await db
        .select({ amount: creditTransactions.amount })
        .from(creditTransactions)
        .where(eq(creditTransactions.feature, feature));
      expect(rows.every((row) => row.amount < 0)).toBe(true);
      expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(
        -8,
        6,
      );
      // The rest of the allowance covers exactly its listed equivalent.
      const left = await freeBalance(user);
      const second = await charge(user, left / RAMPED_RATIO, `${feature}-2`);
      expect(second.success).toBe(true);
      expect(await freeBalance(user)).toBeCloseTo(0, 6);
      const ledger = await db
        .select({ type: creditTransactions.type })
        .from(creditTransactions)
        .where(eq(creditTransactions.feature, `${feature}-2`));
      expect(
        ledger.every((row) => row.type === CreditTransactionType.USAGE),
      ).toBe(true);
    } finally {
      ratio.mockRestore();
    }
  }, 30_000);
});
