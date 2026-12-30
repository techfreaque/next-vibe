import {
  ChatModelId,
  chatModelOptionsPool,
  chatModelSuccessors,
  isLegacyChatModel,
} from "next-vibe/agent/ai-stream/models";
import { ApiProvider, getModelPrice } from "next-vibe/agent/models/models";
import { IntelligenceLevelDB } from "next-vibe/agent/skills/enum";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

export const SUBSCRIPTION_ACCOUNTS = ["chatgpt", "claude", "google"] as const;
export type SubscriptionAccount = (typeof SUBSCRIPTION_ACCOUNTS)[number];

const NATIVE_PREFIXES = {
  chatgpt: ["codex:"],
  claude: ["claude:"],
  google: ["agy:", "antigravity:"],
};

/** The account's own model maker: its models lead the list. */
const HOME_MAKER: Record<SubscriptionAccount, string> = {
  chatgpt: "openAI",
  claude: "anthropic",
  google: "google",
};

/** Catalog names carry the route as a suffix ("GPT-6.2 Sol (Codex)"); the account row already names it. */
function withoutRouteSuffix(name: string): string {
  return name.replace(/\s*\([^)]*\)$/, "");
}

export interface SubscriptionModel {
  name: string;
  icon: IconKey;
}

/** Every chat model the account's CLI route serves, strongest first, from the model catalog. */
export function getSubscriptionModels(
  account: SubscriptionAccount,
): SubscriptionModel[] {
  const models = chatModelOptionsPool
    .filter(
      ({ id, apiProvider, providerModel }) =>
        !isLegacyChatModel(id) &&
        !chatModelSuccessors[id] &&
        ((account === "claude" && apiProvider === ApiProvider.CLAUDE_CODE) ||
          (apiProvider === ApiProvider.NATIVE_AGENT &&
            NATIVE_PREFIXES[account].some((prefix) =>
              providerModel.startsWith(prefix),
            ))),
    )
    .toSorted(
      (a, b) =>
        Number(b.provider === HOME_MAKER[account]) -
          Number(a.provider === HOME_MAKER[account]) ||
        IntelligenceLevelDB.indexOf(b.intelligence) -
          IntelligenceLevelDB.indexOf(a.intelligence) ||
        getModelPrice(b) - getModelPrice(a) ||
        a.name.localeCompare(b.name, "en", { numeric: true }),
    );

  // Claude Code and native Claude can expose the same upstream model.
  // Prefer the unqualified catalog label when both routes exist.
  const byModel = new Map<string, SubscriptionModel>();
  for (const { apiProvider, providerModel, name, icon } of models) {
    const model = providerModel.slice(providerModel.indexOf(":") + 1);
    if (!byModel.has(model) || apiProvider === ApiProvider.CLAUDE_CODE) {
      byModel.set(model, {
        name: withoutRouteSuffix(name),
        icon,
      });
    }
  }
  const seen = new Set<string>();
  return [...byModel.values()].filter(({ name }) => {
    if (seen.has(name)) {
      return false;
    }
    seen.add(name);
    return true;
  });
}

export function getSubscriptionModelNames(
  account: SubscriptionAccount,
): string[] {
  return getSubscriptionModels(account).map(({ name }) => name);
}

/** The model the receipt demo answers with: Codex on a ChatGPT plan. */
export const RECEIPT_MODEL_ID = ChatModelId.NATIVE_CODEX_SOL;
export const RECEIPT_CASH_COST_USD = 0;

/** Token counts of the demo turn; the list value below is priced from the catalog. */
const RECEIPT_TOKENS = { input: 18_400, output: 1_150 };

/** What the demo turn would cost at the route's list price, in USD. */
export function getReceiptExamplePricing(): {
  model: string;
  inputRate: number;
  outputRate: number;
  inputTokens: number;
  outputTokens: number;
  listValueUsd: number;
} {
  const route = chatModelOptionsPool.find(
    ({ id, apiProvider }) =>
      id === RECEIPT_MODEL_ID && apiProvider === ApiProvider.NATIVE_AGENT,
  );
  const inputRate = route?.inputTokenCost ?? 0;
  const outputRate = route?.outputTokenCost ?? 0;
  return {
    model: route?.name ?? RECEIPT_MODEL_ID,
    inputRate,
    outputRate,
    inputTokens: RECEIPT_TOKENS.input,
    outputTokens: RECEIPT_TOKENS.output,
    listValueUsd:
      (inputRate * RECEIPT_TOKENS.input + outputRate * RECEIPT_TOKENS.output) /
      1_000_000,
  };
}
