import { z } from "zod";

import { AccountTypeDB } from "../enum";

export const blockerCodes = [
  "country",
  "entity",
  "fiscal",
  "classification",
  "effective",
  "comparative",
  "periods",
  "open",
  "draft",
  "empty",
  "limit",
  "currency",
  "valuation",
  "journal",
  "mapping",
  "maturity",
  "correction",
  "allocation",
  "sign",
  "trial",
  "balance",
  "result",
  "rounding",
  "review",
  "notes",
  "largeSchedules",
  "identity",
  "validator",
  "changed",
] as const;
export type BlockerCode = (typeof blockerCodes)[number];

export const checkCodes = ["trial", "balance", "result"] as const;
export type CheckCode = (typeof checkCodes)[number];
export const sides = ["balance", "income"] as const;

export const blockerSchema = z.object({
  code: z.enum(blockerCodes),
  reference: z.string(),
});

export const checkSchema = z.object({
  code: z.enum(checkCodes),
  current: z.string().nullable(),
  previous: z.string().nullable(),
});

export const amountRowSchema = z.object({
  side: z.enum(sides),
  row: z.number().int(),
  current: z.string().nullable(),
  previous: z.string().nullable(),
  currentWhole: z.string().nullable(),
  previousWhole: z.string().nullable(),
  currentTrace: z.array(z.string()),
  previousTrace: z.array(z.string()),
});

export const accountRowSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  current: z.string().nullable(),
  previous: z.string().nullable(),
  currentDebit: z.string().nullable(),
  currentCredit: z.string().nullable(),
  previousDebit: z.string().nullable(),
  previousCredit: z.string().nullable(),
  side: z.enum(sides).nullable(),
  row: z.number().int().nullable(),
  mappingBlocker: z.enum(blockerCodes).nullable(),
});

export const ledgerTotalSchema = z.object({
  type: z.enum(AccountTypeDB),
  current: z.string().nullable(),
  previous: z.string().nullable(),
  currentTrace: z.array(z.string()),
  previousTrace: z.array(z.string()),
});

export const periodSchema = z.object({
  from: z.string(),
  through: z.string(),
});

export const formSchema = z.object({
  code: z.enum(["UZMUJv14", "UZPODv14"]),
  formUrl: z.url(),
  schemaUrl: z.url(),
  schemaSha256: z.string(),
  catalogue: z.url(),
  act: z.url(),
  legalUrl: z.url(),
  effectiveFrom: z.string(),
  mappedFrom: z.string(),
  mappedThrough: z.string(),
});

export const artifactSchema = z.object({
  name: z.string(),
  content: z.string(),
  sha256: z.string(),
});

export function decimal(units: bigint): string {
  const negative = units < BigInt(0);
  const absolute = negative ? -units : units;
  return `${negative ? "-" : ""}${absolute / BigInt(10_000)}.${String(absolute % BigInt(10_000)).padStart(4, "0")}`;
}

export function wholeEuros(units: bigint): bigint {
  // Symmetric mathematical rounding, including negative values and exact halves.
  return units < BigInt(0)
    ? -((-units + BigInt(5_000)) / BigInt(10_000))
    : (units + BigInt(5_000)) / BigInt(10_000);
}
