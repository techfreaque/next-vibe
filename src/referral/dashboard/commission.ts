import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { getUsdPriceCents } from "@/products/repository-client";
import { computeLevelPercentages, REFERRAL_CONFIG } from "@/referral/config";

import type { ReferralPageT } from "./i18n";

export interface CommissionRow {
  who: string;
  pct: string;
  example: string;
  /** Earning per month with 10 subscribers at the example price */
  tenPersonEarning: string;
  /** 0–100, relative to level-1 earning for bar width */
  barPct: number;
}

export interface ChainScenario {
  levelCount: number;
  earning: string;
  addedEarning: string;
  totalBarPct: number;
}

const WHO_LABEL_KEYS = [
  "commissionTable.whoLabel0",
  "commissionTable.whoLabel1",
  "commissionTable.whoLabel2",
  "commissionTable.whoLabel3",
  "commissionTable.whoLabel4",
  "commissionTable.whoLabel5",
] as const;

/**
 * Format a decimal fraction as a percentage string.
 * Uses the minimum decimals needed to show the exact halving sequence:
 * 0.1 → "10%", 0.05 → "5%", 0.025 → "2.5%", 0.0125 → "1.25%", 0.00625 → "0.625%"
 */
function fmtPct(value: number): string {
  const pct = value * 100;
  const r3 = Math.round(pct * 1000) / 1000;
  if (r3 % 1 === 0) {
    return `${r3.toFixed(0)}%`;
  }
  const r1 = Math.round(pct * 10) / 10;
  if (r1 === r3) {
    return `${r1.toFixed(1)}%`;
  }
  const r2 = Math.round(pct * 100) / 100;
  if (r2 === r3) {
    return `${r2.toFixed(2)}%`;
  }
  return `${r3.toFixed(3)}%`;
}

/**
 * Format cents as a locale-aware USD amount.
 * e.g. en-US: $8.80, de-DE: 8,80 $, pl-PL: 8,80 USD
 * Omits decimal places when the amount is a whole dollar.
 */
function fmtUSD(cents: number, locale: CountryLanguage): string {
  const dollars = cents / 100;
  const hasDecimals = cents % 100 !== 0;
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(dollars);
}

/**
 * All interpolation params derived from REFERRAL_CONFIG.
 * Pass these as the second argument to every t() call that contains {{}} placeholders.
 */
export function getReferralParams(
  locale: CountryLanguage,
): Record<string, string> {
  const percentages = computeLevelPercentages();
  const examplePrice = REFERRAL_CONFIG.EXAMPLE_PRICE_CENTS;
  const directPct = fmtPct(REFERRAL_CONFIG.DIRECT_PERCENTAGE);
  const uplinePct = fmtPct(REFERRAL_CONFIG.UPLINE_PERCENTAGE);
  const totalPct = fmtPct(
    REFERRAL_CONFIG.DIRECT_PERCENTAGE + REFERRAL_CONFIG.UPLINE_PERCENTAGE,
  );

  // Skill creator share = first upline slot. It is only paid when ANOTHER
  // member's link brought the user in - a creator sharing their own skill is
  // the direct referrer and earns DIRECT_PERCENTAGE, never direct + bonus.
  const skillBonusPct = percentages[1] ?? 0;

  const noobUsers = 10;
  const midUsers = 50;
  const proUsers = 200;
  const subPrice = examplePrice;

  const noobEarningCents = Math.round(
    noobUsers * subPrice * REFERRAL_CONFIG.DIRECT_PERCENTAGE,
  );
  // Direct referrals (own referral + own skill links) earn DIRECT_PERCENTAGE;
  // users others bring in through your skill / your upline earn skillBonusPct.
  const midEarningCents = Math.round(
    midUsers * subPrice * REFERRAL_CONFIG.DIRECT_PERCENTAGE +
      10 * subPrice * skillBonusPct,
  );
  const proEarningCents = Math.round(
    proUsers * subPrice * REFERRAL_CONFIG.DIRECT_PERCENTAGE +
      50 * subPrice * skillBonusPct,
  );

  return {
    directPct,
    uplinePct,
    totalPct,
    skillBonusPct: fmtPct(skillBonusPct),
    level2Pct: fmtPct(percentages[1] ?? 0),
    level3Pct: fmtPct(percentages[2] ?? 0),
    maxUplineLevels: String(REFERRAL_CONFIG.MAX_UPLINE_LEVELS),
    examplePrice: fmtUSD(examplePrice, locale),
    exampleDirectEarning: fmtUSD(
      Math.round(examplePrice * REFERRAL_CONFIG.DIRECT_PERCENTAGE),
      locale,
    ),
    minPayout: fmtUSD(REFERRAL_CONFIG.MIN_PAYOUT_CENTS, locale),
    cryptoPayoutHours: String(REFERRAL_CONFIG.CRYPTO_PAYOUT_HOURS),
    holdDays: String(REFERRAL_CONFIG.EARNING_HOLD_DAYS),
    story_noob_users: String(noobUsers),
    story_noob_earning: fmtUSD(noobEarningCents, locale),
    story_mid_users: String(midUsers),
    story_mid_earning: fmtUSD(midEarningCents, locale),
    story_pro_users: String(proUsers),
    story_pro_earning: fmtUSD(proEarningCents, locale),
  };
}

/**
 * Builds commission table rows using the scoped t() for all translated strings.
 */
export function buildCommissionRows(
  locale: CountryLanguage,
  t: ReferralPageT,
): CommissionRow[] {
  const percentages = computeLevelPercentages();
  const examplePrice = REFERRAL_CONFIG.EXAMPLE_PRICE_CENTS;
  const TEN_USERS = 10;
  const level1Earning = Math.round(
    examplePrice * (percentages[0] ?? 0) * TEN_USERS,
  );
  const perMonth = t("commissionTable.perMonth");

  return percentages.map((pct, i) => {
    const tenPersonCents = Math.round(examplePrice * pct * TEN_USERS);
    const whoKey =
      WHO_LABEL_KEYS[i] ?? WHO_LABEL_KEYS[WHO_LABEL_KEYS.length - 1];
    return {
      who: t(whoKey),
      pct: fmtPct(pct),
      example: `${fmtUSD(Math.round(examplePrice * pct), locale)} ${perMonth}`,
      tenPersonEarning: fmtUSD(tenPersonCents, locale),
      barPct:
        level1Earning > 0
          ? Math.round((tenPersonCents / level1Earning) * 100)
          : 0,
    };
  });
}

/**
 * Total monthly earning across all chain levels with 10 subscribers.
 */
export function getChainTotal(locale: CountryLanguage): string {
  const percentages = computeLevelPercentages();
  const examplePrice = REFERRAL_CONFIG.EXAMPLE_PRICE_CENTS;
  const TEN_USERS = 10;
  const totalCents = percentages.reduce(
    (sum, pct) => sum + Math.round(examplePrice * pct * TEN_USERS),
    0,
  );
  return fmtUSD(totalCents, locale);
}

/**
 * Cumulative scenario: how earnings grow as each chain level activates.
 */
export function getChainScenarios(locale: CountryLanguage): ChainScenario[] {
  const percentages = computeLevelPercentages();
  const examplePrice = REFERRAL_CONFIG.EXAMPLE_PRICE_CENTS;
  const TEN_USERS = 10;

  const levelEarnings = percentages.map((pct) =>
    Math.round(examplePrice * pct * TEN_USERS),
  );
  const fullTotal = levelEarnings.reduce((s, v) => s + v, 0);

  const result: ChainScenario[] = [];
  for (let i = 0; i < levelEarnings.length; i++) {
    const cumulative = levelEarnings.slice(0, i + 1).reduce((s, v) => s + v, 0);
    result.push({
      levelCount: i + 1,
      earning: fmtUSD(cumulative, locale),
      addedEarning: fmtUSD(levelEarnings[i] ?? 0, locale),
      totalBarPct:
        fullTotal > 0 ? Math.round((cumulative / fullTotal) * 100) : 0,
    });
  }
  return result;
}

/** Extra credit packs per month in the "heavy" and "power" spend examples. */
const HEAVY_EXTRA_PACKS = 4;
const POWER_EXTRA_PACKS = 20;

/**
 * Example spend profiles for referral articles, built only from real products:
 * the monthly plan, plus N one-time credit packs on top. Every amount is
 * derived from product prices and REFERRAL_CONFIG, so copy never quotes a
 * plan we don't sell.
 */
export function getReferralExampleParams(
  locale: CountryLanguage,
): Record<string, string> {
  const prices = getUsdPriceCents();
  const percentages = computeLevelPercentages();
  const direct = REFERRAL_CONFIG.DIRECT_PERCENTAGE;
  const skill = percentages[1] ?? 0;
  const fmt = (cents: number): string => fmtUSD(Math.round(cents), locale);

  const plan = prices.subscriptionMonthly;
  const plusPack = plan + prices.creditPack;
  const heavy = plan + HEAVY_EXTRA_PACKS * prices.creditPack;
  const power = plan + POWER_EXTRA_PACKS * prices.creditPack;
  const min = REFERRAL_CONFIG.MIN_PAYOUT_CENTS;

  return {
    directPct: fmtPct(direct),
    skillBonusPct: fmtPct(skill),
    planPrice: fmt(plan),
    packPrice: fmt(prices.creditPack),
    planEarn: fmt(plan * direct),
    planSkillEarn: fmt(plan * skill),
    plusPackSpend: fmt(plusPack),
    plusPackEarn: fmt(plusPack * direct),
    plusPackSkillEarn: fmt(plusPack * skill),
    heavyPacks: String(HEAVY_EXTRA_PACKS),
    heavySpend: fmt(heavy),
    heavyEarn: fmt(heavy * direct),
    heavySkillEarn: fmt(heavy * skill),
    powerPacks: String(POWER_EXTRA_PACKS),
    powerSpend: fmt(power),
    powerEarn: fmt(power * direct),
    powerSkillEarn: fmt(power * skill),
    /** How many plan subscribers one power user is worth. */
    powerVsPlan: String(Math.floor(power / plan)),
    tenPlanEarn: fmt(10 * plan * direct),
    minPayout: fmt(min),
    payoutPlanMonths: String(Math.ceil(min / (plan * direct))),
    payoutPowerMonths: String(Math.ceil(min / (power * direct))),
  };
}
