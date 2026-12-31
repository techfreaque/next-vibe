import type { Subscription } from "../../../ai-stream/providers/native-agent/accounts/schema";

/** The program each subscription runs through. */
export const SUBSCRIPTION_PROGRAMS: Record<
  Subscription,
  { name: string; url: string }
> = {
  "claude-code": {
    name: "Claude Code",
    url: "https://claude.com/claude-code",
  },
  codex: { name: "Codex", url: "https://developers.openai.com/codex/cli" },
  antigravity: { name: "Antigravity", url: "https://antigravity.google" },
};
