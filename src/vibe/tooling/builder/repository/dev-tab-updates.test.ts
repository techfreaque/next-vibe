/**
 * Only a tab whose own page load failed on a module reloads when the server
 * announces its fix; every other tab keeps its state.
 */

import { describe, expect, it } from "bun:test";

import { Methods } from "../../../core/definition/enums";
import { createEndpointUse, createTabModules } from "./dev-tab-updates";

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

describe("changed definition", () => {
  const list = { GET: { method: Methods.GET, path: ["payment", "bill", "list"] } };

  it("reloads a tab that uses the endpoint", () => {
    const tab = createEndpointUse();
    expect(tab.use(list.GET)).toBe(false);
    expect(tab.changed({ default: list })).toBe(true);
  });

  it("leaves a tab that only loaded it alone until it opens the endpoint", () => {
    const tab = createEndpointUse();
    tab.use({ method: Methods.GET, path: ["vehicle", "logbook"] });
    expect(tab.changed({ default: list })).toBe(false);
    expect(tab.use(list.GET)).toBe(true);
  });

  it("reloads when the module exports more than its endpoints", () => {
    const tab = createEndpointUse();
    const definition = { default: list, LIMIT: 3 };
    expect(tab.changed(definition)).toBe(true);
  });
});
