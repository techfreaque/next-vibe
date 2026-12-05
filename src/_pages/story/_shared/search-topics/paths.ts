export const SEARCH_TOPIC_PATHS = {
  "/story": "home",
  "/story/blog/ai-chat-no-sign-up": "guest",
  "/story/blog/uncensored-llm-api": "api",
  "/story/compare/uncensored-ai-platforms": "platforms",
  "/models/gpt-5": "gpt5",
  "/models/lustify-v8": "lustify",
  "/models/venice-uncensored": "venice",
  "/models/compare/deepseek-r1/deepseek-v4-pro": "deepseek",
} as const;

export type SearchTopicPath = keyof typeof SEARCH_TOPIC_PATHS;

export function isSearchTopicPath(path: string): path is SearchTopicPath {
  return Object.hasOwn(SEARCH_TOPIC_PATHS, path);
}

/** Related editorial entry points for the public decision pages. */
export const SEARCH_TOPIC_LINKS: Partial<
  Record<string, readonly SearchTopicPath[]>
> = {
  "/story": [
    "/story/blog/ai-chat-no-sign-up",
    "/story/blog/uncensored-llm-api",
    "/story/compare/uncensored-ai-platforms",
  ],
  "/story/uncensored-ai": ["/story", "/story/compare/uncensored-ai-platforms"],
  "/story/blog/ask-uncensored-ai": ["/story", "/story/blog/ai-chat-no-sign-up"],
  "/story/blog/free-uncensored-ai": [
    "/story",
    "/story/blog/ai-chat-no-sign-up",
  ],
  "/story/blog/ai-chat-no-sign-up": [
    "/story",
    "/story/compare/uncensored-ai-platforms",
  ],
  "/story/blog/uncensored-llm-api": [
    "/story/blog/ai-chat-no-sign-up",
    "/models/compare/deepseek-r1/deepseek-v4-pro",
  ],
  "/story/blog/deepseek-uncensored-api-quickstart": [
    "/story/blog/uncensored-llm-api",
    "/models/compare/deepseek-r1/deepseek-v4-pro",
  ],
  "/story/blog/deepseek-r1-guide": [
    "/models/compare/deepseek-r1/deepseek-v4-pro",
  ],
  "/story/blog/glm-flash-vs-deepseek-flash": [
    "/models/compare/deepseek-r1/deepseek-v4-pro",
  ],
  "/story/blog/gemini-4-vs-gpt-6-2": ["/models/gpt-5"],
  "/story/blog/chatgpt-alternative-without-filters": [
    "/models/gpt-5",
    "/story/compare/uncensored-ai-platforms",
  ],
  "/story/blog/openai-anthropic-compatible-api": [
    "/models/gpt-5",
    "/story/blog/uncensored-llm-api",
  ],
  "/story/blog/lustify-v8-image-guide": ["/models/lustify-v8"],
  "/story/blog/uncensored-ai-image-generator": ["/models/lustify-v8"],
  "/story/blog/seedream-uncensored-guide": ["/models/lustify-v8"],
  "/story/blog/venice-uncensored-1-2-guide": ["/models/venice-uncensored"],
  "/story/blog/venice-vs-nanogpt": ["/models/venice-uncensored"],
  "/story/blog/venice-ai-alternatives": ["/models/venice-uncensored"],
  "/story/compare/uncensored-ai-platforms": [
    "/story",
    "/story/blog/ai-chat-no-sign-up",
    "/story/blog/uncensored-llm-api",
  ],
  "/models/gpt-6-2-sol": ["/models/gpt-5"],
  "/models/deepseek-r1": ["/models/compare/deepseek-r1/deepseek-v4-pro"],
  "/models/deepseek-v4-pro": ["/models/compare/deepseek-r1/deepseek-v4-pro"],
  "/models/venice-uncensored-roleplay": ["/models/venice-uncensored"],
};
