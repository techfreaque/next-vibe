/** Seeds the charts of accounts in `templates/` and the demo company's ledger. */

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { formatDatabase } from "next-vibe/logger/formatters";
import type { EndpointLogger } from "next-vibe/logger/types";

import { findDemoCompany } from "@/companies/demo-company.repository";
import { CHART_TEMPLATES } from "@/tax/compliance/profiles";

import { accountNodes, coaTemplateNodes, coaTemplates } from "./db";
import { seedDemoLedger } from "./demo-ledger";
import { storeTemplates } from "./templates/store";

export const priority = 40;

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
  await storeTemplates(logger);

  const company = await findDemoCompany();
  if (company) {
    await setupDemoCompanyCoA(logger, company.id);
    await seedDemoLedger(company);
  }
  logger.info(
    formatDatabase(`CoA templates: ${CHART_TEMPLATES.length} charts`, "📊"),
  );
}

export async function prod(logger: EndpointLogger): Promise<void> {
  await storeTemplates(logger);
}
