import { describe, expect, it } from "vitest";

import {
  AI_ASSISTANT_KEYS,
  AI_ASSISTANT_SQL_PATTERN,
  aiAssistantFor,
} from "./ai-assistants";

describe("aiAssistantFor", () => {
  it("maps utm_source values and referrer hosts to one canonical id", () => {
    for (const value of [
      "chatgpt",
      "chatgpt.com",
      "ChatGPT.com",
      "www.chatgpt.com",
      "chat.openai.com",
      "openai",
    ]) {
      expect(aiAssistantFor(value)?.id).toBe("chatgpt");
    }
    expect(aiAssistantFor("perplexity.ai")?.id).toBe("perplexity");
    expect(aiAssistantFor("gemini.google.com")?.id).toBe("gemini");
    expect(aiAssistantFor("l.meta.ai")?.id).toBe("meta-ai");
  });

  it("ignores everything else", () => {
    for (const value of ["you", "youtube", "google.com", "", null, undefined]) {
      expect(aiAssistantFor(value)).toBeNull();
    }
  });

  it("SQL pattern accepts exactly the TS keys", () => {
    const regex = new RegExp(AI_ASSISTANT_SQL_PATTERN.replaceAll("\\-", "-").replaceAll("\\_", "_"));
    for (const key of AI_ASSISTANT_KEYS) {
      expect(regex.test(key)).toBe(true);
    }
    expect(regex.test("you")).toBe(false);
    expect(regex.test("youtube")).toBe(false);
    expect(regex.test("www.chatgpt.com")).toBe(true);
  });
});
