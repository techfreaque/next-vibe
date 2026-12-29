import "server-only";

/**
 * Where the address of a failed fetch came from. A 404 of an address the
 * person typed is the site's answer; a 404 of an address that stands nowhere
 * in the conversation was made up by the model, and that is ours to fix. Only
 * the class and the host are recorded, never the address or any text.
 */
import type { ModelMessage } from "ai";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { EXECUTE_TOOL_ALIAS } from "../../../execute-tool/constants";
import { WEB_SEARCH_ALIAS } from "../web-search/constants";
import { FETCH_URL_ALIAS, FETCH_URL_SHORT_ALIAS } from "./constants";

export type AddressOrigin =
  | "user"
  | "search-result"
  | "read-page"
  | "other-tool-result"
  | "earlier-answer"
  | "instructions"
  | "nowhere"
  /** Not a model's call, or its conversation is not at hand. */
  | "unknown";

export interface AddressOriginEvidence {
  addressOrigin: AddressOrigin;
  /** For an address seen nowhere: where its host was seen. */
  hostOrigin?: AddressOrigin;
}

const callMessages = new WeakMap<
  ToolExecutionContext,
  readonly ModelMessage[]
>();

/** The conversation the model had read when it made this tool call. */
export function rememberCallMessages(
  context: ToolExecutionContext | undefined,
  messages: readonly ModelMessage[] | undefined,
): void {
  if (context && messages) {
    callMessages.set(context, messages);
  }
}

export function inheritCallMessages(
  parent: ToolExecutionContext,
  child: ToolExecutionContext,
): void {
  rememberCallMessages(child, callMessages.get(parent));
}

const escaped = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

function patternsFor(url: URL): { address: RegExp; host: RegExp } {
  const host = escaped(url.hostname.toLowerCase().replace(/^www\./, ""));
  const path = escaped(
    `${url.pathname.replace(/\/+$/, "")}${url.search}`.toLowerCase(),
  );
  const start = String.raw`(?<![\w.@-])(?:www\.)?`;
  return {
    address: new RegExp(
      String.raw`${start}${host}${path}/?(?![\w/%?=&-]|\.\w)`,
    ),
    host: new RegExp(String.raw`${start}${host}(?![\w-]|\.\w)`),
  };
}

interface SeenText {
  origin: AddressOrigin;
  text: string;
}

/** Every text the model had read, with the kind of place it stood in. */
function seenTexts(
  messages: readonly ModelMessage[],
  address: RegExp,
): SeenText[] {
  const calls = new Map<string, { tool: string; sameAddress: boolean }>();
  const seen: SeenText[] = [];
  for (const message of messages) {
    if (typeof message.content === "string") {
      seen.push({
        origin:
          message.role === "user"
            ? "user"
            : message.role === "assistant"
              ? "earlier-answer"
              : "instructions",
        text: message.content.toLowerCase(),
      });
      continue;
    }
    for (const part of message.content) {
      if (part.type === "text") {
        seen.push({
          origin: message.role === "user" ? "user" : "earlier-answer",
          text: part.text.toLowerCase(),
        });
      } else if (part.type === "tool-call") {
        const input = JSON.stringify(part.input) ?? "";
        const target = /"toolName":"([^"]+)"/.exec(input)?.[1];
        calls.set(part.toolCallId, {
          tool:
            part.toolName === EXECUTE_TOOL_ALIAS && target
              ? target
              : part.toolName,
          sameAddress: address.test(input.toLowerCase()),
        });
      } else if (part.type === "tool-result") {
        const call = calls.get(part.toolCallId);
        // A result repeats the address it was asked for: an earlier try of
        // the same address is no source for it.
        if (call?.sameAddress) {
          continue;
        }
        const tool = call?.tool ?? part.toolName;
        seen.push({
          origin:
            tool === WEB_SEARCH_ALIAS
              ? "search-result"
              : tool === FETCH_URL_ALIAS || tool === FETCH_URL_SHORT_ALIAS
                ? "read-page"
                : "other-tool-result",
          text: (JSON.stringify(part.output) ?? "").toLowerCase(),
        });
      }
    }
  }
  return seen;
}

/** The strongest source first: what the person wrote counts before a copy. */
const ORIGIN_ORDER: readonly AddressOrigin[] = [
  "user",
  "search-result",
  "read-page",
  "other-tool-result",
  "instructions",
  "earlier-answer",
];

export function addressOrigin(
  address: string,
  context: ToolExecutionContext,
): AddressOriginEvidence {
  const messages = callMessages.get(context);
  const url = URL.parse(address);
  if (!messages || !url) {
    return { addressOrigin: "unknown" };
  }
  const patterns = patternsFor(url);
  const seen = seenTexts(messages, patterns.address);
  const from = (pattern: RegExp): AddressOrigin | undefined =>
    ORIGIN_ORDER.find((origin) =>
      seen.some((entry) => entry.origin === origin && pattern.test(entry.text)),
    );
  const found = from(patterns.address);
  return found
    ? { addressOrigin: found }
    : {
        addressOrigin: "nowhere",
        hostOrigin: from(patterns.host) ?? "nowhere",
      };
}

const DEAD_ADDRESS_OUTCOME = {
  user: OperationalOutcome.FETCH_DEAD_ADDRESS_USER,
  "search-result": OperationalOutcome.FETCH_DEAD_ADDRESS_SEARCH,
  "read-page": OperationalOutcome.FETCH_DEAD_ADDRESS_PAGE,
  "other-tool-result": OperationalOutcome.FETCH_DEAD_ADDRESS_TOOL,
  "earlier-answer": OperationalOutcome.FETCH_DEAD_ADDRESS_ANSWER,
  instructions: OperationalOutcome.FETCH_DEAD_ADDRESS_INSTRUCTIONS,
  nowhere: OperationalOutcome.FETCH_DEAD_ADDRESS_INVENTED,
  unknown: OperationalOutcome.FETCH_DEAD_ADDRESS_UNKNOWN,
} as const satisfies Record<AddressOrigin, string>;

/** Counts one address that leads nowhere (404, 410, unknown host) by source. */
export function countDeadAddress(
  evidence: AddressOriginEvidence,
  detail: {
    targetHost: string | null | undefined;
    statusCode: number | undefined;
  },
  logger: EndpointLogger,
): void {
  logger.info(DEAD_ADDRESS_OUTCOME[evidence.addressOrigin], {
    ...evidence,
    ...detail,
  });
}
