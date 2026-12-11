/**
 * Definition pieces shared by the ratio history endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

import { accountingAllowedRoles } from "../../shared/allowed-roles";
import { RatioDirectionDB, RatioPeriodKindDB } from "./enum";
import { AMOUNT_KEYS, RATIO_KEYS } from "./model";

export const ratioHistoryRoles = accountingAllowedRoles;

export const ratioHistoryErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const ratioPeriodSchema = z.object({
  label: z.string(),
  start: z.string(),
  end: z.string(),
  partial: z.boolean(),
  empty: z.boolean(),
  savedAt: z.string().nullable(),
});

export const ratioRowSchema = z.object({
  key: z.enum(RATIO_KEYS),
  unit: z.enum(["ratio", "percent", "days"]),
  higherIsBetter: z.boolean(),
  values: z.array(z.number().nullable()),
  saved: z.array(z.number().nullable()),
  latest: z.number().nullable(),
  previous: z.number().nullable(),
  changePercent: z.number().nullable(),
  average: z.number().nullable(),
  vsAverage: z.number().nullable(),
  direction: z.enum(RatioDirectionDB),
});
export type RatioRowOut = z.infer<typeof ratioRowSchema>;

export const amountRowSchema = z.object({
  key: z.enum(AMOUNT_KEYS),
  values: z.array(z.number()),
});

export const periodKindSchema = z.enum(RatioPeriodKindDB);

/** Translation key per ratio / amount. */
export const RATIO_LABELS = {
  currentRatio: "ratios.currentRatio",
  quickRatio: "ratios.quickRatio",
  cashRatio: "ratios.cashRatio",
  grossMargin: "ratios.grossMargin",
  operatingMargin: "ratios.operatingMargin",
  netMargin: "ratios.netMargin",
  roa: "ratios.roa",
  roe: "ratios.roe",
  debtRatio: "ratios.debtRatio",
  equityRatio: "ratios.equityRatio",
  debtToEquity: "ratios.debtToEquity",
  interestCoverage: "ratios.interestCoverage",
  assetTurnover: "ratios.assetTurnover",
  dso: "ratios.dso",
  dpo: "ratios.dpo",
  dio: "ratios.dio",
} as const;

export const AMOUNT_LABELS = {
  revenue: "amounts.revenue",
  netProfit: "amounts.netProfit",
  totalAssets: "amounts.totalAssets",
  totalEquity: "amounts.totalEquity",
  cash: "amounts.cash",
} as const;

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
