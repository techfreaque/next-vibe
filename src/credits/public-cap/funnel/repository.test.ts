import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import { publicCapEvents } from "../db";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

void mock.module("next-vibe/database", () => ({ db }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE public_cap_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      kind text NOT NULL,
      lead_id text,
      ip_hash text,
      model text,
      cost numeric NOT NULL DEFAULT 0,
      spend_today numeric NOT NULL DEFAULT 0,
      cap_amount numeric NOT NULL DEFAULT 0,
      hits integer NOT NULL DEFAULT 1,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);
});

afterAll(async () => {
  await pg.close();
});

it("records retried funnel analytics once per visitor and event kind", async () => {
  const { FreeTierFunnelRepository } = await import("./repository");
  const visitor = {
    isPublic: true,
    leadId: "test-visitor",
    roles: [],
  } satisfies JWTPublicPayloadType;
  const event = {
    metric: "shown",
    stage: "prompt",
    prompt: "signup",
  } as const;
  const clientEventId = crypto.randomUUID();
  const results = await Promise.all([
    FreeTierFunnelRepository.record({ ...event, clientEventId }, visitor, logger, t),
    FreeTierFunnelRepository.record({ ...event, clientEventId }, visitor, logger, t),
    FreeTierFunnelRepository.record(
      { ...event, clientEventId: clientEventId.toUpperCase() },
      visitor,
      logger,
      t,
    ),
    FreeTierFunnelRepository.record(
      { ...event, metric: "clicked", clientEventId },
      visitor,
      logger,
      t,
    ),
    FreeTierFunnelRepository.record(
      { ...event, clientEventId },
      { ...visitor, leadId: "other-visitor" },
      logger,
      t,
    ),
    FreeTierFunnelRepository.record(event, visitor, logger, t),
    FreeTierFunnelRepository.record(event, visitor, logger, t),
  ]);
  expect(results.every((result) => result.success)).toBe(true);
  const rows = await db.select().from(publicCapEvents);
  expect(rows).toHaveLength(5);
  expect(rows.filter((row) => row.leadId === visitor.leadId)).toHaveLength(4);
  expect(rows.filter((row) => row.kind === "funnel:clicked:prompt:signup")).toHaveLength(1);
});
