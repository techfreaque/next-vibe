/**
 * Only a tab whose own page load failed on a module reloads when the server
 * announces its fix; every other tab keeps its state.
 */

import { describe, expect, it } from "bun:test";

import { createFailedModuleTracker } from "./dev-failed-module-reload";

const origin = "http://localhost:3000";
const brokenPath = "/src/vibe/agent/skills/default-skills/_shared/companion-selections.ts";

describe("failed module reload", () => {
  it("reloads a tab whose page load request for the module failed", () => {
    const tab = createFailedModuleTracker();
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 500 });
    expect(tab.shouldReload([brokenPath])).toBe(true);
    expect(tab.shouldReload(["/src/other.ts"])).toBe(false);
  });

  it("leaves tabs that never failed on the module alone", () => {
    const untouched = createFailedModuleTracker();
    untouched.observe({ name: `${origin}/src/other.ts`, responseStatus: 200 });
    expect(untouched.shouldReload([brokenPath])).toBe(false);

    const loadedFine = createFailedModuleTracker();
    loadedFine.observe({ name: `${origin}${brokenPath}`, responseStatus: 200 });
    expect(loadedFine.shouldReload([brokenPath])).toBe(false);
  });

  it("forgets the failure once a later request of the module succeeds", () => {
    const tab = createFailedModuleTracker();
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 500 });
    tab.observe({
      name: `${origin}${brokenPath}?t=1700000000`,
      responseStatus: 200,
    });
    expect(tab.shouldReload([brokenPath])).toBe(false);
  });

  it("lets HMR apply the fix when the failure was an HMR re-import", () => {
    const tab = createFailedModuleTracker();
    tab.observe({
      name: `${origin}${brokenPath}?t=1700000000`,
      responseStatus: 500,
    });
    expect(tab.shouldReload([brokenPath])).toBe(false);
  });

  it("keeps Vite's default when the browser reports no response status", () => {
    const tab = createFailedModuleTracker();
    tab.observe({ name: `${origin}${brokenPath}` });
    tab.observe({ name: `${origin}${brokenPath}`, responseStatus: 0 });
    expect(tab.shouldReload([brokenPath])).toBe(false);
  });
});
