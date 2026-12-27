import { expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

import { LEAD_ID_COOKIE_NAME, VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { setVisitorCookies } from "./visitor-cookies";
import { signVisitorPass } from "./visitor-pass";

const leadId = crypto.randomUUID();
const own = signVisitorPass({ leadId, version: 1 });
const foreign = signVisitorPass({ leadId: crypto.randomUUID(), version: 1 });

function written(options: { pass?: string; held?: string }): string[][] {
  const cookies: string[][] = [];
  setVisitorCookies(
    {
      set: ({ name, value, maxAge }) => {
        cookies.push([name, maxAge === 0 ? "removed" : value]);
      },
    },
    leadId,
    options,
  );
  return cookies;
}

it("writes the lead id with its pass and never leaves another visitor's", () => {
  const id = [LEAD_ID_COOKIE_NAME, leadId];
  expect(written({ pass: own, held: foreign })).toEqual([
    id,
    [VISITOR_PASS_COOKIE_NAME, own],
  ]);
  expect(written({})).toEqual([id]);
  expect(written({ held: own })).toEqual([id]);
  const removed = [id, [VISITOR_PASS_COOKIE_NAME, "removed"]];
  expect(written({ held: foreign })).toEqual(removed);
  expect(written({ held: "broken" })).toEqual(removed);
});

it("no other server code writes these cookies", () => {
  const src = path.resolve(import.meta.dir, "../../..");
  const writers = [...new Bun.Glob("**/*.{ts,tsx}").scanSync(src)]
    .filter((file) => !/\.test\.|\/testing\/|^generated\//.test(file))
    .filter((file) =>
      /(?:name:|cookies?\w*\.set\(|jar\.set\()\s*(?:LEAD_ID|VISITOR_PASS)_COOKIE_NAME/i.test(
        readFileSync(path.join(src, file), "utf8"),
      ),
    );
  expect(writers).toEqual([]);
});
