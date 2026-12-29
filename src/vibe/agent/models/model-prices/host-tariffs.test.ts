import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { getSrcDir } from "@/env/paths";

import { verifiedModelEndpoints } from "../../ai-stream/providers/openrouter/verified-endpoints";
import {
  applyHostTariffChanges,
  hostTariffCatalogChanges,
  planHostTariffChanges,
} from "./host-tariffs";
import type { HostTariffUpdate } from "./providers/base";

const model = "moonshotai/kimi-k3";
const [first, second] = verifiedModelEndpoints(model)?.endpoints ?? [];
if (!first || !second) {
  expect.unreachable("Kimi K3 is pinned to verified hosts");
}
const live = (
  host: typeof first,
  rates: Partial<HostTariffUpdate> = {},
): HostTariffUpdate => ({
  model,
  slug: host.slug,
  input: host.input,
  output: host.output,
  cached: host.cached,
  source: "openrouter-api",
  ...rates,
});

describe("tariffs of pinned hosts", () => {
  it("names the host that raised its price", () => {
    expect(
      hostTariffCatalogChanges([
        live(first),
        live(second, { input: second.input * 2 }),
      ]),
    ).toEqual([
      expect.objectContaining({
        providerModel: `${model} @ ${second.slug}`,
        field: "inputTokenCost",
        oldValue: second.input,
        changePercent: 100,
      }),
    ]);
  });

  it("writes only the changed rate of only that host", () => {
    const source = readFileSync(
      join(
        getSrcDir(),
        "vibe/agent/ai-stream/providers/openrouter/verified-endpoints.ts",
      ),
      "utf-8",
    );
    const { content, applied } = applyHostTariffChanges(
      source,
      planHostTariffChanges([
        live(first),
        live(second, { output: second.output + 1.25 }),
      ]),
    );
    expect(applied).toBe(1);
    const lines = source.split("\n");
    const changed = content
      .split("\n")
      .flatMap((line, at) => (line === lines[at] ? [] : [line.trim()]));
    expect(changed).toEqual([`output: ${second.output + 1.25},`]);
  });

  it("never writes a jump that looks like a reading error", () => {
    const changes = planHostTariffChanges([
      live(first, { input: first.input * 100 }),
    ]);
    expect(changes[0]?.suspect).toBe(true);
    expect(applyHostTariffChanges("", changes).applied).toBe(0);
  });
});
