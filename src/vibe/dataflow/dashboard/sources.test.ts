import { expect, it } from "vitest";

import { figureSources } from "@/generated/dataflow/figure-sources";

import { getFullPath } from "../../core/core-utils/path";
import { loadRegisteredEndpoint } from "../../core/definition/loader";
import { figureSourceOf } from "./sources";

it("lists every source as its definition describes it", async () => {
  expect(figureSources.length).toBeGreaterThan(50);
  for (const source of figureSources) {
    const path = getFullPath(source.tool);
    const endpoint = path ? await loadRegisteredEndpoint(path) : null;
    expect(endpoint && figureSourceOf(endpoint)).toEqual(source);
  }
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
