import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, test } from "vitest";

import { scopedTranslation } from "./i18n";
import { openOperationsDashboard } from "./repository";

test("the native operations layout shows the existing counts and owning tools", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = { user: await resolveTestAdminUser(), locale: defaultLocale };
  const report = await openOperationsDashboard({}, actor, logger, t("title"));
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  const { blocks } = report.data.view;
  const { kpis, attention } = report.data.summary;
  expect(blocks.slice(0, 3).map(({ result }) => [
    result?.kind === "scalar" ? result.current.value : null,
    result?.link?.tool,
  ])).toEqual(kpis.map(({ value, drill }) => [value, drill?.alias]));
  const status = blocks[3]?.result;
  expect(status?.kind).toBe("status");
  if (status?.kind === "status") {
    expect(status.items.flatMap(({ link }) => link ? [link.tool] : [])).toEqual(attention.map(({ drill }) => drill.alias));
  }
});
