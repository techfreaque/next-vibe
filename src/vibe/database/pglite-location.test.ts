import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "bun:test";

import { ATLAS_DB_PATH, LEGACY_ATLAS_DB, PGLITE_STATE_DIR } from "../working-paths";
import { openPgliteForHost } from "./pglite-engine";
import { pglitePortIdentity, pgliteStatePath, projectPgliteLocation, projectPgliteUrl } from "./pglite-location";

const roots: string[] = [];

function fixtureRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "vibe-pglite-location-"));
  roots.push(root);
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("project PGlite paths", () => {
  it("preserves the loopback identity without putting host state beside the data", () => {
    const root = fixtureRoot();
    const old = join(root, LEGACY_ATLAS_DB);
    const current = join(root, ATLAS_DB_PATH);
    expect(projectPgliteUrl(pathToFileURL(old).href, root)).toBe(pathToFileURL(current).href);
    expect(pglitePortIdentity(current, root)).toBe(pglitePortIdentity(old, root));
    expect(dirname(pgliteStatePath(current, root))).toBe(join(root, PGLITE_STATE_DIR));
  });

  it("does not remap an explicitly configured database outside the project", () => {
    const root = fixtureRoot();
    const external = join(fixtureRoot(), ATLAS_DB_PATH);
    expect(projectPgliteUrl(pathToFileURL(external).href, root)).toBe(pathToFileURL(external).href);
    expect(projectPgliteLocation(external, root)).toBeNull();
  });

  it("keeps the old location when automatic migration is on hold", () => {
    const root = fixtureRoot();
    const old = join(root, LEGACY_ATLAS_DB);
    const current = join(root, ATLAS_DB_PATH);
    const location = projectPgliteLocation(old, root);
    if (!location) return expect.unreachable("expected project database");
    mkdirSync(dirname(location.holdPath), { recursive: true });
    writeFileSync(location.holdPath, "");
    mkdirSync(old);
    expect(projectPgliteUrl(pathToFileURL(current).href, root)).toBe(pathToFileURL(old).href);
  });

  it("opens the legacy database at its new location with the same rows", async () => {
    const root = fixtureRoot();
    const old = join(root, LEGACY_ATLAS_DB);
    const current = join(root, ATLAS_DB_PATH);
    const legacy = await PGlite.create(old);
    try {
      await legacy.exec("CREATE TABLE witness (id int); INSERT INTO witness VALUES (42)");
    } finally {
      await legacy.close();
    }

    const migrated = await openPgliteForHost(pathToFileURL(current).href, true, root);
    try {
      expect(existsSync(old)).toBe(false);
      expect(existsSync(current)).toBe(true);
      expect((await migrated.query("SELECT id FROM witness")).rows).toEqual([{ id: 42 }]);
    } finally {
      await migrated.close();
    }
  }, 30_000);

  it("keeps both directories if a destination already exists", async () => {
    const root = fixtureRoot();
    const old = join(root, LEGACY_ATLAS_DB);
    const current = join(root, ATLAS_DB_PATH);
    mkdirSync(join(old, "global"), { recursive: true });
    writeFileSync(join(old, "PG_VERSION"), "");
    writeFileSync(join(old, "global", "pg_control"), "");
    mkdirSync(current, { recursive: true });

    await expect(openPgliteForHost(pathToFileURL(current).href, true, root)).rejects.toThrow("Cannot migrate PGlite");
    expect(existsSync(old)).toBe(true);
    expect(existsSync(current)).toBe(true);
  });
});
