/** Seeds the charts of accounts in `templates/` and the demo company's ledger. */

import { and, eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { formatDatabase } from "next-vibe/logger/formatters";
import type { EndpointLogger } from "next-vibe/logger/types";

import { findDemoCompany } from "@/companies/demo-company.repository";

import { accountNodes, coaTemplateNodes, coaTemplates } from "./db";
import { seedDemoLedger } from "./demo-ledger";
import { AccountSubtype } from "./enum";
import { atNodes } from "./templates/at";
import { deNodes } from "./templates/de";
import { skNodes } from "./templates/sk";
import { standardNodes } from "./templates/standard";

export const priority = 40;

// ---- Template definitions ----

const TEMPLATES = [
  {
    country: "XX",
    name: "IFRS Generic Chart of Accounts",
    description:
      "A generic IFRS-aligned chart of accounts suitable for any country.",
    isDefault: true,
    version: "1.0",
    nodes: standardNodes,
  },
  {
    country: "DE",
    name: "SKR03 – Standardkontenrahmen 03",
    description:
      "German standard chart of accounts SKR03 for GmbH and small companies.",
    isDefault: false,
    version: "2024",
    nodes: deNodes,
  },
  {
    country: "AT",
    name: "ÖKR – Österreichischer Kontenrahmen",
    description:
      "Austrian standard chart of accounts (ÖKR) for GmbH and limited liability companies.",
    isDefault: false,
    version: "2024",
    nodes: atNodes,
  },
  {
    country: "SK",
    name: "Rámcová účtová osnova (SK)",
    description:
      "Slovak framework chart of accounts for businesses (Opatrenie MF SR 23054/2002-92) for s.r.o. and sole traders.",
    isDefault: false,
    version: "2025",
    nodes: skNodes,
  },
] as const;

// ---- Seed functions ----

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
    await db
      .update(coaTemplateNodes)
      .set({ subtype: node.subtype })
      .where(eq(coaTemplateNodes.id, stored.id));
    const updated = await db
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

async function seedTemplate(
  logger: EndpointLogger,
  template: (typeof TEMPLATES)[number],
): Promise<void> {
  const existing = await db
    .select({ id: coaTemplates.id })
    .from(coaTemplates)
    .where(eq(coaTemplates.country, template.country))
    .limit(1);

  if (existing.length > 0) {
    const existingId = existing[0].id;
    // Template row exists — check if nodes were seeded (idempotency guard).
    const nodeExists =
      (
        await db
          .select({ id: coaTemplateNodes.id })
          .from(coaTemplateNodes)
          .where(eq(coaTemplateNodes.templateId, existingId))
          .limit(1)
      ).length > 0;

    if (nodeExists) {
      // Template accounts added later (e.g. GRNI) reach existing installs:
      // insert the codes the stored template does not have yet.
      const storedNodes = await db
        .select({
          id: coaTemplateNodes.id,
          code: coaTemplateNodes.code,
          subtype: coaTemplateNodes.subtype,
        })
        .from(coaTemplateNodes)
        .where(eq(coaTemplateNodes.templateId, existingId));
      const storedCodes = new Set(storedNodes.map((row) => row.code));
      await promoteTemplateSubtypes(logger, template, storedNodes);
      const missing = template.nodes.filter(
        (node) => !storedCodes.has(node.code),
      );
      if (missing.length > 0) {
        await db.insert(coaTemplateNodes).values(
          missing.map((node) => ({
            templateId: existingId,
            code: node.code,
            name: node.name,
            nameDe: node.nameDe,
            namePl: node.namePl,
            type: node.type,
            subtype: node.subtype,
            parentCode: node.parentCode,
            isPostable: node.isPostable,
            sortOrder: node.sortOrder,
          })),
        );
        logger.info(
          `Added ${missing.length} new accounts to CoA template ${template.country}`,
        );
      }
      return;
    }

    // Nodes missing — seed them using the recovered templateId.
    logger.info(
      `CoA template ${template.country} exists but has no nodes — seeding nodes now`,
    );
    const nodeValues = template.nodes.map((node) => ({
      templateId: existingId,
      code: node.code,
      name: node.name,
      nameDe: node.nameDe,
      namePl: node.namePl,
      type: node.type,
      subtype: node.subtype,
      parentCode: node.parentCode,
      isPostable: node.isPostable,
      sortOrder: node.sortOrder,
    }));
    const CHUNK_R = 200;
    for (let i = 0; i < nodeValues.length; i += CHUNK_R) {
      await db
        .insert(coaTemplateNodes)
        .values(nodeValues.slice(i, i + CHUNK_R));
    }
    logger.info(
      `Seeded ${nodeValues.length} nodes for CoA template ${template.country}`,
    );
    return;
  }

  let templateId: string | undefined;
  try {
    const [inserted] = await db
      .insert(coaTemplates)
      .values({
        country: template.country,
        name: template.name,
        description: template.description ?? "",
        isDefault: template.isDefault ?? false,
        version: template.version ?? "1",
      })
      .returning({ id: coaTemplates.id });
    templateId = inserted?.id;
  } catch (insertError) {
    logger.warn(`Failed to insert CoA template: ${template.country}`, {
      error: String(insertError),
    });
    return;
  }

  if (!templateId) {
    logger.warn(`CoA template insert returned no row: ${template.country}`);
    return;
  }

  const nodeValues = template.nodes.map((node) => ({
    templateId,
    code: node.code,
    name: node.name,
    nameDe: node.nameDe,
    namePl: node.namePl,
    type: node.type,
    subtype: node.subtype,
    parentCode: node.parentCode,
    isPostable: node.isPostable,
    sortOrder: node.sortOrder,
  }));

  const CHUNK = 200;
  for (let i = 0; i < nodeValues.length; i += CHUNK) {
    await db.insert(coaTemplateNodes).values(nodeValues.slice(i, i + CHUNK));
  }

  logger.debug(
    `Seeded CoA template: ${template.country} (${template.name}) with ${nodeValues.length} accounts`,
  );
}

/**
 * Setup chart of accounts for a company from the XX (IFRS) template.
 * Idempotent — skips if accounts already exist.
 */
async function setupDemoCompanyCoA(
  logger: EndpointLogger,
  companyId: string,
): Promise<void> {
  // Check if already set up
  const existing = await db
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(eq(accountNodes.companyId, companyId))
    .limit(1);

  if (existing.length > 0) {
    logger.debug(`CoA already set up for company ${companyId} — skipping`);
    return;
  }

  // Use the XX (IFRS) template
  const [template] = await db
    .select()
    .from(coaTemplates)
    .where(eq(coaTemplates.country, "XX"))
    .limit(1);

  if (!template) {
    logger.error("XX template not found — cannot setup demo company CoA");
    return;
  }

  const templateNodes = await db
    .select()
    .from(coaTemplateNodes)
    .where(eq(coaTemplateNodes.templateId, template.id))
    .orderBy(coaTemplateNodes.sortOrder);

  // Build code→id map
  const nodeIdMap = new Map<string, string>();
  for (const node of templateNodes) {
    nodeIdMap.set(node.code, crypto.randomUUID());
  }

  const insertValues = templateNodes.map((node) => ({
    id: nodeIdMap.get(node.code),
    companyId,
    templateNodeId: node.id,
    code: node.code,
    name: node.name,
    type: node.type,
    subtype: node.subtype,
    parentId: node.parentCode ? (nodeIdMap.get(node.parentCode) ?? null) : null,
    isPostable: node.isPostable,
    isActive: true,
    isSystem: true,
    sortOrder: node.sortOrder,
  }));

  if (insertValues.length === 0) {
    logger.warn("XX template has no nodes — skipping demo company CoA setup");
    return;
  }

  const CHUNK_NODES = 200;
  for (let i = 0; i < insertValues.length; i += CHUNK_NODES) {
    await db
      .insert(accountNodes)
      .values(insertValues.slice(i, i + CHUNK_NODES));
  }

  logger.debug(
    `CoA setup for demo company: ${insertValues.length} accounts created`,
  );
}

export async function dev(logger: EndpointLogger): Promise<void> {
  for (const template of TEMPLATES) {
    await seedTemplate(logger, template);
  }

  const company = await findDemoCompany();
  if (company) {
    await setupDemoCompanyCoA(logger, company.id);
    await seedDemoLedger(company);
  }
  logger.info(
    formatDatabase(`CoA templates: ${TEMPLATES.length} countries`, "📊"),
  );
}

export async function prod(logger: EndpointLogger): Promise<void> {
  for (const template of TEMPLATES) {
    await seedTemplate(logger, template);
  }
}
