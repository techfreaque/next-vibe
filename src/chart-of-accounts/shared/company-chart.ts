import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { CHART_TEMPLATES, type ChartTemplate } from "@/tax/compliance/profiles";

import { accountNodes, coaTemplateNodes, coaTemplates } from "../db";
import { CHART_POSTING } from "../templates/nodes";
import type { ChartPosting } from "../templates/types";
import type { LedgerTransaction } from "./ledger-write";

/** The built-in charts a company's accounts came from, normally one. */
export async function companyCharts(
  tx: Pick<LedgerTransaction, "selectDistinct">,
  companyId: string,
): Promise<ChartTemplate[]> {
  const rows = await tx
    .selectDistinct({ chart: coaTemplates.country })
    .from(accountNodes)
    .innerJoin(
      coaTemplateNodes,
      eq(accountNodes.templateNodeId, coaTemplateNodes.id),
    )
    .innerJoin(coaTemplates, eq(coaTemplateNodes.templateId, coaTemplates.id))
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        inArray(coaTemplates.country, [...CHART_TEMPLATES]),
      ),
    );
  return CHART_TEMPLATES.filter((chart) =>
    rows.some((row) => row.chart === chart),
  );
}

/** Posting rules of the company's chart; null when it posts by account type. */
export async function companyPosting(
  tx: Pick<LedgerTransaction, "selectDistinct">,
  companyId: string,
): Promise<ChartPosting | null> {
  const [chart, other] = await companyCharts(tx, companyId);
  return chart && !other ? (CHART_POSTING[chart] ?? null) : null;
}
