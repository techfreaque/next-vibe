import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { coaTemplateNodes, coaTemplates } from "../db";

/**
 * Completes a hand-made `account_nodes` table: every posting asks which
 * built-in chart a company's accounts came from (shared/company-chart.ts).
 */
export const CHART_TEST_DDL = `
  ALTER TABLE account_nodes ADD COLUMN IF NOT EXISTS template_node_id uuid;
  ${looseTable(coaTemplates)}
  ${looseTable(coaTemplateNodes)}
`;
