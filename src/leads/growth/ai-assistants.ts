/**
 * AI assistants as an acquisition source. ChatGPT links carry
 * `?utm_source=chatgpt.com` and usually no Referer header, so the UTM value is
 * the main signal; the referrer host catches the rest. Pure, no DB, no IO.
 */

export interface AiAssistant {
  /** Canonical source / channel key stored on journeys and visits */
  id: string;
  /** Referrer hosts (no "www.") */
  hosts: readonly string[];
  /** Extra utm_source spellings (lowercase) besides id and hosts */
  aliases: readonly string[];
}

export const AI_ASSISTANTS: readonly AiAssistant[] = [
  {
    id: "chatgpt",
    hosts: ["chatgpt.com", "chat.openai.com", "chat.com", "openai.com"],
    aliases: ["openai", "chatgpt-com", "chat-gpt", "chatgpt_com"],
  },
  { id: "perplexity", hosts: ["perplexity.ai"], aliases: [] },
  {
    id: "gemini",
    hosts: ["gemini.google.com", "bard.google.com"],
    aliases: ["bard"],
  },
  {
    id: "copilot",
    hosts: ["copilot.microsoft.com", "copilot.cloud.microsoft"],
    aliases: ["microsoft-copilot"],
  },
  { id: "claude", hosts: ["claude.ai"], aliases: [] },
  {
    id: "deepseek",
    hosts: ["chat.deepseek.com", "deepseek.com"],
    aliases: [],
  },
  { id: "grok", hosts: ["grok.com", "x.ai"], aliases: [] },
  { id: "you", hosts: ["you.com"], aliases: [] },
  { id: "phind", hosts: ["phind.com"], aliases: [] },
  { id: "mistral", hosts: ["chat.mistral.ai"], aliases: ["le-chat"] },
  {
    id: "meta-ai",
    hosts: ["meta.ai", "l.meta.ai"],
    aliases: ["meta_ai", "metaai"],
  },
  { id: "kimi", hosts: ["kimi.com", "kimi.ai"], aliases: [] },
  { id: "qwen", hosts: ["chat.qwen.ai"], aliases: [] },
  { id: "chatglm", hosts: ["chatglm.cn"], aliases: [] },
  { id: "poe", hosts: ["poe.com"], aliases: [] },
];

const BY_KEY = new Map<string, AiAssistant>();
for (const assistant of AI_ASSISTANTS) {
  for (const key of [assistant.id, ...assistant.hosts, ...assistant.aliases]) {
    BY_KEY.set(key, assistant);
  }
}

/**
 * The AI assistant a utm_source value or a referrer host belongs to, else
 * null. Case-insensitive, ignores a leading "www.". "you" alone is not
 * matched (too generic), only "you.com".
 */
export function aiAssistantFor(
  value: string | null | undefined,
): AiAssistant | null {
  if (!value) {
    return null;
  }
  const key = value
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
  if (key === "you") {
    return null;
  }
  return BY_KEY.get(key) ?? null;
}

/** Every key {@link aiAssistantFor} accepts (SQL / tests). */
export const AI_ASSISTANT_KEYS: readonly string[] = [...BY_KEY.keys()].filter(
  (key) => key !== "you",
);

/** Anchored, lowercase-only POSIX regex over all accepted keys (for `lower(col) ~`). */
export const AI_ASSISTANT_SQL_PATTERN = `^(www\\.)?(${AI_ASSISTANT_KEYS.map(
  (key) => key.replaceAll(/[.\-_]/g, (c) => `\\${c}`),
).join("|")})$`;
