import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { getSiteGeneratedDir } from "@/env/paths";

import { RemoteToolCapabilitySchema } from "../schema";
import {
  bindPeerCapabilities,
  normalizePeerCapabilities,
  readCapabilitiesForPeer,
  readCapabilitiesPayload,
} from "./capabilities-payload";
import { CAPABILITY_PIECE_CHARS } from "./capability-pieces";

describe("sync capability payload", () => {
  it("validates peer JSON, including legacy arrays", async () => {
    const snapshot = [{
      toolName: "fixture",
      title: "Test request",
      description: "Test capability",
      fields: { value: "quote ' and newline\n" },
      executionMode: "via-execute-route",
      isAsync: true,
      instanceId: "test-peer",
      ignored: "discarded by the wire schema",
    }];
    const validated = JSON.stringify(z.array(RemoteToolCapabilitySchema).parse(snapshot));
    for (const payload of [snapshot, JSON.stringify(snapshot)]) {
      expect((await normalizePeerCapabilities(payload)).join("")).toBe(validated);
    }
    await expect(normalizePeerCapabilities("[null]")).rejects.toThrow();
  });

  it("stores a large snapshot from small pieces, unchanged, and leaves nothing on the connection", async () => {
    const snapshot = Array.from({ length: 400 }, (_, index) => ({
      toolName: `fixture-${String(index)}`,
      title: "Größe 図 🙂",
      description: "🙂".repeat(4_000),
      fields: { value: "quote ' and newline\n" },
      executionMode: "via-execute-route",
      isAsync: true,
      instanceId: "test-peer",
    }));
    const pieces = await normalizePeerCapabilities(JSON.stringify(snapshot));
    expect(pieces.length).toBeGreaterThan(10);
    expect(Math.max(...pieces.map(({ length }) => length))).toBeLessThanOrEqual(CAPABILITY_PIECE_CHARS);
    const expected = JSON.stringify(z.array(RemoteToolCapabilitySchema).parse(snapshot));
    expect(pieces.join("")).toBe(expected);
    const same = await db.transaction(async (tx) => {
      const value = await bindPeerCapabilities(tx, pieces);
      const [row] = (await tx.execute<{ same: boolean }>(
        sql`select ${value} = ${expected}::jsonb as same`,
      )).rows;
      const smallerValue = await bindPeerCapabilities(tx, ["[", "1]"]);
      const [smaller] = (await tx.execute<{ same: boolean }>(
        sql`select ${smallerValue} = '[1]'::jsonb as same`,
      )).rows;
      return row?.same && smaller?.same;
    });
    expect(same).toBe(true);
    const [after] = (await db.execute<{ empty: boolean }>(
      sql`select coalesce(current_setting('vibe.peer_capabilities_piece_0', true), '') = '' as empty`,
    )).rows;
    expect(after?.empty).toBe(true);
  });

  it("prepares sender instance IDs without modifying the role snapshot", async () => {
    const prepared = await readCapabilitiesForPeer("public", "test-origin");
    const catalog = z.array(RemoteToolCapabilitySchema).parse(JSON.parse(prepared ?? "[]"));
    expect(catalog.length).toBeGreaterThan(0);
    expect(catalog.every(({ instanceId }) => instanceId === "test-origin")).toBe(true);
  });

  for (const role of ["admin", "customer", "public"] as const) {
    it(`keeps the validated ${role} wire snapshot`, async () => {
      const source = await readFile(
        join(getSiteGeneratedDir(), "remote-capabilities", "en", `${role}.json`),
        "utf8",
      );
      const catalog = z.array(RemoteToolCapabilitySchema).parse(JSON.parse(source));
      const expected = JSON.stringify(catalog);
      const pending = readCapabilitiesPayload(role, "fixture-version");
      expect(readCapabilitiesPayload(role, "fixture-version")).toBe(pending);
      const actual = await pending;
      expect(catalog.length).toBeGreaterThan(0);
      expect(actual).not.toBeNull();
      expect(createHash("sha256").update(actual ?? "").digest("hex")).toBe(
        createHash("sha256").update(expected).digest("hex"),
      );
    });
  }
});
