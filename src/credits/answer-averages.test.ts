import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import {
  chatModelOptionsPool,
  getListedChatRoute,
} from "next-vibe/agent/ai-stream/models";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { listedTokenPrices } from "next-vibe/agent/models/pricing/token-prices";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import {
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import { PRICE_RAMP } from "@/products/price-ramp";

import { averageUses } from "./answer-averages";
import { createAnswerAverageReader } from "./answer-averages-reader";
import {
  ENOUGH_ANSWERS,
  ENOUGH_FOR_PRICE,
  ENOUGH_PEOPLE,
  measureAnswerAverages,
  measureTokenPrices,
  MIN_ANSWERS,
  MIN_PEOPLE,
  MIN_USUAL_ANSWERS,
  measureUsualAnswers,
} from "./answer-averages-repository";

let pg: PGlite;
// Without a key of a provider no model has a price to measure.
const { openRouter } = envAvailability;
const logger = createEndpointLogger(false, defaultLocale);
// After the last planned markup step, so a new step can't change these tests.
const NOW = new Date("2027-01-20T12:00:00Z");
const BEFORE_STEP = "2026-12-27 12:00:00";
const WEEKS_AGO = "2027-01-05 12:00:00";
const TODAY = "2027-01-19 12:00:00";
const ADMIN = 99;

function id(number: number): string {
  return `00000000-0000-0000-0000-${String(number).padStart(12, "0")}`;
}

type CreditMeta =
  | string
  | number
  | { attempts: { step: number }[]; promptEstimate: { tokens: number } };

let messages = 0;

interface Row {
  model: string;
  person: number;
  credits: number;
  at?: string;
  meta?: Record<string, CreditMeta>;
}

/** A charged chat answer unless `meta` says otherwise. */
async function add({ model, person, credits, at = TODAY, meta }: Row) {
  await pg.query(
    "INSERT INTO credit_transactions (wallet_id, amount, type, model_id, metadata, created_at, balance_after) VALUES ($1, $2, 'enums.transactionType.usage', $3, $4, $5, 0)",
    [
      id(person),
      -credits,
      model,
      JSON.stringify({
        channel: "enums.usageChannel.web",
        messageId: `m${(messages += 1)}`,
        packCreditsUsed: credits,
        ...(meta ?? { turnTiming: 1 }),
      }),
      at,
    ],
  );
}

async function answers(
  model: string,
  count: number,
  people: number,
  row: Partial<Row> = {},
): Promise<void> {
  for (let i = 0; i < count; i++) {
    await add({ model, person: (i % people) + 1, credits: 10, ...row });
  }
}

beforeAll(async () => {
  envAvailability.openRouter = true;
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.exec(`
    INSERT INTO users (id, email, password, private_name, public_name, locale)
      SELECT ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid,
        'person' || i || '@example.com', 'x', 'Person', 'Person', 'en-US'
      FROM generate_series(1, ${ADMIN}) AS i;
    INSERT INTO credit_wallets (id, user_id) SELECT id, id FROM users;
    INSERT INTO user_roles (user_id, role) VALUES ('${id(ADMIN)}', 'enums.userRole.admin');
  `);
});

afterAll(async () => {
  envAvailability.openRouter = openRouter;
  await pg.close();
});

describe("token prices on the ledger", () => {
  it("takes the usual host and leaves out what we pay ourselves", async () => {
    const route = chatModelOptionsPool.find(
      (option) =>
        option.id === getListedChatRoute(option.id, envAvailability)?.id &&
        typeof option.creditCost !== "number",
    );
    const id = route?.id ?? "";
    const listed = listedTokenPrices(
      getListedChatRoute(id, envAvailability) ?? {},
    );
    const charge = async (
      count: number,
      factor: number,
      meta: Record<string, CreditMeta>,
    ): Promise<void> => {
      for (let i = 0; i < count; i++) {
        const inputTokens = 3000 + ((i * 7919) % 20_000);
        const outputTokens = 100 + ((i * 1299) % 3000);
        await add({
          model: id,
          person: (i % 9) + 1,
          credits:
            (factor *
              (inputTokens * listed.read + outputTokens * listed.write)) /
            1e6,
          meta: { turnTiming: 1, inputTokens, outputTokens, ...meta },
        });
      }
    };
    await charge(40, 0.5, { apiProvider: "nano-gpt", upstreamProvider: "a" });
    await charge(25, 3, { apiProvider: "nano-gpt", upstreamProvider: "b" });
    await charge(30, 9, {
      apiProvider: "nano-gpt",
      upstreamProvider: "a",
      shownPriceCarriedUsd: 1,
    });
    const paid = (await measureTokenPrices(NOW))[id];
    expect((paid?.read ?? 0) / listed.read).toBeCloseTo(0.5, 1);
    expect((paid?.write ?? 0) / listed.write).toBeCloseTo(0.5, 1);
  });
});

describe("what an answer really costs", () => {
  it("averages paid chat answers and leaves out everything else", async () => {
    await answers("counted", MIN_ANSWERS, MIN_PEOPLE);
    // Compacting belongs to the answers: one credit more for each.
    await add({
      model: "counted",
      person: 1,
      credits: MIN_ANSWERS,
      meta: { requestType: "compacting" },
    });
    const ignored: Partial<Row>[] = [
      { person: ADMIN },
      { meta: { requestType: "gap-fill-bridge" } },
      { meta: { turnTiming: 1, packCreditsUsed: 0 } },
      { meta: { turnTiming: 1, channel: "enums.usageChannel.api" } },
      { at: "2026-12-20 12:00:00" },
    ];
    for (const row of ignored) {
      await add({ model: "counted", person: 1, credits: 5000, ...row });
    }
    await answers("few-answers", MIN_ANSWERS - 1, MIN_PEOPLE);
    await answers("few-people", MIN_ANSWERS, MIN_PEOPLE - 1);

    const averages = await measureAnswerAverages(NOW);
    expect(Object.keys(averages)).toEqual(["counted"]);
    expect(averages["counted"]).toBeCloseTo(11, 6);
  });

  it("takes older charges at today's markup", async () => {
    const [first] = PRICE_RAMP.steps;
    await answers("older", MIN_ANSWERS, MIN_PEOPLE, { at: BEFORE_STEP });
    await answers("older-openrouter", MIN_ANSWERS, MIN_PEOPLE, {
      at: BEFORE_STEP,
      meta: { turnTiming: 1, apiProvider: "openrouter" },
    });
    const averages = await measureAnswerAverages(NOW);
    expect(averages["older"]).toBeCloseTo(
      (10 * (1 + STANDARD_MARKUP_PERCENTAGE)) /
        (1 + (first?.standardMarkup ?? 0)),
      6,
    );
    expect(averages["older-openrouter"]).toBeCloseTo(
      (10 * (1 + OPENROUTER_MARKUP_PERCENTAGE)) /
        (1 + (first?.openrouterMarkup ?? 0)),
      6,
    );
  });

  it("follows a changed price without anybody touching a date", async () => {
    // 10 credits an answer until the supplier asks for more, then 15.
    await answers("repriced", ENOUGH_ANSWERS, ENOUGH_PEOPLE, { at: WEEKS_AGO });
    expect((await measureAnswerAverages(NOW))["repriced"]).toBeCloseTo(10, 6);

    const afterChange = { credits: 15, at: TODAY };
    await answers("repriced", ENOUGH_ANSWERS / 2, ENOUGH_PEOPLE, afterChange);
    expect((await measureAnswerAverages(NOW))["repriced"]).toBeCloseTo(12.5, 6);

    await answers("repriced", ENOUGH_ANSWERS / 2, ENOUGH_PEOPLE, afterChange);
    expect((await measureAnswerAverages(NOW))["repriced"]).toBeCloseTo(15, 6);
  });

  it("goes further back until enough people are counted", async () => {
    await answers("one-fan", ENOUGH_ANSWERS, 1);
    await answers("one-fan", ENOUGH_PEOPLE, ENOUGH_PEOPLE, { at: WEEKS_AGO });
    expect((await measureAnswerAverages(NOW))["one-fan"]).toBeCloseTo(10, 6);
  });

  it("takes the middle of what people pay and keeps the kinds apart", async () => {
    const turn = (step: number, tokens: number) => ({
      turnTiming: {
        attempts: [{ step: 0 }, { step }],
        promptEstimate: { tokens },
      },
      packCreditsUsed: 0,
    });
    const kinds: [number, number, number][] = [
      [2, 0, 10_000],
      [6, 0, 50_000],
      [9, 3, 10_000],
    ];
    for (const [credits, step, tokens] of kinds) {
      await answers("middle", 40, 20, {
        credits,
        // Free credits are charged less than the price of a paid answer.
        meta: { ...turn(step, tokens), cost: credits },
      });
    }
    // One answer that two wallets paid together, and one that nobody may see.
    for (const person of [1, 2]) {
      await add({
        model: "middle",
        person,
        credits: 500,
        meta: { ...turn(0, 10_000), cost: 1000, messageId: "shared" },
      });
    }
    await answers("one-person", MIN_USUAL_ANSWERS, 1, {
      meta: turn(0, 10_000),
    });
    const { models } = await measureUsualAnswers(NOW);
    expect(models["middle"]).toEqual({
      usual: 6,
      short: 2,
      long: 6,
      tools: 9,
    });
    expect(models["one-person"]).toBeUndefined();
  });

  // Production, 2026-12-28: 276 answers of two people made "Smart & cheap"
  // show 0.0059 credits while everybody else paid about 0.07.
  it("is not moved by a flood of tiny answers of two people", async () => {
    const paid = [0.055, 0.068, 0.09];
    for (let person = 3; person < 23; person++) {
      for (const credits of paid) {
        await add({ model: "flooded", person, credits });
      }
    }
    const price = async (): Promise<number | undefined> =>
      (await measureUsualAnswers(NOW)).models["flooded"]?.usual;
    expect(await price()).toBe(0.068);
    await answers("flooded", 276, 2, { credits: 0.0057 });
    expect(await price()).toBe(0.068);
  });

  it("is not moved by two people who write long chats all day", async () => {
    await answers("long-chats", 20, 20, { credits: 1 });
    await answers("long-chats", 60, 2, { credits: 5 });
    const { models } = await measureUsualAnswers(NOW);
    expect(models["long-chats"]?.usual).toBe(1);
  });

  it("lies in the middle of what people pay", async () => {
    // Person 1 to 21 pays 1 to 21 for the middle one of three answers.
    for (let person = 1; person <= 21; person++) {
      for (const credits of [person / 10, person, person * 10]) {
        await add({ model: "spread", person, credits });
      }
    }
    const { models } = await measureUsualAnswers(NOW);
    expect(models["spread"]?.usual).toBe(11);
  });

  it("drops an old price once enough new answers are there", async () => {
    await answers("new-host", 500, 50, { credits: 1, at: WEEKS_AGO });
    await answers("new-host", ENOUGH_FOR_PRICE, 20, { credits: 3 });
    const { models } = await measureUsualAnswers(NOW);
    expect(models["new-host"]?.usual).toBe(3);
  });

  it("knows today's markup as a step of the price history", () => {
    expect(
      PRICE_RAMP.steps.map(({ standardMarkup }) => standardMarkup),
    ).toContain(STANDARD_MARKUP_PERCENTAGE);
  });

  it("measures once for everyone and says nothing when it can't", async () => {
    let calls = 0;
    const read = createAnswerAverageReader(async () => {
      calls += 1;
      return { model: 2 };
    });
    expect(await Promise.all([read(logger), read(logger)])).toEqual([
      { model: 2 },
      { model: 2 },
    ]);
    await read(logger);
    expect(calls).toBe(1);

    const broken = createAnswerAverageReader(async () =>
      Promise.reject(new Error("no database")),
    );
    expect(await broken(logger)).toBeNull();
    const slow = createAnswerAverageReader(
      () => new Promise(() => undefined),
      10,
    );
    expect(await slow(logger)).toBeNull();
  });

  it("rounds a month down to a number a person would say", () => {
    expect(averageUses(800, 7.55)).toBe(100);
    expect(averageUses(800, 9.98)).toBe(80);
    expect(averageUses(800, 0.95)).toBe(840);
    expect(averageUses(20, 2.7)).toBe(7);
    expect(averageUses(20, 31)).toBe(0.6);
  });
});
