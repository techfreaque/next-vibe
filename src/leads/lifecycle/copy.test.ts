/**
 * Lifecycle copy - every user-journey email renders fully in every locale:
 * no unresolved {{params}}, no em/en dashes, no /tools links, honest dynamic
 * facts (refill date, models added since the last chat).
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
  newChatModelsSince,
  featuredNewModels,
} from "./emails";
import { LifecycleTemplate } from "./enum";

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
const USER_TEMPLATES = [
  LifecycleTemplate.SIGNUP_DAY_1,
  LifecycleTemplate.SIGNUP_DAY_3,
  LifecycleTemplate.SIGNUP_DAY_7,
  LifecycleTemplate.FIRST_CHAT_PROMPTS,
  LifecycleTemplate.FIRST_CHAT_SKILLS,
  LifecycleTemplate.OUT_OF_CREDITS,
  LifecycleTemplate.WHATS_NEW,
  LifecycleTemplate.WIN_BACK,
  LifecycleTemplate.PAYMENT_FAILED,
  LifecycleTemplate.CUSTOMER_LIKES,
  LifecycleTemplate.CUSTOMER_BUILD_NEXT,
  LifecycleTemplate.LAPSED_WINBACK,
  LifecycleTemplate.INVITE_SIGNUP,
  LifecycleTemplate.INVITE_REMINDER,
] as const;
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
    copy.secondaryCta?.text ?? "",
    copy.secondaryCta?.path ?? "",
    copy.ps ?? "",
  ].join("\n");
}

describe("lifecycle user-journey copy", () => {
  const contexts = {
    fresh: {
      newModels: [],
      resetDate: "1 December",
      marketingOk: false,
      graceDate: "2 December",
      hasUsedChat: false,
      outOfCredits: false,
    },
    drained: {
      newModels: [],
      resetDate: "1 December",
      marketingOk: true,
      graceDate: "2 December",
      hasUsedChat: true,
      outOfCredits: true,
    },
    none: {
      newModels: [],
      resetDate: "1 December",
      marketingOk: false,
      graceDate: "2 December",
      hasUsedChat: true,
      outOfCredits: false,
    },
    newsletter: {
      newModels: [],
      resetDate: "1 December",
      marketingOk: true,
      graceDate: "2 December",
      hasUsedChat: true,
      outOfCredits: false,
    },
    one: {
      newModels: [{ name: "GLM 5", content: "uncensored" as const }],
      resetDate: "1 December",
      marketingOk: false,
      graceDate: "2 December",
      hasUsedChat: true,
      outOfCredits: false,
    },
    many: {
      newModels: ["GLM 5", "Qwen 4", "Kimi K3", "Llama 5", "Mistral 4"].map(
        (name) => ({
          name,
          content: "mainstream" as const,
        }),
      ),
      resetDate: "1 December",
      marketingOk: true,
      graceDate: "2 December",
      hasUsedChat: true,
      outOfCredits: false,
    },
  };

  for (const locale of LOCALES) {
    for (const template of USER_TEMPLATES) {
      for (const [label, ctx] of Object.entries(contexts)) {
        it(`${locale} ${template} (${label})`, () => {
          const copy = getLifecycleCopy(template, locale, counts, ctx);
          const text = allText(copy);
          expect(text).not.toContain("{{");
          expect(text).not.toMatch(/[–—]/);
          expect(text).not.toContain("/tools");
          expect(copy.subject.length).toBeGreaterThan(5);
          expect(copy.cta.text.length).toBeGreaterThan(2);
        });
      }
    }
  }

  it("what's new lists the newest models and counts the rest", () => {
    const copy = getLifecycleCopy(
      LifecycleTemplate.WHATS_NEW,
      "en-US",
      counts,
      contexts.many,
    );
    expect(copy.subject).toBe("5 new models dropped while you were away");
    expect(copy.items.map((i) => i.title)).toEqual([
      "GLM 5",
      "Qwen 4",
      "Kimi K3",
    ]);
    expect(copy.body).toContain("2 more");
  });

  it("plural forms: Polish few/many, English one/other", () => {
    const four = getLifecycleCopy(
      LifecycleTemplate.WHATS_NEW,
      "pl-PL",
      counts,
      {
        ...contexts.many,
        newModels: contexts.many.newModels.slice(0, 4),
      },
    );
    expect(four.subject).toBe("4 nowe modele, kiedy Cię nie było");
    const five = getLifecycleCopy(
      LifecycleTemplate.WHATS_NEW,
      "pl-PL",
      counts,
      contexts.many,
    );
    expect(five.subject).toBe("5 nowych modeli, kiedy Cię nie było");
  });

  it("out of credits is informational: credits page, plans link only with consent", () => {
    const off = getLifecycleCopy(
      LifecycleTemplate.OUT_OF_CREDITS,
      "en-US",
      counts,
      contexts.none,
    );
    expect(off.cta.path).toBe("/subscription/overview");
    expect(off.secondaryCta).toBeNull();
    expect(allText(off)).not.toMatch(/newsletter|\$\d/i);
    const on = getLifecycleCopy(
      LifecycleTemplate.OUT_OF_CREDITS,
      "en-US",
      counts,
      contexts.newsletter,
    );
    expect(on.secondaryCta?.path).toBe("/subscription/buy");
  });

  it("customer feedback asks reply to support and promise the ticket impact rewards", () => {
    for (const [template, reward] of [
      [LifecycleTemplate.CUSTOMER_LIKES, ticketImpactCredits[TicketImpact.BUG]],
      [
        LifecycleTemplate.CUSTOMER_BUILD_NEXT,
        ticketImpactCredits[TicketImpact.FEATURE],
      ],
      [LifecycleTemplate.LAPSED_WINBACK, ticketImpactCredits[TicketImpact.BUG]],
    ] as const) {
      const copy = getLifecycleCopy(template, "en-US", counts, contexts.many);
      expect(copy.cta.path.startsWith("mailto:")).toBe(true);
      expect(allText(copy)).toContain(`${reward} credits`);
      expect(allText(copy)).not.toMatch(/\/subscription\/buy|plan from|\$\d/i);
    }
  });

  it("refill date is the 1st of next month in the reader's language", () => {
    expect(formatFreeCreditResetDate(NOW, "en-US")).toBe("December 1");
    expect(formatFreeCreditResetDate(NOW, "de-DE")).toBe("1. Dezember");
    expect(formatFreeCreditResetDate(NOW, "fr-FR")).toBe("1er décembre");
    expect(formatFreeCreditResetDate(NOW, "it-IT")).toBe("1° dicembre");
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

describe("first-chat mails never pitch skills", () => {
  const never = {
    newModels: [],
    resetDate: "1 December",
    marketingOk: false,
    graceDate: "2 December",
    hasUsedChat: false,
    outOfCredits: false,
  };
  for (const locale of LOCALES) {
    it(`${locale}: step 2 opens a chat with the message prefilled`, () => {
      for (const template of [
        LifecycleTemplate.FIRST_CHAT_PROMPTS,
        LifecycleTemplate.FIRST_CHAT_SKILLS,
        LifecycleTemplate.SIGNUP_DAY_3,
      ]) {
        const copy = getLifecycleCopy(template, locale, counts, never);
        expect(copy.cta.path).toBe("/threads");
        expect(JSON.stringify(copy)).not.toMatch(/skill/i);
      }
      const spicy = getLifecycleCopy(
        LifecycleTemplate.FIRST_CHAT_SKILLS,
        locale,
        counts,
        never,
      );
      expect(spicy.cta.query?.q?.length ?? 0).toBeGreaterThan(20);
      expect(spicy.cta.query?.q).not.toMatch(/[–—]/);
    });
  }
});

describe("first-chat questions are clickable and plain German", () => {
  const never = {
    newModels: [],
    resetDate: "1 Dezember",
    marketingOk: false,
    graceDate: "2 Dezember",
    hasUsedChat: false,
    outOfCredits: false,
  };
  it("each question opens a chat with that exact question prefilled", () => {
    for (const locale of LOCALES) {
      const copy = getLifecycleCopy(
        LifecycleTemplate.FIRST_CHAT_PROMPTS,
        locale,
        counts,
        never,
      );
      expect(copy.items).toHaveLength(3);
      for (const item of copy.items) {
        expect(item.link?.path).toBe("/threads");
        expect(item.link?.query?.q?.length ?? 0).toBeGreaterThan(20);
        expect(item.body).toContain(item.link?.query?.q ?? "\0");
      }
      expect(copy.cta.query?.q).toBe(copy.items[0].link?.query?.q);
    }
  });
  it("de lifecycle mails use no anglicisms a reader would have to look up", () => {
    for (const template of USER_TEMPLATES) {
      const text = allText(
        getLifecycleCopy(template, "de-DE", counts, never),
      );
      expect(text).not.toMatch(/roast|prompt|skill|claimen|killt/i);
    }
  });
  // Language strategy (Sabine, 2026-12-24): the audience is not developers.
  // Words a non-technical reader would have to look up, and "Tarif"/"Plan"
  // where "Abo" is meant, never appear in German lifecycle mail copy.
  const GERMAN_JARGON =
    /\b(fix(es|en)?|feature|bug|update|plan|tarif\w*|hey|prompt\w*|skill\w*|roast|claimen|killt|workflow|onboarding|dashboard|trial)\b/i;
  it("de lifecycle mails avoid developer jargon and say Abo, not Tarif or Plan", () => {
    for (const template of USER_TEMPLATES) {
      for (const marketingOk of [true, false]) {
        const text = allText(
          getLifecycleCopy(template, "de-DE", counts, {
            ...never,
            marketingOk,
            graceDate: "30. Dezember 2026",
          }),
        );
        expect(text).not.toMatch(GERMAN_JARGON);
      }
    }
  });
});

describe("lapsed win-back personalization from usage metadata", () => {
  const ctx = {
    newModels: [{ name: "GLM 5", content: "uncensored" as const }],
    resetDate: "1 December",
    marketingOk: true,
    graceDate: "2 December",
    hasUsedChat: true,
    outOfCredits: false,
  };
  it("names the most used model when known", () => {
    for (const locale of LOCALES) {
      const copy = getLifecycleCopy(
        LifecycleTemplate.LAPSED_WINBACK,
        locale,
        counts,
        { ...ctx, mostUsedModel: "Kimi K3" },
      );
      expect(copy.body).toContain("Kimi K3");
      expect(copy.body).toContain("GLM 5");
      expect(copy.body).not.toContain("{{");
    }
  });
  it("falls back to the generic mail without usage data", () => {
    for (const mostUsedModel of [undefined, null]) {
      const copy = getLifecycleCopy(
        LifecycleTemplate.LAPSED_WINBACK,
        "en-US",
        counts,
        { ...ctx, mostUsedModel },
      );
      expect(copy.body).toContain("GLM 5");
      expect(copy.body).not.toContain("most");
    }
    const quiet = getLifecycleCopy(
      LifecycleTemplate.LAPSED_WINBACK,
      "en-US",
      counts,
      { ...ctx, newModels: [], mostUsedModel: null },
    );
    expect(quiet.body).toBe("");
  });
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
