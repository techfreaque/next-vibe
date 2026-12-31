import { expect, it } from "vitest";
import { z } from "zod";

import { figureSources } from "@/generated/dataflow/figure-sources";

import { getFullPath } from "../../core/core-utils/path";
import { defaultLocale } from "../../core/i18n/core/config";
import { loadRegisteredEndpoint } from "../../core/definition/loader";
import { figureFieldsOf, figureSourceOf } from "./sources";

const rangeSchema = z.object({
  children: z.object({ range: z.object({ label: z.string() }) }),
});

it("lists every source as its definition describes it", async () => {
  expect(figureSources.length).toBeGreaterThan(50);
  for (const source of figureSources) {
    const path = getFullPath(source.tool);
    const endpoint = path ? await loadRegisteredEndpoint(path) : null;
    expect(endpoint && figureSourceOf(endpoint)).toEqual(source);
  }
});

it("has a screen for every source, so that nobody sees raw data", async () => {
  const bare: string[] = [];
  const nameless: string[] = [];
  for (const { tool } of figureSources) {
    const path = getFullPath(tool);
    const endpoint = path ? await loadRegisteredEndpoint(path) : null;
    if (!endpoint || !("render" in endpoint.fields && endpoint.fields.render)) {
      bare.push(tool);
    }
    const { t } = endpoint?.scopedTranslation.scopedT(defaultLocale) ?? {};
    const labels = endpoint && [
      ...figureFieldsOf(endpoint).flatMap(({ label }) => label ?? []),
      rangeSchema.parse(endpoint.fields).children.range.label,
    ];
    if (labels?.some((label) => t?.(label) === label)) {
      nameless.push(tool);
    }
  }
  expect(bare).toEqual([]);
  expect(nameless).toEqual([]);
});

it("separates figures of a company from those of the installation", () => {
  const places = new Map(
    figureSources.map(({ tool, company, platform }) => [
      tool,
      { company, platform },
    ]),
  );
  expect(places.get("sales-figures")).toEqual({
    company: true,
    platform: false,
  });
  expect(places.get("credit-figures")).toEqual({
    company: false,
    platform: true,
  });
  // One newsletter per company, campaign mails for the installation.
  expect(places.get("campaign-figures")).toEqual({
    company: true,
    platform: true,
  });
  // Lists whose only figure is the total of their own rows.
  expect(places.has("payment-invoice-list")).toBe(false);
  expect(places.has("payment-estimate-list")).toBe(false);
});
