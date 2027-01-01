/**
 * Only a tab whose own page load failed on a module reloads when the server
 * announces its fix; every other tab keeps its state.
 */

import { describe, expect, it } from "bun:test";

import { createTabModules, cycleFailure } from "./dev-tab-updates";

const origin = "http://localhost:3000";
const brokenPath = "/src/vibe/agent/skills/default-skills/_shared/companion-selections.ts";

describe("failed module reload", () => {
  it("reloads a tab whose page load request for the module failed", () => {
    const tab = createTabModules();
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 500 });
    expect(tab.failedOnPageLoad([brokenPath])).toBe(true);
    expect(tab.failedOnPageLoad(["/src/other.ts"])).toBe(false);
  });

  it("leaves tabs that never failed on the module alone", () => {
    const untouched = createTabModules();
    untouched.observe({ name: `${origin}/src/other.ts`, responseStatus: 200 });
    expect(untouched.failedOnPageLoad([brokenPath])).toBe(false);

    const loadedFine = createTabModules();
    loadedFine.observe({ name: `${origin}${brokenPath}`, responseStatus: 200 });
    expect(loadedFine.failedOnPageLoad([brokenPath])).toBe(false);
  });

  it("forgets the failure once a later request of the module succeeds", () => {
    const tab = createTabModules();
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 500 });
    tab.observe({
      name: `${origin}${brokenPath}?t=${String(Date.now())}`,
      responseStatus: 200,
    });
    expect(tab.failedOnPageLoad([brokenPath])).toBe(false);
  });

  it("lets HMR apply the fix when the failure was an HMR re-import", () => {
    const tab = createTabModules();
    tab.observe({
      name: `${origin}${brokenPath}?t=${String(Date.now())}`,
      responseStatus: 500,
    });
    expect(tab.failedOnPageLoad([brokenPath])).toBe(false);
  });

  it("keeps Vite's default when the browser reports no response status", () => {
    const tab = createTabModules();
    tab.observe({ name: `${origin}${brokenPath}` });
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 0 });
    expect(tab.failedOnPageLoad([brokenPath])).toBe(false);
  });
});

describe("an update inside an import cycle", () => {
  const update = { acceptedPath: "/src/a/definition.ts", timestamp: 5 };
  const failWith = (error: Error) => (): Promise<void> => Promise.reject(error);

  it("keeps the page while the file is half written", async () => {
    const url = "http://localhost:3000/src/a/definition.ts?t=5";
    const error = new TypeError(
      `Failed to fetch dynamically imported module: ${url}`,
    );
    expect(await cycleFailure(update, failWith(error))).toBeNull();
  });

  it("asks for a fresh page when the new code cannot start", async () => {
    const error = new ReferenceError("Cannot access 'b' before initialization");
    expect(await cycleFailure(update, failWith(error))).toBe(
      "src/a/definition.ts changed and cannot start again within its import cycle: Cannot access 'b' before initialization",
    );
  });

  it("asks for nothing when the update worked", async () => {
    const loaded: string[] = [];
    const reason = await cycleFailure(update, async (url) => {
      loaded.push(url);
    });
    expect([reason, loaded]).toEqual([null, ["/src/a/definition.ts?t=5"]]);
  });
});
