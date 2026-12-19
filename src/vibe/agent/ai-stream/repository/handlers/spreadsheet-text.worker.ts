/**
 * Spreadsheet text thread. Runs SheetJS read + sheet_to_csv off the main
 * event loop: both are synchronous and a large chat upload held the server
 * for 10.4 s and 9.0 s (prod [Renderer] i9ZAW5Iv + _OI4Lg0R 12-19 06:06, hot
 * frame sheet_to_csv), so the node failed readiness and DNS dropped it.
 *
 * Keep this file free of app imports: it is started by path from src/ in the
 * production image and only needs xlsx.
 */

import { parentPort } from "node:worker_threads";

import { read, utils } from "xlsx";

import type {
  SpreadsheetSheetText,
  SpreadsheetTextReply,
  SpreadsheetTextRequest,
} from "./spreadsheet-text-protocol";

function extract(request: SpreadsheetTextRequest): SpreadsheetTextReply {
  try {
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

parentPort?.on("message", (request: SpreadsheetTextRequest) => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(extract(request));
});
