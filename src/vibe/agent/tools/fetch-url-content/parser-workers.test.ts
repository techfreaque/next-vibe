import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { Worker } from "node:worker_threads";

import { z } from "zod";

const workerMessage = z.json();

async function runWorker(
  entry: "html-conversion" | "scrappey-response",
  workerData: [string, string | boolean],
) {
  const worker = new Worker(new URL(`./${entry}.worker.ts`, import.meta.url), {
    env: {},
    workerData,
  });
  const messages: z.output<typeof workerMessage>[] = [];
  worker.on("message", (message) => {
    messages.push(workerMessage.parse(message));
  });
  try {
    const [code] = await once(worker, "exit");
    assert.equal(code, 0);
    return messages;
  } finally {
    await worker.terminate();
  }
}

void test("the HTML worker resolves source files in Node", async () => {
  const html =
    '<header>Menu</header><main><h1>Article</h1><img src="pic.png" alt="Photo"></main>';
  assert.deepEqual(
    await runWorker("html-conversion", [html, "https://example.test/"]),
    [
      { stage: "html-cleanup" },
      { stage: "markdown-conversion" },
      { stage: "markdown-cleanup" },
      {
        ok: true,
        data: "# Article\n\n![Photo](https://example.test/pic.png)",
      },
    ],
  );
});

void test("the Scrappey worker projects the response without the request-side imports", async () => {
  const solution = { statusCode: 200, response: "<main>Saved fixture</main>" };
  const raw = JSON.stringify({ solution, unrelatedField: "ignored" });
  assert.deepEqual(await runWorker("scrappey-response", [raw, true]), [
    {
      outcome: "decoded",
      status: { solution: { statusCode: 200 } },
      page: { solution },
    },
  ]);
});
