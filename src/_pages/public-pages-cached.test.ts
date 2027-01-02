import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "bun:test";

/** What only one visitor's request can answer. */
const READS_THE_REQUEST =
  /\bsearchParams\b|\bcookies\b|\bheaders\(|\bgetAuthMinimalUser\b|\bgetUserByAuth\b|\[(?:token|email)\]/;

/**
 * A crawl of pages that were rendered for every request took the site down
 * (160 answers 503 on 2026-12-19). Measured figures are no reason for it: the
 * cached page is made again every hour.
 */
it("renders a public page per request only when it reads the request", () => {
  const dynamicPages = [
    "(docs)",
    "(unbottled)/models",
    "(unbottled)/story",
  ].flatMap((area) =>
    readdirSync(join(import.meta.dir, area), {
      recursive: true,
      encoding: "utf8",
    })
      // A layout's setting counts for every page below it.
      .filter((file) => /(?:page|layout)\.tsx$/.test(file))
      .map((file) => join(area, file))
      .filter((file) => {
        const source = readFileSync(join(import.meta.dir, file), "utf8");
        return (
          source.includes('dynamic = "force-dynamic"') &&
          !READS_THE_REQUEST.test(file + source)
        );
      }),
  );
  expect(dynamicPages).toEqual([]);
});
