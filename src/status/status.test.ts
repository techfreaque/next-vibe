import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Public status page (r1440): the pure day and state rules, and the probe,
 * report and incident flow on isolated PGlite with the real migration SQL
 * for the status tables.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  ComponentState,
  IncidentImpact,
  IncidentState,
  StatusComponent,
} from "./enum";
import {
  aiChatState,
  buildHistory,
  currentState,
  databaseState,
  expectedPlatformSlots,
  overallState,
} from "./model";
import { StatusRepository } from "./repository";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;
const admin = crypto.randomUUID();

describe("status rules, pure", () => {
  const now = new Date("2026-12-11T12:05:00.000Z");

  it("counts missing platform probes as downtime from the first probe on", () => {
    const first = new Date("2026-12-10T00:00:00.000Z");
    expect(expectedPlatformSlots("2026-12-10", first, now)).toBe(144);
    expect(expectedPlatformSlots("2026-12-11", first, now)).toBe(72);
    expect(expectedPlatformSlots("2026-12-09", first, now)).toBe(0);
    const [platform] = buildHistory({
      components: [StatusComponent.PLATFORM],
      samples: [
        {
          component: StatusComponent.PLATFORM,
          date: "2026-12-10",
          slots: 130,
          downSlots: 0,
          degradedSlots: 0,
        },
        {
          component: StatusComponent.PLATFORM,
          date: "2026-12-11",
          slots: 72,
          downSlots: 0,
          degradedSlots: 0,
        },
      ],
      firstCheckAt: first,
      now,
      days: 3,
    });
    expect(platform?.days.map((day) => day.state)).toEqual([
      ComponentState.NO_DATA,
      ComponentState.DOWN,
      ComponentState.OPERATIONAL,
    ]);
    expect(platform?.days[1]?.uptime).toBe(90.28);
    expect(platform?.uptime).toBe(93.52);
  });

  it("judges AI chat and database probes by thresholds", () => {
    expect(aiChatState(3, 1)).toBeNull();
    expect(aiChatState(20, 1)).toBe(ComponentState.OPERATIONAL);
    expect(aiChatState(6, 3)).toBe(ComponentState.DEGRADED);
    expect(aiChatState(1, 9)).toBe(ComponentState.DOWN);
    expect(databaseState(null)).toBe(ComponentState.DOWN);
    expect(databaseState(2000)).toBe(ComponentState.DEGRADED);
    expect(databaseState(12)).toBe(ComponentState.OPERATIONAL);
  });

  it("lets incidents raise a component; maintenance explains a failure", () => {
    const major = {
      impact: IncidentImpact.MAJOR,
      components: [StatusComponent.AI_CHAT],
    };
    const maintenance = {
      impact: IncidentImpact.MAINTENANCE,
      components: [StatusComponent.DATABASE],
    };
    expect(
      currentState(StatusComponent.AI_CHAT, ComponentState.OPERATIONAL, [
        major,
      ]),
    ).toBe(ComponentState.DOWN);
    expect(
      currentState(StatusComponent.DATABASE, ComponentState.DOWN, [
        maintenance,
      ]),
    ).toBe(ComponentState.MAINTENANCE);
    expect(
      currentState(StatusComponent.PLATFORM, ComponentState.OPERATIONAL, [
        major,
      ]),
    ).toBe(ComponentState.OPERATIONAL);
    expect(
      overallState([ComponentState.NO_DATA, ComponentState.OPERATIONAL]),
    ).toBe(ComponentState.OPERATIONAL);
  });
});

describe("status repository on PGlite", () => {
  beforeAll(async () => {
    await pg.exec(`
      CREATE TABLE users (id uuid PRIMARY KEY);
      CREATE TABLE chat_messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        role text NOT NULL,
        error_type text,
        created_at timestamp DEFAULT now() NOT NULL
      );
    `);
    await pg.query("INSERT INTO users (id) VALUES ($1)", [admin]);
    await applyTestMigrationStatements(
      pg,
      "20261211183258_ticket_assignee_status_intercompany",
      (statement) =>
        /"status_(checks|incidents|incident_updates)"/u.test(statement),
    );
    // Ten assistant turns and one provider failure in the AI window.
    for (let index = 0; index < 10; index += 1) {
      await pg.query("INSERT INTO chat_messages (role) VALUES ('assistant')");
    }
    await pg.query(
      "INSERT INTO chat_messages (role, error_type) VALUES ('error', 'STREAM_ERROR')",
    );
  });

  afterAll(async () => {
    await pg.close();
  });

  it("a dry-run probe saves nothing; a real probe stores every component", async () => {
    const dry = await StatusRepository.probe({ dryRun: true }, logger, locale);
    expect(dry.success).toBe(true);
    const count = async (): Promise<number> =>
      Number(
        (
          await pg.query<{ n: string }>(
            "SELECT count(*) AS n FROM status_checks",
          )
        ).rows[0]?.n,
      );
    expect(await count()).toBe(0);
    const probe = await StatusRepository.probe(
      { dryRun: false },
      logger,
      locale,
    );
    expect(probe.success).toBe(true);
    if (!probe.success) {
      return;
    }
    expect(probe.data.saved).toBe(true);
    expect(
      probe.data.checks.map((check) => check.component).toSorted(),
    ).toEqual(
      [
        StatusComponent.AI_CHAT,
        StatusComponent.DATABASE,
        StatusComponent.PLATFORM,
      ].toSorted(),
    );
    expect(await count()).toBe(3);
  });

  it("an incident turns its component down on the page until resolved", async () => {
    const created = await StatusRepository.createIncident(
      {
        title: "AI answers fail",
        impact: IncidentImpact.MAJOR,
        components: [StatusComponent.AI_CHAT, StatusComponent.AI_CHAT],
        state: IncidentState.INVESTIGATING,
        message: "Most answers stop early.",
      },
      admin,
      logger,
      locale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.savedState).toBe(IncidentState.INVESTIGATING);

    const during = await StatusRepository.report(logger, locale);
    expect(during.success).toBe(true);
    if (!during.success) {
      return;
    }
    const ai = during.data.components.find(
      (row) => row.component === StatusComponent.AI_CHAT,
    );
    expect(ai?.state).toBe(ComponentState.DOWN);
    expect(during.data.overall).toBe(ComponentState.DOWN);
    expect(during.data.incidents[0]?.components).toEqual([
      StatusComponent.AI_CHAT,
    ]);

    const resolved = await StatusRepository.updateIncident(
      { state: IncidentState.RESOLVED, message: "Fixed." },
      { incidentId: created.data.id },
      admin,
      logger,
      locale,
    );
    expect(resolved.success).toBe(true);
    if (resolved.success) {
      expect(resolved.data.incident.updates.length).toBe(2);
      expect(resolved.data.incident.resolvedAt).not.toBeNull();
    }
    const after = await StatusRepository.report(logger, locale);
    expect(after.success).toBe(true);
    if (after.success) {
      expect(after.data.overall).toBe(ComponentState.OPERATIONAL);
      const day = after.data.components[0]?.days.at(-1);
      expect(day?.state).toBe(ComponentState.OPERATIONAL);
    }
  });

  it("future maintenance is saved as scheduled", async () => {
    const created = await StatusRepository.createIncident(
      {
        title: "Database upgrade",
        impact: IncidentImpact.MAINTENANCE,
        components: [StatusComponent.DATABASE],
        state: IncidentState.INVESTIGATING,
        message: "Short read-only window.",
        startsAt: new Date(Date.now() + 86_400_000),
      },
      admin,
      logger,
      locale,
    );
    expect(created.success).toBe(true);
    if (created.success) {
      expect(created.data.savedState).toBe(IncidentState.SCHEDULED);
    }
  });

  it("updating a missing incident is not found", async () => {
    const missing = await StatusRepository.updateIncident(
      { state: IncidentState.RESOLVED, message: "x" },
      { incidentId: crypto.randomUUID() },
      admin,
      logger,
      locale,
    );
    expect(missing.success).toBe(false);
  });
});
