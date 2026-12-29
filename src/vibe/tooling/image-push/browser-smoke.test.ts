import { expect, it } from "bun:test";

import { namesOtherRelease, verifyBrowserRoll } from "./browser-smoke";

it("keeps a build when both pinned browser checks pass", async () => {
  const calls: string[] = [];
  const result = await verifyBrowserRoll(
    [() => Promise.resolve(7), () => Promise.resolve(7)],
    [() => Promise.resolve(calls.push("s1") > 0)],
  );
  expect(result).toBe("passed");
  expect(calls).toEqual([]);
});

it("rolls back S2 alone when a pinned browser check fails during an S2-only deploy", async () => {
  const calls: string[] = [];
  const result = await verifyBrowserRoll(
    [() => Promise.resolve(0), () => Promise.resolve(0)],
    [() => Promise.resolve(calls.push("s2") > 0)],
  );
  expect(result).toBe("rolledBack");
  expect(calls).toEqual(["s2"]);
});

it("tries both previous images in reverse roll order even when rollback fails", async () => {
  const calls: string[] = [];
  const result = await verifyBrowserRoll(
    [() => Promise.resolve(7), () => Promise.resolve(0)],
    [
      () => Promise.resolve(calls.push("s1") > 0),
      () => {
        calls.push("s2");
        return Promise.resolve(false);
      },
    ],
  );
  expect(result).toBe("rollbackFailed");
  expect(calls).toEqual(["s2", "s1"]);
});

it("refuses files of another release, as the edges do", () => {
  const revision = "a".repeat(40);
  const file = "http://127.0.0.1:3000/_next/static/media/font.woff2";
  expect(namesOtherRelease(new URL(file), revision)).toBe(false);
  expect(namesOtherRelease(new URL(`${file}?dpl=${revision}`), revision)).toBe(
    false,
  );
  expect(
    namesOtherRelease(new URL(`${file}?dpl=${"b".repeat(40)}`), revision),
  ).toBe(true);
});
