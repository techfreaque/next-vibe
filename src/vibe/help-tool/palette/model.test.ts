import { describe, expect, it } from "bun:test";

import type { LibraryCatalogEntry } from "../library/schema";
import { translations } from "./i18n/en";
import {
  customerMatchRank,
  formatCliHint,
  nextResultId,
  paletteToolDescription,
  paletteToolTitle,
  parseSearch,
  rankTools,
  textRank,
} from "./model";
import { paletteRoutes } from "./record-targets";

function entry(
  route: string,
  title: string,
  kind: LibraryCatalogEntry["kind"],
): LibraryCatalogEntry {
  return {
    route,
    title,
    kind,
    description: "Refund and accounting operations",
    job: "get-paid",
    scope: "platform",
    categoryLabel: "Money",
  };
}

const catalog = [
  {
    ...entry("chart-of-accounts/reports/profit-loss/GET", "P&L", "report"),
    aliases: ["coa-profit-loss"],
  },
  entry("refund-settings", "Refund settings", "action"),
  entry(paletteRoutes.saleRefund, "Refund an order", "action"),
  entry(paletteRoutes.payments, "Payment processor", "collection"),
  entry(paletteRoutes.refund, "Process refund", "action"),
  entry(paletteRoutes.billInbox, "Supplier bills inbox", "collection"),
  entry(paletteRoutes.billApproval, "Review bill status", "action"),
];

const rank = (query: string): string[] =>
  rankTools(catalog, parseSearch(query), translations.terms, new Map()).map(
    ({ route }) => route,
  );

describe("palette search", () => {
  it("finds authorized tools by existing route alias", () => {
    expect(rank("coa-profit-loss")[0]).toBe(
      "chart-of-accounts/reports/profit-loss/GET",
    );
  });

  it("puts the payment and till refund actions above general refund tools", () => {
    expect(rank("refund").slice(0, 3)).toEqual([
      paletteRoutes.refund,
      paletteRoutes.saleRefund,
      paletteRoutes.payments,
    ]);
    expect(rank("> refund")).not.toContain(paletteRoutes.payments);
  });

  it("finds the supplier bill action from Rechnung buchen", () => {
    expect(rank("Rechnung buchen").slice(0, 2)).toEqual([
      paletteRoutes.billApproval,
      paletteRoutes.billInbox,
    ]);
  });

  it("keeps people and receipt prefixes out of the tools list", () => {
    expect(parseSearch(" @web ")).toEqual({ mode: "people", text: "web" });
    expect(parseSearch("# K1-20")).toEqual({ mode: "records", text: "K1-20" });
    expect(rank("@web")).toEqual([]);
    expect(rank("# K1-20")).toEqual([]);
  });

  it("ranks name fragments above incidental matches", () => {
    const company = customerMatchRank(
      "Weber Logistik",
      "",
      "company@example.test",
      "web",
    );
    const surname = customerMatchRank(
      "Jonas Weber",
      "",
      "person@example.test",
      "web",
    );
    const email = customerMatchRank(
      "Mia Krause",
      "",
      "mia@webstudio.example.test",
      "web",
    );
    expect(surname).toBe(company);
    expect(company).toBeGreaterThan(email);
    expect(textRank("Chloé Martin", "chloe")).toBeGreaterThan(0);
  });

  it("moves within visible options even when the previous selection disappears", () => {
    const ids = ["payment-refund", "sale-refund", "payments"];
    expect(nextResultId(ids, "payment-refund", "ArrowDown")).toBe(
      "sale-refund",
    );
    expect(nextResultId(ids, "payments", "ArrowDown")).toBe("payments");
    expect(nextResultId(ids, "missing-record", "ArrowUp")).toBe("payments");
    expect(nextResultId(ids, "payments", "Home")).toBe("payment-refund");
    expect(nextResultId([], undefined, "ArrowDown")).toBeUndefined();
  });

  it("strips raw LLM prompt sentences and hides developer v1/debug routes on human queries", () => {
    const generateImage: LibraryCatalogEntry = {
      ...entry("generate_image", "Generate Image", "action"),
      scope: "self",
      description:
        "Generate an image from a text prompt. Use the models tool with modelType=image to see available models and their capabilities. Pass aspectRatio (e.g. 16:9) for landscape or portrait output. Returns imageUrl plus the real width, height and outputAspectRatio of the file.",
    };
    const v1Images: LibraryCatalogEntry = {
      ...entry("v1-images-generations", "v1 images", "action"),
      developerTool: true,
      description:
        "Generate images with any image model from GET /v1/models. OpenAI images format: url (signed, valid 7 days) or b64_json. Billed per image.",
    };
    const screenshot: LibraryCatalogEntry = {
      ...entry("browser-screenshot", "Screenshot", "action"),
      description:
        "Capture a visual screenshot of the page or a specific element. Returns an image. Use to verify UI state.",
    };
    expect(paletteToolDescription(generateImage)).toBe(
      "Generate an image from a text prompt.",
    );
    const ranked = rankTools(
      [v1Images, screenshot, generateImage],
      parseSearch("image"),
      translations.terms,
      new Map(),
    );
    expect(ranked.map(({ route }) => route)).toEqual(["generate_image"]);
    expect(
      rankTools(
        [v1Images, generateImage],
        parseSearch("v1 images"),
        translations.terms,
        new Map(),
      ).map(({ route }) => route),
    ).toContain("v1-images-generations");
  });

  it("cleans CLI method suffixes, 1-word action titles and bucket phrasing", () => {
    expect(formatCliHint("payment_refund_POST")).toBe("payment-refund");
    expect(formatCliHint("companies_create_POST")).toBe("companies-create");
    expect(formatCliHint("generate_image")).toBe("generate_image");
    expect(formatCliHint("pos-order-refund")).toBe("pos-order-refund");

    expect(
      paletteToolTitle(
        {
          ...entry("api-unlock-decide", "Decide", "action"),
          fullTitle: "Decide an ID check",
        },
        "image",
      ),
    ).toBe("Decide an ID check");
    expect(
      paletteToolTitle(
        {
          ...entry("custom-decide", "Decide", "action"),
          categoryLabel: "ID checks",
        },
        "image",
      ),
    ).toBe("Decide · ID checks");

    expect(
      paletteToolDescription({
        ...entry("payments-refund-count", "Refunds", "report"),
        description: "Number of succeeded refunds per bucket. Admin accounts excluded.",
      }),
    ).toBe("Number of succeeded refunds per period. Admin accounts excluded.");
    expect(
      paletteToolDescription({
        ...entry("credits-refunded", "Credits Refunded", "report"),
        description: "Sum of refund transaction amounts per resolution bucket",
      }),
    ).toBe("Sum of refund transaction amounts per period");
    expect(
      paletteToolDescription({
        ...entry("credits-refunded", "Erstattete Credits", "report"),
        description: "Summe der Rückerstattungs-Transaktionsbeträge pro Auflösungs-Bucket",
      }),
    ).toBe("Summe der Rückerstattungs-Transaktionsbeträge pro Zeitraum");
    expect(
      paletteToolDescription({
        ...entry("generate-music", "Generate Music", "action"),
        description:
          "Generate music from a text prompt. Returns audioUrl and durationSeconds.",
      }),
    ).toBe("Generate music from a text prompt.");
  });
});
