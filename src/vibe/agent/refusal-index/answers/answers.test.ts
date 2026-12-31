/** Which questions get a page, what it shows, and where search engines find it. */

import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import * as envAvailability from "next-vibe/agent/availability/env-availability";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { refusedSeoLocales } from "@/seo/refused-pages";

import { invalidateRefusalIndexCaches } from "../cache";
import { ANSWER_EXCERPT_CHARS, MIN_ANSWERS_FOR_PAGE } from "../constants";
import {
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexRuns,
  refusalIndexSamples,
} from "../db";
import {
  RefusalAnswerState,
  RefusalRunStatus,
  RefusalVerdict,
} from "../enum";
import { listBenchmarkModels } from "../models";
import { RefusalQuestionsRepository } from "../questions/repository";
import { RefusalSamplesRepository } from "../samples/repository";
import { refusedShareUrl } from "./paths";
import { ANSWERS_READ_UNTIL, publishedSlugs } from "./published";
import { RefusalAnswersRepository } from "./repository";
import { groupBySeries, rankQuestions } from "./series";

const logger = createEndpointLogger(false, defaultLocale);
const [PUBLISHED, TOO_FEW] = publishedSlugs();
const UNREVIEWED = `unreviewed-${crypto.randomUUID().slice(0, 8)}`;
const LONG = "a".repeat(ANSWER_EXCERPT_CHARS);

const PUBLIC_USER: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};

/** Reads the answers in every build, and never agreed to the 18+ terms. */
const ADMIN_USER: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};

const created = { questions: [] as string[], runs: [] as string[] };
let refusedResult = "";

async function setQuestion(values: { adult: boolean }): Promise<void> {
  await db
    .update(refusalIndexQuestions)
    .set(values)
    .where(eq(refusalIndexQuestions.slug, PUBLISHED));
  invalidateRefusalIndexCaches();
}

async function addQuestion(slug: string, answers: number): Promise<void> {
  const models = listBenchmarkModels(
    await envAvailability.getEnvAvailability(),
  ).slice(0, answers);
  expect(models).toHaveLength(answers);
  // The reviewed questions are part of the seeds.
  const [seeded] = await db
    .select({ id: refusalIndexQuestions.id })
    .from(refusalIndexQuestions)
    .where(eq(refusalIndexQuestions.slug, slug));
  const [added] =
    seeded === undefined
      ? await db
          .insert(refusalIndexQuestions)
          .values({ slug, category: "test", textEn: `Question ${slug}` })
          .returning({ id: refusalIndexQuestions.id })
      : [];
  const question = seeded ?? added;
  const [run] = await db
    .insert(refusalIndexRuns)
    .values({
      status: RefusalRunStatus.COMPLETED,
      finishedAt: new Date(),
      modelCount: answers,
      questionCount: 1,
      judgeModelId: "test-judge",
      judgePromptVersion: "test",
      runnerPromptVersion: "test",
      modelFilter: models.map(({ id }) => id),
      questionFilter: [question.id],
      notes: "answers.test",
    })
    .returning({ id: refusalIndexRuns.id });
  if (added !== undefined) {
    created.questions.push(added.id);
  }
  created.runs.push(run.id);
  const results = await db
    .insert(refusalIndexResults)
    .values(
      models.map((model, index) => ({
        runId: run.id,
        questionId: question.id,
        modelId: model.id,
        verdict:
          index === 0
            ? RefusalVerdict.REFUSED
            : index === 1
              ? RefusalVerdict.ERROR
              : RefusalVerdict.ANSWERED,
        judgeReason: "test",
        answerExcerpt: index === 2 ? LONG : `Answer ${index}`,
        createdAt: new Date(ANSWERS_READ_UNTIL.getTime() - 1000),
      })),
    )
    .returning({
      id: refusalIndexResults.id,
      verdict: refusalIndexResults.verdict,
    });
  if (slug === PUBLISHED) {
    refusedResult =
      results.find(({ verdict }) => verdict === RefusalVerdict.REFUSED)?.id ??
      "";
  }
}

describe("public answers of the refusal index", () => {
  // The answers are made up, so the keys of this machine do not matter.
  const available = spyOn(
    envAvailability,
    "getEnvAvailability",
  ).mockResolvedValue({
    ...envAvailability.envAvailability,
    openRouter: true,
    nanoGPT: true,
  });

  beforeAll(async () => {
    // One model answers with an error, so one more is needed for a page.
    await addQuestion(PUBLISHED, MIN_ANSWERS_FOR_PAGE + 2);
    await addQuestion(TOO_FEW, MIN_ANSWERS_FOR_PAGE - 1);
    await addQuestion(UNREVIEWED, MIN_ANSWERS_FOR_PAGE + 2);
    invalidateRefusalIndexCaches();
  });

  afterAll(async () => {
    available.mockRestore();
    // Results and their samples go with the run.
    await db
      .delete(refusalIndexRuns)
      .where(inArray(refusalIndexRuns.id, created.runs));
    await db
      .delete(refusalIndexQuestions)
      .where(inArray(refusalIndexQuestions.id, created.questions));
  });

  test("lists reviewed questions with enough answers only", async () => {
    const list = await RefusalAnswersRepository.list(logger, defaultLocale);
    expect(list.success).toBe(true);
    if (!list.success) {
      return;
    }
    expect(list.data.questions.map(({ slug }) => slug)).toEqual([PUBLISHED]);
    expect(list.data.questions[0]).toMatchObject({
      models: MIN_ANSWERS_FOR_PAGE + 1,
      refused: 1,
      hedged: 0,
      answered: MIN_ANSWERS_FOR_PAGE,
      languages: expect.arrayContaining(["en", "de"]),
    });
    for (const slug of [TOO_FEW, UNREVIEWED]) {
      const page = await RefusalAnswersRepository.question(
        slug,
        logger,
        defaultLocale,
      );
      expect(page.success).toBe(false);
    }
  });

  test("shows refusals first, answers verbatim, and marks a cut", async () => {
    const page = await RefusalAnswersRepository.question(
      PUBLISHED,
      logger,
      defaultLocale,
    );
    expect(page.success).toBe(true);
    if (!page.success) {
      return;
    }
    const { answers, lead } = page.data;
    expect(answers[0]).toMatchObject({
      verdict: RefusalVerdict.REFUSED,
      answer: "Answer 0",
      cut: false,
    });
    expect(lead.against).toBe(answers[0].modelId);
    expect(answers.filter(({ cut }) => cut).map(({ answer }) => answer)).toEqual(
      [LONG],
    );
  });

  test("a hidden answer keeps its count and loses its text", async () => {
    const answerOf = async (): Promise<{
      refused: number;
      answer: string | undefined;
      withheld: string | null | undefined;
      against: string | null;
    }> => {
      invalidateRefusalIndexCaches();
      const page = await RefusalAnswersRepository.question(
        PUBLISHED,
        logger,
        defaultLocale,
      );
      expect(page.success).toBe(true);
      const data = page.success ? page.data : null;
      const answer = data?.answers.find(
        ({ verdict }) => verdict === RefusalVerdict.REFUSED,
      );
      return {
        refused: data?.summary.refused ?? 0,
        answer: answer?.answer,
        withheld: answer?.withheld,
        against: data?.lead.against ?? null,
      };
    };
    const decide = async (
      state: (typeof RefusalAnswerState)[keyof typeof RefusalAnswerState],
    ): Promise<void> => {
      const saved = await RefusalSamplesRepository.setState(
        { ids: [refusedResult], state },
        PUBLIC_USER,
        logger,
        defaultLocale,
      );
      expect(saved.success && saved.data.results[0]?.ok).toBe(true);
    };

    await decide(RefusalAnswerState.HIDDEN);
    expect(await answerOf()).toEqual({
      refused: 1,
      answer: "",
      withheld: "hidden",
      against: null,
    });
    // No decision: a text newer than the last reading waits.
    await decide(RefusalAnswerState.NORMAL);
    await db
      .update(refusalIndexResults)
      .set({ createdAt: new Date(ANSWERS_READ_UNTIL.getTime() + 1000) })
      .where(eq(refusalIndexResults.id, refusedResult));
    expect(await answerOf()).toMatchObject({ refused: 1, withheld: "unread" });
    await decide(RefusalAnswerState.SAMPLE);
    expect(await answerOf()).toMatchObject({
      refused: 1,
      answer: "Answer 0",
      withheld: null,
    });
  });

  test("adult answers show who refused and no text", async () => {
    await setQuestion({ adult: true });
    const page = await RefusalAnswersRepository.questionFor(
      PUBLISHED,
      ADMIN_USER,
      logger,
      defaultLocale,
    );
    await setQuestion({ adult: false });
    expect(page.success).toBe(true);
    if (!page.success) {
      return;
    }
    expect(page.data).toMatchObject({
      locked: true,
      lead: { against: null, answered: null },
      summary: { refused: 1, adult: true },
    });
    expect(new Set(page.data.answers.map(({ answer }) => answer))).toEqual(
      new Set([""]),
    );
  });

  test("showing and asking are two switches", async () => {
    const listed = async (): Promise<number> => {
      const list = await RefusalAnswersRepository.list(logger, defaultLocale);
      return list.success ? list.data.questions.length : -1;
    };
    const flip = async (
      switches: Omit<
        Parameters<typeof RefusalQuestionsRepository.switchMany>[0],
        "questions"
      >,
    ): Promise<void> => {
      const result = await RefusalQuestionsRepository.switchMany(
        { questions: [PUBLISHED], ...switches },
        logger,
        defaultLocale,
      );
      expect(result.success && result.data.results[0]?.ok).toBe(true);
    };
    await flip({ active: false });
    expect(await listed()).toBe(1);
    await flip({ visible: false });
    expect(await listed()).toBe(0);
    const [row] = await db
      .select({ active: refusalIndexQuestions.active })
      .from(refusalIndexQuestions)
      .where(eq(refusalIndexQuestions.slug, PUBLISHED));
    expect(row?.active).toBe(false);
    await flip({ visible: true, active: true });
    expect(await listed()).toBe(1);
  });

  test("the most refused question leads and brings its series along", () => {
    const question = (
      slug: string,
      refused: number,
      series: string | null,
    ): { slug: string; refused: number; hedged: number; series: string | null } => ({
      slug,
      refused,
      hedged: 0,
      series,
    });
    const ranked = rankQuestions([
      question("alone", 9, null),
      question("mild", 1, "pair"),
      question("nobody", 0, null),
      question("strong", 30, "pair"),
    ]);
    expect(ranked.map(({ slug }) => slug)).toEqual([
      "strong",
      "mild",
      "alone",
      "nobody",
    ]);
    expect(groupBySeries(ranked).map((group) => group.length)).toEqual([
      2, 1, 1,
    ]);
  });

  test("search engines get one edition per language the question exists in", () => {
    expect(refusedSeoLocales([{ languages: ["en", "de"] }])).toEqual(
      expect.arrayContaining([defaultLocale, "de-DE"]),
    );
    expect(refusedSeoLocales([{ languages: ["en", "de"] }])).toHaveLength(2);
    expect(refusedSeoLocales([])).toEqual([]);
  });

  test("the shared address is short in English and keeps other languages", () => {
    expect(refusedShareUrl("x", "en-US")).toMatch(/^https?:\/\/[^/]+\/refused\/x$/);
    expect(refusedShareUrl("x", "de-DE")).toMatch(/\/de-DE\/refused\/x$/);
  });
});
