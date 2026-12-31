/**
 * What the model reads of a tool result inside the running answer. The stored
 * result and the person's screen stay as the tool made them.
 */

import "server-only";

import type { JSONObject } from "@ai-sdk/provider";
import type { ToolResultOutput } from "@ai-sdk/provider-utils";
import type { JSONValue } from "ai";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { isOwnerMetered } from "../../../usage-meter/policy";
import type { ChatModelOption } from "../../models";
import { createFixtureFetch } from "../../testing/fetch-cache";
import { CreditValidatorHandler } from "../billing/credit-validator-handler";
import { shownBalance } from "./media-models-note";
import {
  isResultRecord,
  liveExecuteToolOutput,
  type ShapedToolResultOutput,
  toolOutputForModel,
  unwrapResult,
} from "./tool-output";

type LiveOutput = ShapedToolResultOutput | { type: "text"; value: string };

/** A list takes no further field: spread into an object it becomes "0", "1". */
function isJsonObject(value: JSONValue): value is JSONObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

interface LiveCall {
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}

/**
 * Adds the balance after a paid call. The note behind the history holds the
 * balance from the start of the answer, so a second paid call in the same
 * answer was decided on credits the first one had spent (T-287). History never
 * repeats the figure: there it would be old.
 */
export async function withCreditsLeft(
  output: LiveOutput,
  result: WidgetData | undefined,
  { user, locale, logger, toolExecutionContext }: LiveCall,
): Promise<LiveOutput> {
  if (output.type === "text" || !isResultRecord(result)) {
    return output;
  }
  const { creditCost } = unwrapResult(result).inner;
  if (
    typeof creditCost !== "number" ||
    creditCost <= 0 ||
    // An owner's runs are metered only; a relayed call was paid at the caller.
    isOwnerMetered(user) ||
    toolExecutionContext.relayReceiver === true
  ) {
    return output;
  }
  const balance = await CreditValidatorHandler.walletBalance(
    user,
    locale,
    logger,
  );
  if (balance === undefined) {
    return output;
  }
  const creditsLeft = shownBalance(balance);
  if (output.type === "content") {
    // A picture the model sees comes without the fields of its result.
    return {
      type: "content",
      value: [
        ...output.value,
        { type: "text", text: JSON.stringify({ creditCost, creditsLeft }) },
      ],
    };
  }
  const { value } = output;
  return isJsonObject(value)
    ? { type: "json", value: { ...value, creditsLeft } }
    : output;
}

/** Shapes and bounds the result of a call the running answer waited for. */
export async function liveToolOutputForModel(
  result: WidgetData,
  call: LiveCall & { modelConfig: ChatModelOption },
): Promise<ToolResultOutput> {
  const { modelConfig, logger, toolExecutionContext } = call;
  const names = chatMediaNames(toolExecutionContext);
  const shaped = await liveExecuteToolOutput(
    result,
    modelConfig,
    logger,
    names,
    createFixtureFetch(toolExecutionContext, logger),
  );
  return toolOutputForModel(
    await withCreditsLeft(shaped, result, call),
    names,
    modelConfig.contextWindow,
  );
}
