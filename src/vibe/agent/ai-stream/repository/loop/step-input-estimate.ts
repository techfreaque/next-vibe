/**
 * Input estimate of one chat step (messages + system prompt + tools), the
 * number the output budget, the credit cap and the request hold reserve
 * against.
 */

import "server-only";

import type { ModelMessage } from "ai";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import { ApiProvider } from "../../../models/models";
import { type ChatModelOption } from "../../models";
import { estimatePromptOverheadTokens } from "../context/token-budget";
import {
  estimateInputTokens,
  estimateModelMessageTokens,
} from "../core/token-estimator";

/**
 * The larger of the flat chars/3.5 count and the script- and structure-aware
 * count the pre-call refusal uses. The output budget reserves the window
 * minus this, so the optimistic count alone overflowed code prompts:
 * DeepSeek V4.1 Flash on NanoGPT counted 141,677 tokens for 427k chars of
 * pasted C code where chars/3.5 said 119,838 (structure count 164,346), and
 * 128,000 output tokens on top went past the 262,144 window ("context too
 * long", prod 2026-12-19 T-157). Follow-up steps still correct by the
 * provider's reported count (checkNextStepBudget).
 */
export function estimateStepInputTokens(
  messages: ModelMessage[],
  systemPrompt: string,
  tools: Record<string, CoreTool> | undefined,
  modelConfig: Pick<ChatModelOption, "apiProvider" | "providerModel">,
): number {
  const estimate = estimateInputTokens(messages, systemPrompt, tools);
  const scriptAware =
    estimateModelMessageTokens(messages) +
    estimatePromptOverheadTokens(systemPrompt, tools);
  if (
    modelConfig.apiProvider !== ApiProvider.UNCENSORED_AI ||
    modelConfig.providerModel !== "uncensored-lm"
  ) {
    return Math.max(estimate, scriptAware);
  }
  // Parasail counted at least 49,158 tokens against our script-aware 42,533
  // on a CJK-heavy request. Recent UncensoredLM samples ran up to 1.20x the
  // estimate. Use that observed ratio before reserving output on this route.
  return Math.max(estimate, Math.ceil(scriptAware * 1.2));
}
