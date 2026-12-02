import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { configScopedTranslation } from "@/env/i18n";

import { scopedTranslation as createT } from "../create/i18n";
import { scopedTranslation as docsApiT } from "../docs/api/i18n";
import { scopedTranslation as helpT } from "../help/i18n";
import { scopedTranslation as changelogT } from "../models/changelog/i18n";
import { scopedTranslation as modelsT } from "../models/i18n";
import { scopedTranslation as skillsT } from "../skills/i18n";
import { scopedTranslation as subscriptionT } from "../subscription/i18n";
import { scopedTranslation as abliteratedT } from "./abliterated-ai-chat/i18n";
import { scopedTranslation as aboutUsT } from "./about-us/i18n";
import { scopedTranslation as multiModelT } from "./blog/_multi-model/i18n";
import { POST_SLUGS, type Subject } from "./blog/_multi-model/platforms";
import { scopedTranslation as abliteratedVsT } from "./blog/abliterated-vs-uncensored-models/i18n";
import { scopedTranslation as noSignUpT } from "./blog/ai-chat-no-sign-up/i18n";
import { scopedTranslation as videoGenT } from "./blog/ai-video-generators-compared/i18n";
import { scopedTranslation as azureT } from "./blog/azure-openai-alternatives/i18n";
import { scopedTranslation as bedrockT } from "./blog/bedrock-alternatives/i18n";
import { scopedTranslation as bestLlmT } from "./blog/best-uncensored-llm/i18n";
import { scopedTranslation as characterAiT } from "./blog/character-ai-alternatives/i18n";
import { scopedTranslation as chatgptT } from "./blog/chatgpt-alternative-without-filters/i18n";
import { scopedTranslation as jailbreakT } from "./blog/chatgpt-jailbreak-alternative/i18n";
import { scopedTranslation as chubT } from "./blog/chub-ai-alternatives/i18n";
import { scopedTranslation as freedomGptT } from "./blog/freedomgpt-alternatives/i18n";
import { scopedTranslation as gabAiT } from "./blog/gab-ai-alternatives/i18n";
import { scopedTranslation as grokT } from "./blog/grok-alternative/i18n";
import { scopedTranslation as blogIndexT } from "./blog/i18n";
import { scopedTranslation as janitorAiT } from "./blog/janitor-ai-alternatives/i18n";
import { scopedTranslation as modelRefreshT } from "./blog/model-refresh-uncensored-providers/i18n";
import { scopedTranslation as nanoGptT } from "./blog/nanogpt-alternatives/i18n";
import { scopedTranslation as openaiApiT } from "./blog/openai-anthropic-compatible-api/i18n";
import { scopedTranslation as openRouterT } from "./blog/openrouter-alternatives/i18n";
import { scopedTranslation as sillyTavernT } from "./blog/sillytavern-alternatives/i18n";
import { scopedTranslation as paymentCensorshipT } from "./blog/payment-censorship/i18n";
import { scopedTranslation as uncensoredAiAltT } from "./blog/uncensored-ai-alternatives/i18n";
import { scopedTranslation as imageGenT } from "./blog/uncensored-ai-image-generator/i18n";
import { scopedTranslation as llmApiT } from "./blog/uncensored-llm-api/i18n";
import { scopedTranslation as modelsGuideT } from "./blog/uncensored-models-what-each-is-good-at/i18n";
import { scopedTranslation as veniceT } from "./blog/venice-ai-alternatives/i18n";
import { scopedTranslation as businessT } from "./business/i18n";
import { scopedTranslation as careersT } from "./careers/i18n";
import { VERSUS_KEYS } from "./compare/_shared/platforms";
import { scopedTranslation as compareT } from "./compare/i18n";
import { scopedTranslation as dpaT } from "./dpa/i18n";
import { scopedTranslation as earnT } from "./earn/i18n";
import { scopedTranslation as frameworkT } from "./framework/i18n";
import { scopedTranslation as partnersT } from "./partners/i18n";
import { scopedTranslation as refusalT } from "./refusal-index/i18n";
import { scopedTranslation as selfHostT } from "./self-host/i18n";
import { scopedTranslation as uncensoredAiT } from "./uncensored-ai/i18n";
import { scopedTranslation as faqT } from "./uncensored-ai-faq/i18n";

/** Google and Bing truncate titles past ~60 and snippets past ~160 chars. */
const TITLE_MAX = 60;
const DESC_MIN = 120;
const DESC_MAX = 160;
const FORBIDDEN_PATTERN = /\{\{|—|\bunfiltered\b/i;

const LOCALES: readonly CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "fr-FR",
  "it-IT",
  "es-ES",
  "sk-SK",
  "hi-IN",
];

/** Stand-in for live counts (model totals etc.): three digits, the widest real value. */
const COUNT = 999;

interface PageMetaSample {
  title: string;
  description: string;
}

function pageMetaSamples(
  locale: CountryLanguage,
): Record<string, PageMetaSample> {
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  const stats = {
    appName,
    count: 99,
    modelCount: COUNT,
    uncensoredCount: 99,
    mediaModelCount: 99,
    directPct: "10%",
    skillBonusPct: "5%",
    uplinePct: "10%",
    maxTotalPct: "20%",
    freeCredits: 20,
    subPrice: "$8",
    subCredits: "2,000",
    maxCredits: "36,000",
  };
  const out: Record<string, PageMetaSample> = {
    aboutUs: {
      title: aboutUsT.scopedT(locale).t("meta.title", stats),
      description: aboutUsT.scopedT(locale).t("meta.description", stats),
    },
    blogIndex: {
      title: blogIndexT.scopedT(locale).t("page.meta.title", stats),
      description: blogIndexT.scopedT(locale).t("page.meta.description", stats),
    },
    careers: {
      title: careersT.scopedT(locale).t("meta.title", stats),
      description: careersT.scopedT(locale).t("meta.description"),
    },
    compareHub: {
      title: compareT.scopedT(locale).t("hub.meta.title", stats),
      description: compareT.scopedT(locale).t("hub.meta.description", stats),
    },
    createHub: {
      title: createT.scopedT(locale).t("hub.metaTitle"),
      description: createT.scopedT(locale).t("hub.metaDescription"),
    },
    createTranscribe: {
      title: createT.scopedT(locale).t("kinds.transcribe.metaTitle", stats),
      description: createT.scopedT(locale).t("kinds.transcribe.metaDescription"),
    },
    modelsIndex: {
      title: modelsT
        .scopedT(locale)
        .t("meta.index.title", { appName, count: COUNT }),
      description: modelsT.scopedT(locale).t("meta.index.description", stats),
    },
    abliteratedAiChat: {
      title: abliteratedT.scopedT(locale).t("metaTitle", stats),
      description: abliteratedT.scopedT(locale).t("description"),
    },
    uncensoredAi: {
      title: uncensoredAiT.scopedT(locale).t("metaTitle", stats),
      description: uncensoredAiT.scopedT(locale).t("description"),
    },
    createImage: {
      title: createT.scopedT(locale).t("kinds.image.metaTitle", stats),
      description: createT.scopedT(locale).t("kinds.image.metaDescription"),
    },
    createVideo: {
      title: createT.scopedT(locale).t("kinds.video.metaTitle", stats),
      description: createT.scopedT(locale).t("kinds.video.metaDescription"),
    },
    aiChatNoSignUp: {
      title: noSignUpT.scopedT(locale).t("meta.title", stats),
      description: noSignUpT.scopedT(locale).t("meta.description", stats),
    },
    uncensoredImageGen: {
      title: imageGenT.scopedT(locale).t("meta.title", stats),
      description: imageGenT.scopedT(locale).t("meta.description", stats),
    },
    aiVideoGen: {
      title: videoGenT.scopedT(locale).t("meta.title", stats),
      description: videoGenT.scopedT(locale).t("meta.description", stats),
    },
    docsApi: {
      title: docsApiT.scopedT(locale).t("meta.title", stats),
      description: docsApiT.scopedT(locale).t("meta.description", stats),
    },
    help: {
      title: helpT.scopedT(locale).t("meta.contact.title", stats),
      description: helpT.scopedT(locale).t("meta.contact.description", stats),
    },
    changelog: {
      title: changelogT.scopedT(locale).t("meta.title", stats),
      description: changelogT.scopedT(locale).t("meta.description", stats),
    },
    skills: {
      title: skillsT.scopedT(locale).t("meta.title", stats),
      description: skillsT.scopedT(locale).t("meta.description", stats),
    },
    pricing: {
      title: subscriptionT.scopedT(locale).t("meta.overview.title", stats),
      description: subscriptionT
        .scopedT(locale)
        .t("meta.overview.description", stats),
    },
    business: {
      title: businessT.scopedT(locale).t("meta.title", stats),
      description: businessT.scopedT(locale).t("meta.description", stats),
    },
    dpa: {
      title: dpaT.scopedT(locale).t("meta.title", stats),
      description: dpaT.scopedT(locale).t("meta.description", stats),
    },
    earn: {
      title: earnT.scopedT(locale).t("meta.title", stats),
      description: earnT.scopedT(locale).t("meta.description", stats),
    },
    framework: {
      title: frameworkT.scopedT(locale).t("meta.title", stats),
      description: frameworkT.scopedT(locale).t("meta.description", stats),
    },
    partners: {
      title: partnersT.scopedT(locale).t("meta.title", stats),
      description: partnersT.scopedT(locale).t("meta.description", stats),
    },
    selfHost: {
      title: selfHostT.scopedT(locale).t("meta.title", stats),
      description: selfHostT.scopedT(locale).t("meta.description", stats),
    },
    refusalIndex: {
      title: refusalT.scopedT(locale).t("meta.title", stats),
      description: refusalT.scopedT(locale).t("meta.description", stats),
    },
    uncensoredFaq: {
      title: faqT.scopedT(locale).t("meta.title", stats),
      description: faqT.scopedT(locale).t("meta.description", stats),
    },
    azure: {
      title: azureT.scopedT(locale).t("meta.title", stats),
      description: azureT.scopedT(locale).t("meta.description", stats),
    },
    bedrock: {
      title: bedrockT.scopedT(locale).t("meta.title", stats),
      description: bedrockT.scopedT(locale).t("meta.description", stats),
    },
    bestLlm: {
      title: bestLlmT.scopedT(locale).t("meta.title", stats),
      description: bestLlmT.scopedT(locale).t("meta.description", stats),
    },
    chatgpt: {
      title: chatgptT.scopedT(locale).t("meta.title", stats),
      description: chatgptT.scopedT(locale).t("meta.description", stats),
    },
    chub: {
      title: chubT.scopedT(locale).t("meta.title", stats),
      description: chubT.scopedT(locale).t("meta.description", stats),
    },
    paymentCensorship: {
      title: paymentCensorshipT.scopedT(locale).t("meta.title", stats),
      description: paymentCensorshipT.scopedT(locale).t("meta.description", stats),
    },
    modelRefresh: {
      title: modelRefreshT.scopedT(locale).t("meta.title", stats),
      description: modelRefreshT.scopedT(locale).t("meta.description", stats),
    },
    nanoGpt: {
      title: nanoGptT.scopedT(locale).t("meta.title", stats),
      description: nanoGptT.scopedT(locale).t("meta.description", stats),
    },
    openaiApi: {
      title: openaiApiT.scopedT(locale).t("meta.title", stats),
      description: openaiApiT.scopedT(locale).t("meta.description", stats),
    },
    openRouter: {
      title: openRouterT.scopedT(locale).t("meta.title", stats),
      description: openRouterT.scopedT(locale).t("meta.description", stats),
    },
    sillyTavern: {
      title: sillyTavernT.scopedT(locale).t("meta.title", stats),
      description: sillyTavernT.scopedT(locale).t("meta.description", stats),
    },
    llmApi: {
      title: llmApiT.scopedT(locale).t("meta.title", stats),
      description: llmApiT.scopedT(locale).t("meta.description", stats),
    },
    modelsGuide: {
      title: modelsGuideT.scopedT(locale).t("meta.title", stats),
      description: modelsGuideT.scopedT(locale).t("meta.description", stats),
    },
    venice: {
      title: veniceT.scopedT(locale).t("meta.title", stats),
      description: veniceT.scopedT(locale).t("meta.description", stats),
    },
    abliteratedVs: {
      title: abliteratedVsT.scopedT(locale).t("meta.title", stats),
      description: abliteratedVsT.scopedT(locale).t("meta.description", stats),
    },
    characterAi: {
      title: characterAiT.scopedT(locale).t("meta.title", stats),
      description: characterAiT.scopedT(locale).t("meta.description", stats),
    },
    jailbreak: {
      title: jailbreakT.scopedT(locale).t("meta.title", stats),
      description: jailbreakT.scopedT(locale).t("meta.description", stats),
    },
    freedomGpt: {
      title: freedomGptT.scopedT(locale).t("meta.title", stats),
      description: freedomGptT.scopedT(locale).t("meta.description", stats),
    },
    gabAi: {
      title: gabAiT.scopedT(locale).t("meta.title", stats),
      description: gabAiT.scopedT(locale).t("meta.description", stats),
    },
    grok: {
      title: grokT.scopedT(locale).t("meta.title", stats),
      description: grokT.scopedT(locale).t("meta.description", stats),
    },
    janitorAi: {
      title: janitorAiT.scopedT(locale).t("title"),
      description: janitorAiT.scopedT(locale).t("description"),
    },
    uncensoredAiAlternatives: {
      title: uncensoredAiAltT.scopedT(locale).t("meta.title", stats),
      description: uncensoredAiAltT
        .scopedT(locale)
        .t("meta.description", stats),
    },
  };
  const subjects: Subject[] = Object.keys(POST_SLUGS).filter(
    (key): key is Subject => key in POST_SLUGS,
  );
  for (const subject of subjects) {
    out[`multiModel.${subject}`] = {
      title: multiModelT.scopedT(locale).t(`posts.${subject}.metaTitle`),
      description: multiModelT
        .scopedT(locale)
        .t(`posts.${subject}.description`, stats),
    };
  }
  for (const versus of VERSUS_KEYS) {
    out[`versus.${versus}`] = {
      title: compareT
        .scopedT(locale)
        .t(`versus.${versus}.meta.title`, stats),
      description: compareT
        .scopedT(locale)
        .t(`versus.${versus}.meta.description`, stats),
    };
  }
  return out;
}

describe("SEO meta titles and descriptions", () => {
  test.each(LOCALES)(
    "render unique titles <= 60 and descriptions 120-160 in %s",
    (locale) => {
      const overTitles: string[] = [];
      const shortDescs: string[] = [];
      const overDescs: string[] = [];
      const seenTitles = new Map<string, string>();
      const seenDescs = new Map<string, string>();
      const dupTitles: string[] = [];
      const dupDescs: string[] = [];
      for (const [page, { title, description }] of Object.entries(
        pageMetaSamples(locale),
      )) {
        expect(title, `${locale} ${page} title`).not.toMatch(FORBIDDEN_PATTERN);
        expect(description, `${locale} ${page} desc`).not.toMatch(
          FORBIDDEN_PATTERN,
        );
        const titleLen = [...title].length;
        if (titleLen > TITLE_MAX) {
          overTitles.push(`${page} (${titleLen}): ${title}`);
        }
        const descLen = [...description].length;
        if (descLen < DESC_MIN) {
          shortDescs.push(`${page} (${descLen}): ${description}`);
        }
        if (descLen > DESC_MAX) {
          overDescs.push(`${page} (${descLen}): ${description}`);
        }
        const prevTitle = seenTitles.get(title);
        if (prevTitle !== undefined) {
          dupTitles.push(`${prevTitle} == ${page}: ${title}`);
        } else {
          seenTitles.set(title, page);
        }
        const prevDesc = seenDescs.get(description);
        if (prevDesc !== undefined) {
          dupDescs.push(`${prevDesc} == ${page}: ${description}`);
        } else {
          seenDescs.set(description, page);
        }
      }
      expect(overTitles).toEqual([]);
      expect(shortDescs).toEqual([]);
      expect(overDescs).toEqual([]);
      expect(dupTitles).toEqual([]);
      expect(dupDescs).toEqual([]);
    },
  );
});

const VERBATIM_UNCENSORED_LM: Partial<Record<CountryLanguage, string>> = {
  "en-US": "trained on books and documents banned from the mainstream internet",
  "de-DE":
    "trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind",
  "pl-PL":
    "trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie",
  "es-ES":
    "entrenado con libros y documentos prohibidos en el internet convencional",
  "fr-FR":
    "entraîné sur des livres et des documents bannis de l'internet grand public",
  "it-IT": "addestrato su libri e documenti banditi dall'internet mainstream",
  "sk-SK":
    "trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete",
  "hi-IN":
    "मुख्यधारा के इंटरनेट से प्रतिबंधित किताबों और दस्तावेज़ों पर ट्रेन किया गया है",
};

const ANSWER_PAGE_FILES = [
  "src/_pages/story/abliterated-ai-chat/page.tsx",
  "src/_pages/story/blog/uncensored-llm-api/page.tsx",
  "src/_pages/story/blog/ai-chat-no-sign-up/page.tsx",
  "src/_pages/story/blog/uncensored-ai-image-generator/page.tsx",
  "src/_pages/story/blog/ai-video-generators-compared/page.tsx",
  "src/_pages/story/blog/uncensored-ai-alternatives/page.tsx",
  "src/_pages/create/_shared/create-answer.tsx",
] as const;

describe("Answer-first pages copy and link hygiene", () => {
  test.each(LOCALES)(
    "carry verbatim UncensoredLM framing with zero em dashes or unfiltered wording in %s",
    (locale) => {
      const appName = configScopedTranslation.scopedT(locale).t("appName");
      const params = {
        appName,
        count: 10,
        modelCount: 40,
        labCount: 12,
        uncensored: 10,
        uncensoredCount: 4,
        openCount: 20,
        mainstreamCount: 5,
        imageModels: 29,
        videoModels: 41,
        uncensoredImageCount: 4,
        uncensoredChatCount: 10,
        guestCredits: "20",
        freeCredits: "40",
        maxCredits: "90",
        subPrice: "$8",
        uncensoredPrice: "$0.01",
        cheapestPrice: "$0.05",
        cheapestName: "Model",
        cheapestClipPrice: "$0.25",
      };
      const leads = {
        abliterated: abliteratedT.scopedT(locale).t("intro", params),
        api: llmApiT.scopedT(locale).t("intro.lead", params),
        noSignUp: noSignUpT.scopedT(locale).t("intro.lead", params),
        image: imageGenT.scopedT(locale).t("intro.lead", params),
        video: videoGenT.scopedT(locale).t("intro.lead", params),
        createImage: createT.scopedT(locale).t("answer.image.lead", params),
        createVideo: createT.scopedT(locale).t("answer.video.lead", params),
        uncensoredAiAlternatives: uncensoredAiAltT
          .scopedT(locale)
          .t("us.models", {
            ...params,
            mainstream: 20,
            open: 15,
            ownModel: "UncensoredLM",
          }),
      };
      const expectedLine = VERBATIM_UNCENSORED_LM[locale] ?? "";
      for (const [page, text] of Object.entries(leads)) {
        expect(text, `${locale} ${page} lead`).not.toMatch(FORBIDDEN_PATTERN);
        expect(text, `${locale} ${page} UncensoredLM line`).toContain(
          expectedLine,
        );
      }
    },
  );

  test("answer pages never link to /tools/*", () => {
    for (const relPath of ANSWER_PAGE_FILES) {
      const source = readFileSync(resolve(process.cwd(), relPath), "utf8");
      expect(source, relPath).not.toMatch(/\/tools\//);
    }
  });
});
