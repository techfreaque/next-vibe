import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { GENERATED_DIR } from "@/env/paths";

import { RemoteToolCapabilitySchema } from "../db";
import {
  normalizePeerCapabilities,
  peerCapabilitiesJsonb,
  readCapabilitiesForPeer,
  readCapabilitiesPayload,
} from "./capabilities-payload";
import { PgDialect } from "drizzle-orm/pg-core";

describe("sync capability payload", () => {
  it("binds validated peer JSON as text for PostgreSQL, including legacy arrays", async () => {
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
      expect(await normalizePeerCapabilities(payload)).toBe(validated);
    }
    const query = new PgDialect().sqlToQuery(peerCapabilitiesJsonb(validated));
    expect(query.sql).toBe("$1::jsonb");
    expect(query.params).toEqual([validated]);
    await expect(normalizePeerCapabilities("[null]")).rejects.toThrow();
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
        join(GENERATED_DIR, "remote-capabilities", "en", `${role}.json`),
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
