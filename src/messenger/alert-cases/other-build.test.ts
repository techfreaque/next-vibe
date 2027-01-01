import "server-only";

import { afterEach, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";

import type {
  PlatformMailInput,
  PlatformMailResult,
} from "../system-mailbox/platform-send";
import { alertCases } from "./db";
import { scopedTranslation } from "./i18n";
import { AlertCasesRepository } from "./repository";

const KEY = `other-build-${crypto.randomUUID()}`;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const realDeps = AlertCasesRepository.deps;

beforeAll(async () => {
  await pgliteReady;
});

afterEach(async () => {
  AlertCasesRepository.deps = realDeps;
  await db.delete(alertCases).where(eq(alertCases.caseKey, KEY));
});

// Release of 2027-01-01: the new node opened a case, the old one failed on it.
it("leaves a case of a newer build's kind open and unsent", async () => {
  const id = crypto.randomUUID();
  await db.execute(
    sql`INSERT INTO alert_cases (id, kind, case_key, severity, causes, facts, opened_at, seen_at)
        VALUES (${id}, 'enums.kind.ofNewerBuild', ${KEY}, 1, '[]', '{}', now(), now())`,
  );
  await db.execute(
    sql`INSERT INTO alert_case_events (case_id, event, facts, at)
        VALUES (${id}, 'enums.event.opened', '{}', now())`,
  );
  const send = mock(
    async (mail: PlatformMailInput): Promise<PlatformMailResult> => ({
      ok: false,
      detail: mail.subject,
    }),
  );
  AlertCasesRepository.deps = { mails: () => true, send };
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    expect((await AlertCasesRepository.check(logger, t)).success).toBe(true);
    const list = await AlertCasesRepository.list(
      { id, limit: 50 },
      defaultLocale,
      logger,
      t,
    );
    expect(list.success && list.data.cases).toEqual([]);
    // A check also works on what others left waiting: only this case counts.
    expect(
      errors.mock.calls.filter((call) => JSON.stringify(call).includes(id)),
    ).toEqual([]);
  } finally {
    errors.mockRestore();
  }
  expect(
    send.mock.calls.filter(
      ([mail]) => mail.templateId === "alert-enums.kind.ofNewerBuild",
    ),
  ).toEqual([]);
  const { rows } = await db.execute<{ open: boolean; unsent: boolean }>(
    sql`SELECT c.solved_at IS NULL AS open, e.mailed_at IS NULL AS unsent
        FROM alert_cases c JOIN alert_case_events e ON e.case_id = c.id WHERE c.id = ${id}`,
  );
  expect(rows).toEqual([{ open: true, unsent: true }]);
});
