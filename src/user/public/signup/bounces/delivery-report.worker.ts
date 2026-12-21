import { parentPort } from "node:worker_threads";

import { type DeliveryReport, parseDeliveryReport } from "./delivery-report";

export type DeliveryReportWorkerResponse =
  | { report: DeliveryReport | null }
  | { errorType: string };

async function handle(raw: Uint8Array): Promise<DeliveryReportWorkerResponse> {
  try {
    return {
      report: await parseDeliveryReport(
        Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength),
      ),
    };
  } catch (error) {
    // The parser error can contain message content. Keep only the class.
    return { errorType: error instanceof Error ? error.name : "Error" };
  }
}

parentPort?.on("message", (raw: Uint8Array) => {
  void handle(raw).then((response) => {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage(response);
    return undefined;
  });
});
