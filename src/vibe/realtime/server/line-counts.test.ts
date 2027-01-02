import { expect, it } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { createLineCounts } from "./line-counts";

const HOUR = 3_600_000;
const CHROME = "Mozilla/5.0 (X11; Linux) Chrome/140.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone) Version/19 Mobile Safari/604.1";

function setup(): {
  errors: string[];
  logger: EndpointLogger;
} {
  const errors: string[] = [];
  return {
    errors,
    logger: {
      isDebugEnabled: false,
      debug: () => undefined,
      info: () => undefined,
      warn: () => undefined,
      vibe: () => undefined,
      error: (message) => {
        errors.push(message);
      },
    },
  };
}

it("keeps counts of a failed write, in the hour they belong to", async () => {
  const { errors, logger } = setup();
  const rows: { hour: number; counts: Record<string, number> }[] = [];
  let down = true;
  let now = 10 * HOUR;
  const lines = createLineCounts(
    logger,
    (hour, counts) => {
      if (down) {
        return Promise.reject(new Error("no database"));
      }
      rows.push({ hour: hour.getTime(), counts });
      return Promise.resolve();
    },
    () => now,
  );
  const page = { userAgent: CHROME, build: "abcdef1234567890" };
  lines.add(page, "read.first.arrived");
  lines.flush();
  await Bun.sleep(1);
  expect(errors).toHaveLength(0); // Not due yet.
  lines.flush(true);
  await Bun.sleep(1);
  expect(errors).toHaveLength(1);

  down = false;
  lines.add(page, "read.first.arrived");
  now += HOUR;
  lines.add({ userAgent: IPHONE, build: null }, "write-lost.resume", 3);
  lines.flush();
  await Bun.sleep(1);
  lines.flush(true);
  await Bun.sleep(1);
  expect(rows).toEqual([
    { hour: 10 * HOUR, counts: { "chrome/abcdef12/read.first.arrived": 2 } },
    { hour: 11 * HOUR, counts: { "safari-mobile/unknown/write-lost.resume": 3 } },
  ]);
});

it("does not let invented builds grow the row", async () => {
  const { logger } = setup();
  let written: Record<string, number> = {};
  const lines = createLineCounts(logger, (hour, counts) => {
    written = counts;
    return Promise.resolve();
  });
  for (let i = 0; i < 100; i++) {
    lines.add({ userAgent: CHROME, build: `b${i}` }, "read.first.arrived");
  }
  lines.flush(true);
  await Bun.sleep(1);
  expect(Object.keys(written)).toHaveLength(9);
  expect(written["chrome/other/read.first.arrived"]).toBe(92);
});
