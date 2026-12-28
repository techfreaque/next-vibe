import { expect, it } from "bun:test";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";
import { gzipSync } from "node:zlib";

import { lookupCountry } from "./compact";
import { prepareGeoRelease, readGeoRelease } from "./release-payload";
import {
  RELEASE_WORKER_PIECE_SIZE,
  releaseWorkerInput,
} from "./release-worker-input";

const text = `${"a".repeat(RELEASE_WORKER_PIECE_SIZE - 1)}🙂${"é".repeat(RELEASE_WORKER_PIECE_SIZE * 3)}`;
const binary = Buffer.alloc(RELEASE_WORKER_PIECE_SIZE * 4 + 1, 0x9d);

it.each([text, binary])("yields between copying release pieces", async (input) => {
  const pending = releaseWorkerInput(input);
  expect(
    await Promise.race([
      pending.then(() => "copied"),
      yieldToEventLoop("event-loop"),
    ]),
  ).toBe("event-loop");
  const copies = await pending;
  expect(copies.length).toBeGreaterThan(3);
  const expected = typeof input === "string" ? Buffer.from(input) : input;
  expect(Buffer.concat(copies).equals(expected)).toBe(true);
});

it("reconstructs a stored country release across multiple worker pieces", async () => {
  const { data } = await prepareGeoRelease(
    "country",
    gzipSync("203.0.113.0,203.0.113.255,PL"),
  );
  // Base64 permits whitespace. Keep bytes on both sides of the piece boundary.
  const spaced = `${data.slice(0, 8)}${" ".repeat(RELEASE_WORKER_PIECE_SIZE * 3)}${data.slice(8)}`;
  const table = await readGeoRelease(spaced);
  expect(table && lookupCountry(table, "203.0.113.8")).toBe("PL");
});
