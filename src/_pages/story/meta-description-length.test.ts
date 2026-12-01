import { describe, expect, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { configScopedTranslation } from "@/env/i18n";

import { scopedTranslation as docsApiT } from "../docs/api/i18n";
import { scopedTranslation as helpT } from "../help/i18n";
import { scopedTranslation as changelogT } from "../models/changelog/i18n";
import { scopedTranslation as skillsT } from "../skills/i18n";
import { scopedTranslation as subscriptionT } from "../subscription/i18n";
import { scopedTranslation as multiModelT } from "./blog/_multi-model/i18n";
import { POST_SLUGS, type Subject } from "./blog/_multi-model/platforms";
import { scopedTranslation as azureT } from "./blog/azure-openai-alternatives/i18n";
import { scopedTranslation as bedrockT } from "./blog/bedrock-alternatives/i18n";
import { scopedTranslation as bestLlmT } from "./blog/best-uncensored-llm/i18n";
import { scopedTranslation as chatgptT } from "./blog/chatgpt-alternative-without-filters/i18n";
import { scopedTranslation as chubT } from "./blog/chub-ai-alternatives/i18n";
import { scopedTranslation as modelRefreshT } from "./blog/model-refresh-uncensored-providers/i18n";
import { scopedTranslation as nanoGptT } from "./blog/nanogpt-alternatives/i18n";
import { scopedTranslation as openaiApiT } from "./blog/openai-anthropic-compatible-api/i18n";
import { scopedTranslation as openRouterT } from "./blog/openrouter-alternatives/i18n";
import { scopedTranslation as sillyTavernT } from "./blog/sillytavern-alternatives/i18n";
import { scopedTranslation as llmApiT } from "./blog/uncensored-llm-api/i18n";
import { scopedTranslation as modelsGuideT } from "./blog/uncensored-models-what-each-is-good-at/i18n";
import { scopedTranslation as veniceT } from "./blog/venice-ai-alternatives/i18n";
import { scopedTranslation as businessT } from "./business/i18n";
import { VERSUS_KEYS } from "./compare/_shared/platforms";
import { scopedTranslation as compareT } from "./compare/i18n";
import { scopedTranslation as dpaT } from "./dpa/i18n";
import { scopedTranslation as earnT } from "./earn/i18n";
import { scopedTranslation as frameworkT } from "./framework/i18n";
import { scopedTranslation as partnersT } from "./partners/i18n";
import { scopedTranslation as refusalT } from "./refusal-index/i18n";
import { scopedTranslation as selfHostT } from "./self-host/i18n";
import { scopedTranslation as faqT } from "./uncensored-ai-faq/i18n";

/** Google and Bing truncate titles past ~60 and snippets past ~160 chars. */
const TITLE_MAX = 60;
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
    modelCount: COUNT,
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
  };
  const subjects: Subject[] = Object.keys(POST_SLUGS).filter(
    (key): key is Subject => key in POST_SLUGS,
  );
  for (const subject of subjects) {
    out[`multiModel.${subject}`] = {
      title: multiModelT.scopedT(locale).t(`posts.${subject}.title`, stats),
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
    "render unique titles <= 60 and descriptions <= 160 in %s",
    (locale) => {
      const overTitles: string[] = [];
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
      expect(overDescs).toEqual([]);
      expect(dupTitles).toEqual([]);
      expect(dupDescs).toEqual([]);
    },
  );
});
