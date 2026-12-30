import { expect, test } from "bun:test";

import { defaultLocale } from "../../../../core/i18n/core/config";
import { scopedTranslation } from "../../i18n";
import { clusterStatusFigure } from "./repository";

const { t } = scopedTranslation.scopedT(defaultLocale);

test("cluster figure retains observation and evidence for each resource kind", () => {
  const result = clusterStatusFigure(
    {
      overallStatus: "Degraded",
      nodes: [{ name: "worker", status: "NotReady", role: "worker", ip: "203.0.113.1" }],
      components: [{ name: "redis", status: "Healthy", namespace: "service" }],
      podCounts: { service: 2 },
    },
    t,
  );

  expect(result.filteredTotal).toBe(4);
  expect(result.rows.map(({ cells }) => cells)).toEqual([
    { item: "Overall Status", status: "Degraded" },
    { item: "worker", status: "NotReady", node: "worker · 203.0.113.1" },
    { item: "redis", status: "Healthy", component: "service" },
    { item: "service", pods: 2 },
  ]);
});
