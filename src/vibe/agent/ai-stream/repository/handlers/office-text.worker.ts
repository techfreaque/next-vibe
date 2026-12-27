// Runs by path from src/ in the production image. Keep app imports out of
// the worker so the Office parsers can load independently of the renderer.
import { parentPort } from "node:worker_threads";

import { extractRawText } from "mammoth";
import { read, utils } from "xlsx";

import type {
  OfficeTextReply,
  OfficeTextRequest,
  SpreadsheetSheetText,
} from "./office-text-protocol";

async function extract(request: OfficeTextRequest): Promise<OfficeTextReply> {
  try {
    if (request.kind === "docx") {
      const { buffer, byteOffset, byteLength } = request.bytes;
      const result = await extractRawText({
        buffer: Buffer.from(buffer, byteOffset, byteLength),
      });
      return { id: request.id, kind: "text", text: result.value };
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

let queue = Promise.resolve();
parentPort?.on("message", (request: OfficeTextRequest) => {
  queue = queue.then(async () => {
    const reply = await extract(request);
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage(reply);
    return undefined;
  });
});
