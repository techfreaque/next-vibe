/**
 * The built-in charts of accounts as rows: the seeds write them at start, the
 * setup of a company writes one that is not there yet.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChartTemplate } from "@/tax/compliance/profiles";

import { accountNodes, coaTemplateNodes, coaTemplates } from "../db";
import { AccountSubtype } from "../enum";
import type { LedgerTransaction } from "../shared/ledger-write";
import { TEMPLATE_NODES } from "./nodes";

const TEMPLATES = [
  {
    country: "XX",
    name: "IFRS Generic Chart of Accounts",
    description:
      "A generic IFRS-aligned chart of accounts suitable for any country.",
    isDefault: true,
    version: "1.0",
    nodes: TEMPLATE_NODES.XX,
  },
  {
    country: "DE",
    // The stored name of the first German chart; see templates/de.ts.
    name: "SKR03 – Standardkontenrahmen 03",
    description:
      "German standard chart of accounts SKR03 for GmbH and small companies.",
    isDefault: false,
    version: "2024",
    nodes: TEMPLATE_NODES.DE,
  },
  {
    country: "DE_SKR03",
    name: "DATEV-Kontenrahmen SKR03",
    description: "German standard chart of accounts SKR03 (DATEV, 2027).",
    isDefault: false,
    version: "2027",
    nodes: TEMPLATE_NODES.DE_SKR03,
  },
  {
    country: "DE_SKR04",
    name: "DATEV-Kontenrahmen SKR04",
    description: "German standard chart of accounts SKR04 (DATEV, 2027).",
    isDefault: false,
    version: "2027",
    nodes: TEMPLATE_NODES.DE_SKR04,
  },
  {
    country: "AT",
    name: "ÖKR – Österreichischer Kontenrahmen",
    description:
      "Austrian standard chart of accounts (ÖKR) for GmbH and limited liability companies.",
    isDefault: false,
    version: "2024",
    nodes: TEMPLATE_NODES.AT,
  },
  {
    country: "SK",
    name: "Rámcová účtová osnova (SK)",
    description:
      "Slovak framework chart of accounts for businesses (Opatrenie MF SR 23054/2002-92) for s.r.o. and sole traders.",
    isDefault: false,
    version: "2025",
    nodes: TEMPLATE_NODES.SK,
  },
] as const;

type Subtype = (typeof coaTemplateNodes.$inferSelect)["subtype"];

/** Generic subtypes an existing account may be narrowed from. */
const GENERIC_SUBTYPES: readonly Subtype[] = [
  AccountSubtype.OTHER,
  AccountSubtype.CURRENT_ASSET,
];
/** Specific subtypes later template versions introduced on existing codes. */
const PROMOTED_SUBTYPES: readonly Subtype[] = [
  AccountSubtype.SUPPLIER_ADVANCE,
  AccountSubtype.CUSTOMER_ADVANCE,
  AccountSubtype.EMPLOYEE_PAYABLE,
  AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
];

/**
 * A template that later gave an existing code a specific subtype (e.g. SK
 * 314 supplier advances, 324 customer advances, 333 employee payables)
 * updates the stored template node and every company account created from
 * it that still carries the old generic subtype. Accounts a company
 * retyped itself keep their subtype.
 */
export async function promoteTemplateSubtypes(
  tx: Pick<LedgerTransaction, "update">,
  logger: EndpointLogger,
  template: {
    country: string;
    nodes: readonly { code: string; subtype: Subtype }[];
  },
  storedNodes: readonly { id: string; code: string; subtype: Subtype }[],
): Promise<void> {
  for (const node of template.nodes) {
    const stored = storedNodes.find((row) => row.code === node.code);
    if (
      !stored ||
      stored.subtype === node.subtype ||
      !GENERIC_SUBTYPES.includes(stored.subtype) ||
      !PROMOTED_SUBTYPES.includes(node.subtype)
    ) {
      continue;
    }
    await tx
      .update(coaTemplateNodes)
      .set({ subtype: node.subtype })
      .where(eq(coaTemplateNodes.id, stored.id));
    const updated = await tx
      .update(accountNodes)
      .set({ subtype: node.subtype, updatedAt: new Date() })
      .where(
        and(
          eq(accountNodes.templateNodeId, stored.id),
          inArray(accountNodes.subtype, [...GENERIC_SUBTYPES]),
        ),
      )
      .returning({ id: accountNodes.id });
    logger.info(
      `CoA template ${template.country} ${node.code}: subtype ${stored.subtype} -> ${node.subtype} (${updated.length} company accounts)`,
    );
  }
}

/**
 * Writes a built-in chart, or the accounts a stored one does not have yet.
 * Returns its id. Two writers at once wait for each other.
 */
export async function storeTemplate(
  tx: LedgerTransaction,
  chart: ChartTemplate,
  logger: EndpointLogger,
): Promise<string | undefined> {
  const template = TEMPLATES.find(({ country }) => country === chart);
  if (!template) {
    return undefined;
  }
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`coa-template:${chart}`}, 0))`,
  );
  const { nodes, ...details } = template;
  const [existing] = await tx
    .select({ id: coaTemplates.id })
    .from(coaTemplates)
    .where(eq(coaTemplates.country, chart))
    .limit(1);
  const [templateRow] = existing
    ? [existing]
    : await tx
        .insert(coaTemplates)
        .values(details)
        .returning({ id: coaTemplates.id });
  if (!templateRow) {
    return undefined;
  }
  const stored = await tx
    .select({
      id: coaTemplateNodes.id,
      code: coaTemplateNodes.code,
      subtype: coaTemplateNodes.subtype,
    })
    .from(coaTemplateNodes)
    .where(eq(coaTemplateNodes.templateId, templateRow.id));
  await promoteTemplateSubtypes(tx, logger, template, stored);
  const storedCodes = new Set(stored.map(({ code }) => code));
  const missing = nodes.filter(({ code }) => !storedCodes.has(code));
  if (missing.length > 0) {
    await tx
      .insert(coaTemplateNodes)
      .values(missing.map((node) => ({ ...node, templateId: templateRow.id })));
    logger.info(
      `Added ${missing.length} accounts to CoA template ${template.country}`,
    );
  }
  return templateRow.id;
}

/** Every built-in chart, for the seeds. */
export async function storeTemplates(logger: EndpointLogger): Promise<void> {
  for (const { country } of TEMPLATES) {
    await db.transaction((tx) => storeTemplate(tx, country, logger));
  }
}
