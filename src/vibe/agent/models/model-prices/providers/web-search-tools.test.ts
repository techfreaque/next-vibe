import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { TOOL_COST_PROVIDERS } from "@/credits/tool-cost-providers";
import { GBP_TO_USD } from "@/finance/sources/providers";

import {
  applyToolPriceChanges,
  planToolPriceChanges,
  toolCreditsPerRequest,
} from "../tool-prices";
import {
  parseBravePrice,
  parseKagiPrice,
  parseMojeekPrice,
  parseYepPrice,
} from "./web-search-tools";

function fixture(name: string): string {
  return readFileSync(join(import.meta.dir, "fixtures", name), "utf-8");
}

describe("web search tool price parsers (saved pricing pages)", () => {
  it("parses Brave per 1,000 requests", () => {
    expect(parseBravePrice(fixture("brave-pricing.html"))).toBeCloseTo(0.005);
  });
  it("parses the Mojeek Business plan in GBP", () => {
    expect(parseMojeekPrice(fixture("mojeek-pricing.html"))).toBeCloseTo(
      (3 * GBP_TO_USD) / 1000,
    );
  });
  it("parses the Business price when Mojeek encodes the pound sign", () => {
    for (const pound of ["&pound;", "&#163;", "&#xA3;"]) {
      const html = `<p>Startup</p><p class="price">${pound}2</p><h5>per 1,000 requests</h5>
        <p>Business</p><p class="price">${pound}3</p><h5>per 1,000 requests</h5>`;
      expect(parseMojeekPrice(html)).toBeCloseTo((3 * GBP_TO_USD) / 1000, 10);
    }
  });
  it("parses Yep Balanced per completed request", () => {
    expect(parseYepPrice(fixture("yep-pricing.html"))).toBeCloseTo(0.004);
  });
  it("uses the Yep pay-as-you-go rate rather than a competitor comparison", () => {
    const html = `<h2>Pay as you go</h2><p>For agent builders and developers</p>
      <p>$1 / 1,000 searches after your $15 free credit</p>
      <p>Other web search APIs list $4 per 1,000 searches.</p>`;
    expect(parseYepPrice(html)).toBeCloseTo(0.001);
    expect(parseYepPrice("<p>Other APIs list $4 per 1,000 searches.</p>")).toBeUndefined();
  });
  it("parses Kagi FastGPT per query with web search", () => {
    expect(parseKagiPrice(fixture("kagi-fastgpt.html"))).toBeCloseTo(0.015);
  });
  it("returns undefined when the layout changed", () => {
    expect(parseBravePrice("<html>nothing</html>")).toBeUndefined();
    expect(parseKagiPrice("<html>nothing</html>")).toBeUndefined();
  });
});

describe("tool price planning and patching", () => {
  const source = [
    "const MOJEEK_SEARCH_BASE_COST_PER_1000_USD = 4.0;",
    "const KAGI_SEARCH_BASE_COST_PER_REQUEST_USD = 0.015;",
    "",
  ].join("\n");

  it("reports no change when upstream matches the current constants", () => {
    expect(
      planToolPriceChanges([
        {
          toolId: TOOL_COST_PROVIDERS.YEP.modelId,
          usdPerRequest: 0.001,
          source: "x",
        },
      ]),
    ).toEqual([]);
  });

  it("patches the constant with an updated comment when the price moved", () => {
    const changes = planToolPriceChanges([
      {
        toolId: TOOL_COST_PROVIDERS.MOJEEK.modelId,
        usdPerRequest: 0.005,
        source: "https://www.mojeek.com/services/",
      },
    ]);
    expect(changes).toHaveLength(1);
    expect(changes[0]?.newCredits).toBe(toolCreditsPerRequest(0.005));
    const patched = applyToolPriceChanges(source, changes, "2026-11-28");
    expect(patched.content).toContain(
      "const MOJEEK_SEARCH_BASE_COST_PER_1000_USD = 5.0; // updated: 2026-11-28 from mojeek.com",
    );
    expect(patched.applied).toHaveLength(1);
  });

  it("never applies a suspect jump", () => {
    const changes = planToolPriceChanges([
      {
        toolId: TOOL_COST_PROVIDERS.KAGI.modelId,
        usdPerRequest: 15,
        source: "x",
      },
    ]);
    expect(changes[0]?.suspect).toBe(true);
    const patched = applyToolPriceChanges(source, changes, "2026-11-28");
    expect(patched.content).toBe(source);
    expect(patched.applied).toHaveLength(0);
  });
});
