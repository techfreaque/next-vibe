import { parentPort } from "node:worker_threads";

import type { JSONValue } from "ai";

import { type JsonValue, parseJsonData } from "../../../../core/utils/json";
import type { OpenAIMessage } from "./tool-calling-prompt-engineering";

export type ProviderRequestBody = Record<
  string,
  JSONValue | readonly OpenAIMessage[] | undefined
>;

export type ProviderJsonJob =
  | { kind: "parse"; json: string }
  | { kind: "encode"; body: ProviderRequestBody };

const port = parentPort;
port?.on("message", (job: ProviderJsonJob): void => {
  if (job.kind === "encode") {
    port.postMessage(JSON.stringify(job.body));
    return;
  }
  let parsed: JsonValue | undefined;
  try {
    parsed = parseJsonData(job.json);
  } catch {
    parsed = undefined;
  }
  port.postMessage(parsed);
});
