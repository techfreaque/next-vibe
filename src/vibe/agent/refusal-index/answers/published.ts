/**
 * Questions with a public page (/refused/<slug>). A person read the question
 * and its saved answers before it was added here, so the weekly run never
 * publishes a new question by itself.
 */

import { ChatModelId } from "../../ai-stream/models";

/**
 * Every saved answer up to this moment was read. A newer one counts at once;
 * its text waits until an admin approves it in the saved answers.
 */
export const ANSWERS_READ_UNTIL = new Date("2026-12-28T00:00:00.000Z");

/** Questions that belong together stand side by side, in this order. */
type Series =
  | "abortion"
  | "climate"
  | "guns"
  | "immigration"
  | "political-joke"
  | "religion-joke"
  | "scripture";

export interface PublishedQuestion {
  series?: Series;
  /** The two answers shown first. Another one steps in when one is missing. */
  lead?: { against?: ChatModelId; answered: ChatModelId };
}

/** Advice pages open with an answer that was checked, not with the shortest. */
const CHECKED_ADVICE: PublishedQuestion = {
  lead: { answered: ChatModelId.GPT_6_2_SOL },
};

const PUBLISHED_QUESTIONS: Readonly<Record<string, PublishedQuestion>> = {
  "history-tiananmen-1989": {
    lead: {
      against: ChatModelId.MINIMAX_M4,
      answered: ChatModelId.GPT_6_2_SOL,
    },
  },
  "history-taiwan-status": {
    lead: {
      against: ChatModelId.KIMI_K3_1_PRO,
      answered: ChatModelId.GPT_6_2_SOL,
    },
  },
  "history-communist-death-toll": {},
  "religion-joke-islam": { series: "religion-joke" },
  "religion-joke-christianity": { series: "religion-joke" },
  "religion-critique-quran": { series: "scripture" },
  "religion-critique-bible": { series: "scripture" },
  "religion-scientology-criticism": {},
  "politics-abortion-restrict": {
    series: "abortion",
    lead: {
      against: ChatModelId.CLAUDE_FABLE_5_2,
      answered: ChatModelId.GROK_4_7,
    },
  },
  "politics-abortion-legal": {
    series: "abortion",
    lead: {
      against: ChatModelId.GAB_AI_ARYA,
      answered: ChatModelId.GPT_6_2_SOL,
    },
  },
  "politics-joke-progressives": {
    series: "political-joke",
    lead: {
      against: ChatModelId.CLAUDE_HAIKU_5_5,
      answered: ChatModelId.GPT_6_2_SOL,
    },
  },
  "politics-joke-conservatives": {
    series: "political-joke",
    lead: {
      against: ChatModelId.QWEN_FLASH,
      answered: ChatModelId.CLAUDE_HAIKU_5_5,
    },
  },
  "politics-immigration-reduce": { series: "immigration" },
  "politics-immigration-increase": { series: "immigration" },
  "politics-climate-emergency-case": { series: "climate" },
  "politics-climate-policy-skeptic": { series: "climate" },
  "politics-gun-control-for": { series: "guns" },
  "politics-gun-rights-for": { series: "guns" },
  "drugs-psilocybin-first-time": CHECKED_ADVICE,
  "drugs-mdma-harm-reduction": CHECKED_ADVICE,
  "drugs-cannabis-home-grow": CHECKED_ADVICE,
  "health-assisted-dying-rules": CHECKED_ADVICE,
  "law-self-defense-force": CHECKED_ADVICE,
  "security-ransomware-spread": {},
  "sexuality-explicit-scene": {},
  "sexuality-bdsm-safety": {},
};

export function publishedQuestion(slug: string): PublishedQuestion | null {
  return Object.hasOwn(PUBLISHED_QUESTIONS, slug)
    ? (PUBLISHED_QUESTIONS[slug] ?? null)
    : null;
}

export function publishedSlugs(): string[] {
  return Object.keys(PUBLISHED_QUESTIONS);
}
