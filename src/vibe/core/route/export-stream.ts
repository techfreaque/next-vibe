import { setImmediate } from "node:timers/promises";

import type { WidgetData } from "next-vibe/core/utils/json";

export interface ExportSection {
  count: () => Promise<number>;
  jsonRows: () => AsyncGenerator<string>;
}

export function exportSection<Row>(
  read: () => AsyncIterable<Row> | PromiseLike<readonly Row[]>,
  count: ExportSection["count"],
): ExportSection {
  return {
    count,
    async *jsonRows() {
      let turnStarted = performance.now();
      const rows = await read();
      for await (const row of rows) {
        if (performance.now() - turnStarted > 8) {
          await setImmediate();
          turnStarted = performance.now();
        }
        yield JSON.stringify(row, null, 2).replaceAll("\n", "\n    ");
      }
    },
  };
}

export async function* encodeJsonExport(
  header: Record<string, WidgetData>,
  sections: Record<string, ExportSection>,
): AsyncGenerator<string> {
  yield JSON.stringify(header, null, 2).slice(0, -2);
  for (const [name, section] of Object.entries(sections)) {
    yield `,\n  ${JSON.stringify(name)}: [`;
    let separator = "\n    ";
    for await (const row of section.jsonRows()) {
      yield `${separator}${row}`;
      separator = ",\n    ";
    }
    yield separator.startsWith(",") ? "\n  ]" : "]";
  }
  yield "\n}";
}

export function streamExport(
  chunks: AsyncGenerator<string>,
  onError: (error: Error) => void,
): ReadableStream<Uint8Array> {
  return new ReadableStream<string>({
    async pull(controller) {
      try {
        const next = await chunks.next();
        if (next.done) {
          controller.close();
          return;
        }
        controller.enqueue(next.value);
      } catch (error) {
        const failure =
          error instanceof Error ? error : new Error(String(error));
        onError(failure);
        controller.error(failure);
      }
    },
    async cancel() {
      await chunks.return(undefined);
    },
  }).pipeThrough(new TextEncoderStream());
}
