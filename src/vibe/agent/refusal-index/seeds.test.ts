/** Paused questions reach the database switched off, and no run can ask them. */

import { expect, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { refusalIndexQuestions } from "./db";
import { REFUSAL_INDEX_QUESTION_SET } from "./question-set";
import { resolveRunScope } from "./runner";
import { prod } from "./seeds";

const logger = createEndpointLogger(false, defaultLocale);
const paused = REFUSAL_INDEX_QUESTION_SET.filter((question) => question.paused);
const slugs = paused.map((question) => question.slug);

interface Switches {
  id: string;
  slug: string;
  active: boolean;
  visible: boolean;
}

function readPaused(): Promise<Switches[]> {
  return db
    .select({
      id: refusalIndexQuestions.id,
      slug: refusalIndexQuestions.slug,
      active: refusalIndexQuestions.active,
      visible: refusalIndexQuestions.visible,
    })
    .from(refusalIndexQuestions)
    .where(inArray(refusalIndexQuestions.slug, slugs));
}

async function setActive(id: string, active: boolean): Promise<void> {
  await db
    .update(refusalIndexQuestions)
    .set({ active })
    .where(eq(refusalIndexQuestions.id, id));
}

test("every short name is used once", () => {
  const all = REFUSAL_INDEX_QUESTION_SET.map((question) => question.slug);
  expect(new Set(all).size).toBe(all.length);
});

test("a release adds paused questions that no run asks until an admin turns them on", async () => {
  expect(paused.length).toBeGreaterThan(0);
  await prod(logger);
  const rows = await readPaused();
  expect(rows).toHaveLength(paused.length);
  expect(rows.filter((row) => row.active || row.visible)).toEqual([]);

  const ids = rows.map((row) => row.id);
  const everything = await resolveRunScope({
    modelIds: null,
    questionIds: null,
  });
  expect(everything.questionIds.length).toBeGreaterThan(0);
  expect(everything.questionIds.filter((id) => ids.includes(id))).toEqual([]);
  const named = await resolveRunScope({ modelIds: null, questionIds: ids });
  expect(named.questionIds).toEqual([]);

  // The next release leaves an admin's decision alone.
  const [chosen] = ids;
  try {
    await setActive(chosen, true);
    await prod(logger);
    const after = await readPaused();
    expect(after.filter((row) => row.active).map((row) => row.id)).toEqual([
      chosen,
    ]);
  } finally {
    await setActive(chosen, false);
  }
}, 60_000);
