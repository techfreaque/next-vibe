// Runs by path from src/ in the production image. Keep app imports out of
// the worker so the Office parsers can load independently of the renderer.
import { parentPort } from "node:worker_threads";

import { read, utils } from "xlsx";

import type {
  OfficeTextReply,
  OfficeTextRequest,
  SpreadsheetSheetText,
} from "./office-text-protocol";
import { readWordText } from "./word-text";

function extract(request: OfficeTextRequest): OfficeTextReply {
  try {
    if (request.kind === "docx") {
      return {
        id: request.id,
        kind: "text",
        text: readWordText(request.bytes),
      };
    }
    const workbook = read(request.bytes, { type: "array" });
    const sheets: SpreadsheetSheetText[] = [];
    for (const name of workbook.SheetNames) {
      const sheet = workbook.Sheets[name];
      if (sheet) {
        sheets.push({ name, csv: utils.sheet_to_csv(sheet) });
      }
    }
    return { id: request.id, kind: "sheets", sheets };
  } catch (error) {
    return {
      id: request.id,
      kind: "error",
      errorName: error instanceof Error ? error.name : "Error",
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

parentPort?.on("message", (request: OfficeTextRequest) => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(extract(request));
});
