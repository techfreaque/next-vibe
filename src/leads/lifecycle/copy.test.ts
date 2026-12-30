/**
 * Lifecycle copy - every user-journey email renders fully in every locale:
 * no unresolved {{params}}, no em/en dashes, no /tools links, honest dynamic
 * facts (refill date, news since the last chat or plan, own price).
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { describe, expect, it } from "vitest";

import { TicketImpact, ticketImpactCredits } from "@/contact/tickets/enum";

import {
  formatFreeCreditResetDate,
  getLifecycleCopy,
  type LifecycleCopy,
  type LifecycleCopyContext,
  newChatModelsSince,
  featuredNewModels,
} from "./emails";
import { LifecycleTemplate, type LifecycleTemplateValue } from "./enum";
import { fixedSince, NOTICEABLE_FIXES } from "./fixed-since";

const LOCALES: CountryLanguage[] = [
  "id-ID",
  "pt-BR",
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
];
const TEMPLATES = Object.values(LifecycleTemplate);
const counts = {
  modelCount: 90,
  mainstreamCount: 50,
  openCount: 25,
  uncensoredCount: 15,
};
const NOW = new Date("2026-11-25T12:00:00Z");

function allText(copy: LifecycleCopy): string {
  return [
    copy.subject,
    copy.preview,
    copy.intro,
    ...copy.items.flatMap((i) => [i.title, i.body]),
    copy.body,
    copy.cta.text,
    copy.cta.path,
    copy.ps ?? "",
  ].join("\n");
}

const base: LifecycleCopyContext = {
  newModels: [],
  fixes: [],
  resetDate: "1 December",
  mayOfferPlan: false,
  graceDate: "2 December",
  hasUsedChat: true,
  planEndDate: "9 December",
  plan: null,
};
const plan = { cancelledEarly: false, paidOnce: false, monthlyPrice: "$8" };
const fiveModels = ["GLM 5", "Qwen 4", "Kimi K3", "Llama 5", "Mistral 4"].map(
  (name) => ({ name, content: "mainstream" as const }),
);
/** Every branch the copy takes. */
const contexts: Record<string, LifecycleCopyContext> = {
  neverChatted: { ...base, hasUsedChat: false },
  plain: base,
  mayOffer: { ...base, mayOfferPlan: true },
  oneModel: {
    ...base,
    newModels: [{ name: "GLM 5", content: "uncensored" }],
  },
  manyModels: {
    ...base,
    newModels: fiveModels,
    fixes: ["brokenAnswer", "lostMessage"],
  },
  ownPrice: { ...base, plan },
  priceUnknown: { ...base, plan: { ...plan, monthlyPrice: null } },
  paidOnce: { ...base, plan: { ...plan, paidOnce: true } },
  cancelledEarly: { ...base, plan: { ...plan, cancelledEarly: true } },
};

const en = (
  template: typeof LifecycleTemplateValue,
  ctx: LifecycleCopyContext = base,
): LifecycleCopy => getLifecycleCopy(template, "en-US", counts, ctx);

/** Words for a mail that sells or asks for money. */
const ASKS_FOR_MONEY = /\/subscription\/buy|get a plan|plan from|[$€]\s?\d/i;

describe("lifecycle copy", () => {
  for (const locale of LOCALES) {
    for (const template of TEMPLATES) {
      it(`${locale} ${template} is complete in every variant`, () => {
        for (const ctx of Object.values(contexts)) {
          const copy = getLifecycleCopy(template, locale, counts, ctx);
          const text = allText(copy);
          expect(text).not.toMatch(/\{\{|undefined|[–—]/);
          expect(text).not.toContain("/tools");
          expect(copy.subject.length).toBeGreaterThan(5);
          expect(copy.cta.text.length).toBeGreaterThan(2);
        }
      });
    }
  }

  it("what's new leads with an uncensored model and calls no other one that", () => {
    const copy = en(LifecycleTemplate.WHATS_NEW, contexts.oneModel);
    expect(copy.subject).toBe("GLM 5 is new here, and it's uncensored");
    expect(copy.items).toEqual([
      {
        title: "GLM 5",
        body: "Take the last question an AI refused and put it to GLM 5.",
      },
    ]);
    expect(copy.body).toBe("");
    expect(allText(en(LifecycleTemplate.WHATS_NEW, contexts.manyModels))).not.toMatch(/uncensored/i);
  });

  it("what's new shows one model and names the others in one sentence", () => {
    const copy = en(LifecycleTemplate.WHATS_NEW, contexts.manyModels);
    expect(copy.subject).toBe("New while you were away: GLM 5");
    expect(copy.items.map((i) => i.title)).toEqual(["GLM 5"]);
    expect(copy.body).toBe("Also new: Qwen 4 and Kimi K3.");
  });

  it("what's new puts the uncensored model first, wherever it stands", () => {
    const copy = en(LifecycleTemplate.WHATS_NEW, {
      ...base,
      newModels: [
        { name: "Qwen 4", content: "mainstream" },
        { name: "GLM 5", content: "uncensored" },
      ],
    });
    expect(copy.items.map((i) => i.title)).toEqual(["GLM 5"]);
    expect(copy.body).toBe("Also new: Qwen 4.");
  });

  it("out of credits names a plan only to people who agreed to offers", () => {
    const notice = en(LifecycleTemplate.OUT_OF_CREDITS);
    expect(notice.cta.path).toBe("/subscription/overview");
    expect(allText(notice)).not.toMatch(ASKS_FOR_MONEY);
    const offer = en(LifecycleTemplate.OUT_OF_CREDITS, contexts.mayOffer);
    expect(offer.cta.path).toBe("/subscription/buy");
  });

  it("service mails never ask for money, whoever gets them", () => {
    for (const template of [
      LifecycleTemplate.SIGNUP_FIRST,
      LifecycleTemplate.SIGNUP_SECOND,
      LifecycleTemplate.SIGNUP_LAST,
      LifecycleTemplate.CUSTOMER_FIRST_WEEK,
      LifecycleTemplate.CUSTOMER_BUILD_NEXT,
      LifecycleTemplate.PLAN_CANCELLED,
    ]) {
      for (const ctx of Object.values(contexts)) {
        expect(allText(en(template, ctx))).not.toMatch(ASKS_FOR_MONEY);
      }
    }
  });

  it("customer mails open a reply and promise the ticket rewards", () => {
    for (const [template, impact] of [
      [LifecycleTemplate.CUSTOMER_FIRST_WEEK, TicketImpact.BUG],
      [LifecycleTemplate.CUSTOMER_BUILD_NEXT, TicketImpact.FEATURE],
    ] as const) {
      const copy = en(template);
      expect(copy.cta.path.startsWith("mailto:")).toBe(true);
      expect(allText(copy)).toContain(`${ticketImpactCredits[impact]} credits`);
    }
  });

  it("a plan that ends shows the reader's own price, or none", () => {
    const { PLAN_ENDS_SOON } = LifecycleTemplate;
    const kept = en(PLAN_ENDS_SOON, contexts.ownPrice);
    expect(kept.body).toContain("$8 a month");
    expect(kept.cta.path).toBe("/subscription/overview");
    expect(allText(en(PLAN_ENDS_SOON, contexts.priceUnknown))).not.toMatch(
      ASKS_FOR_MONEY,
    );
    // Paid once: there is nothing to keep, it is paid again.
    const again = en(PLAN_ENDS_SOON, contexts.paidOnce);
    expect(again.body).toContain("Nothing renews by itself");
    expect(again.cta).toEqual({
      text: "Pay for 30 more days",
      path: "/subscription/buy",
    });
  });

  it("whoever cancels within a day is not asked what went wrong", () => {
    const { PLAN_CANCELLED } = LifecycleTemplate;
    expect(en(PLAN_CANCELLED, contexts.ownPrice).id).toBe("plan-cancelled");
    expect(en(PLAN_CANCELLED, contexts.cancelledEarly).id).toBe(
      "plan-cancelled-early",
    );
  });

  it("news for former customers names only what is new, or says there is nothing", () => {
    const { PLAN_ENDED_NEWS } = LifecycleTemplate;
    const news = en(PLAN_ENDED_NEWS, contexts.manyModels);
    expect(news.items.map((item) => item.title)).toEqual([
      "Fixed",
      "5 new models",
    ]);
    expect(news.items[1].body).toBe("Among them GLM 5, Qwen 4, and Kimi K3.");
    const nothing = en(PLAN_ENDED_NEWS);
    expect(nothing.items).toEqual([]);
    expect(nothing.intro).toContain("Nothing big has changed");
  });

  it("a fix is news only to people whose plan ended before it", () => {
    const [newest] = NOTICEABLE_FIXES;
    expect(fixedSince(new Date("2026-01-01T00:00:00Z"))).toHaveLength(
      NOTICEABLE_FIXES.length,
    );
    expect(fixedSince(new Date(`${newest.date}T09:00:00Z`))).toEqual([]);
  });

  it("refill date is the 1st of next month in the reader's language", () => {
    expect(formatFreeCreditResetDate(NOW, "en-US")).toBe("December 1");
    expect(formatFreeCreditResetDate(NOW, "de-DE")).toBe("1. Dezember");
    expect(formatFreeCreditResetDate(NOW, "fr-FR")).toBe("1er décembre");
    expect(formatFreeCreditResetDate(NOW, "it-IT")).toBe("1° dicembre");
    expect(formatFreeCreditResetDate(NOW, "pt-BR")).toBe("1º de dezembro");
    expect(
      formatFreeCreditResetDate(new Date("2026-12-31T23:00:00Z"), "en-GLOBAL"),
    ).toBe("January 1");
  });

  it("new models since a date are unique, text-only, filtered by availability", () => {
    const all = newChatModelsSince(new Date("2026-07-01T00:00:00Z"), null);
    expect(new Set(all.map((m) => m.name)).size).toBe(all.length);
    expect(newChatModelsSince(new Date("2100-01-01T00:00:00Z"), null)).toEqual(
      [],
    );
    expect(
      newChatModelsSince(new Date("2026-07-01T00:00:00Z"), new Set()),
    ).toEqual([]);
  });

  it("names only recognizable new models, one per family, at most three", () => {
    const model = (name: string): { name: string; content: "open" } => ({
      name,
      content: "open",
    });
    const picked = featuredNewModels([
      model("DeepSeek V4 Pro Qwen3.5 9B Heretic"),
      model("Abliterated Model"),
      model("Qwen4 Abliterated (RouterHub)"),
      model("GLM 5.3 Uncensored TEE"),
      model("GLM 5.3 Abliterated"),
      model("GLM 5.2"),
      model("Gemini 4 Neon"),
      model("Gemma 4 26B Uncensored TEE"),
      model("Kimi K3"),
      model("Llama 5"),
    ]).map((m) => m.name);
    expect(picked).toEqual(["GLM 5.3 Abliterated", "Gemini 4 Neon", "Kimi K3"]);
  });
});

describe("mails to people who never chatted", () => {
  const first = (locale: CountryLanguage): LifecycleCopy =>
    getLifecycleCopy(
      LifecycleTemplate.SIGNUP_FIRST,
      locale,
      counts,
      contexts.neverChatted,
    );
  const second = (locale: CountryLanguage): LifecycleCopy =>
    getLifecycleCopy(
      LifecycleTemplate.SIGNUP_SECOND,
      locale,
      counts,
      contexts.neverChatted,
    );

  it.each(LOCALES)("%s: each question opens a chat with that question", (locale) => {
    const copy = first(locale);
    expect(copy.items).toHaveLength(3);
    for (const item of copy.items) {
      expect(item.link?.path).toBe("/threads");
      expect(item.link?.query?.q?.length ?? 0).toBeGreaterThan(20);
      expect(item.body).toContain(item.link?.query?.q ?? "\0");
    }
    expect(copy.cta.query?.q).toBe(copy.items[0].link?.query?.q);
  });

  it.each(LOCALES)("%s: the second mail has its message ready, no skills", (locale) => {
    const copy = second(locale);
    expect(copy.cta.path).toBe("/threads");
    expect(copy.cta.query?.q?.length ?? 0).toBeGreaterThan(20);
    for (const mail of [first(locale), copy]) {
      expect(JSON.stringify(mail)).not.toMatch(/skill/i);
    }
  });
});

// The audience is not developers: words a reader would have to look up, and
// "Tarif"/"Plan" where "Abo" is meant, never appear in German mails.
const GERMAN_JARGON =
  /\b(fix(es|en)?|feature|bug|update|plan|tarif\w*|hey|prompt\w*|skill\w*|roast|claimen|killt|workflow|onboarding|dashboard|trial)\b/i;

it("German mails avoid jargon and say Abo", () => {
  for (const template of TEMPLATES) {
    for (const ctx of Object.values(contexts)) {
      const copy = getLifecycleCopy(template, "de-DE", counts, ctx);
      expect(allText(copy)).not.toMatch(GERMAN_JARGON);
    }
  }
});

// Max, 2026-12-30: our mails never say "filter", in any language. The word is
// uncensored, and an empty balance needs no comparison.
const FILTER_WORD = /filt|saring|[mp]enyaring|फ\u093c?िल्टर/i;

it("no lifecycle or newsletter text says filter, in all ten languages", () => {
  const root = join(import.meta.dirname, "../..");
  const files = ["leads/lifecycle", "newsletter"].flatMap((area) =>
    readdirSync(join(root, area), { recursive: true, encoding: "utf8" })
      .filter((file) => /(^|\/)i18n\/[a-z]{2}\/index\.ts$/.test(file))
      .map((file) => join(area, file)),
  );
  const lifecycle = files.filter((file) =>
    file.startsWith("leads/lifecycle/i18n/"),
  );
  expect(lifecycle).toHaveLength(LOCALES.length);
  const found = files.flatMap((file) =>
    readFileSync(join(root, file), "utf8")
      .normalize("NFC")
      .split("\n")
      .filter((line) => FILTER_WORD.test(line))
      .map((line) => `${file}: ${line.trim()}`),
  );
  expect(found).toEqual([]);
});
