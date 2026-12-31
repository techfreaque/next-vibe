import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { expect, it } from "bun:test";

import { createEndpointLogger } from "../../logger/server";
import {
  type EdgeSmoke,
  nameFailedPages,
  namesOtherRelease,
  pageGate,
  smokeEdge,
  verifyBrowserRoll,
} from "./browser-smoke";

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

it("names the failed pages of a browser check, not only that it failed", () => {
  const ok = { session: "guest", path: "/en-US/help", errors: [] };
  expect(nameFailedPages([ok])).toBe("");
  const failed = Array.from({ length: 7 }, (_, index) => ({
    session: "signed-in",
    path: `/en-US/page-${index}`,
    errors: ["HTTP 500 /api\nstack", "second"],
  }));
  const named = nameFailedPages([ok, ...failed]);
  expect(named).toStartWith("signed-in /en-US/page-0: HTTP 500 /api; ");
  expect(named).toEndWith("; +2");
});

it("says which edge and page failed and where the report lies", async () => {
  const directory = mkdtempSync(join(tmpdir(), "edge-smoke-"));
  try {
    const executable = join(directory, "smoke.sh");
    const smoke = (results: string): Promise<EdgeSmoke> => {
      writeFileSync(
        executable,
        `#!/bin/sh\nprintf '%s' '{"ok":${String(!results.includes("false"))},"results":[${results}]}' > ${directory}/s2.json\n${results.includes("false") ? "exit 1" : ""}\n`,
        { mode: 0o700 },
      );
      return smokeEdge(
        executable,
        directory,
        "s2",
        "a".repeat(40),
        createEndpointLogger(false, "en-GLOBAL"),
      );
    };
    const good = `{"ok":true,"path":"/en-US/help"},{"ok":true,"path":"/de-DE/help"}`;
    expect(await smoke(good)).toEqual({ passed: 2 });
    expect(
      await smoke(
        `${good},{"ok":false,"path":"/de-DE/story","errors":["never hydrated"]}`,
      ),
    ).toEqual({
      passed: 0,
      problem: `s2: /de-DE/story: never hydrated (${directory}/s2.json)`,
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

it("finds the rule that closes a page behind its generated route", () => {
  const source = mkdtempSync(join(tmpdir(), "page-gate-"));
  const write = (path: string, text: string): string => {
    const file = join(source, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    return file;
  };
  const route = (name: string): string =>
    write(
      `src/app/[locale]/${name}/page.tsx`,
      `export { default } from "../../../_pages/(site)/${name}/page";\n`,
    );
  try {
    write("src/_pages/(site)/help/page.tsx", "export default 1;");
    expect(pageGate(source, route("help"))).toBeNull();
    write(
      "src/_pages/(site)/draft/page.tsx",
      `import { draftPagesOpen } from "@/draft/preview";`,
    );
    expect(pageGate(source, route("draft"))).toEqual({
      name: "draftPagesOpen",
      module: "@/draft/preview",
    });
    write(
      "src/_pages/(site)/near/page.tsx",
      `import { nearPagesOpen } from "./preview";`,
    );
    expect(pageGate(source, route("near"))).toEqual({
      name: "nearPagesOpen",
      module: "./src/_pages/(site)/near/preview",
    });
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
});
