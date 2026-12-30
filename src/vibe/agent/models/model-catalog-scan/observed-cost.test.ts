import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatMessageRole } from "../../chat/enum";
import { ApiProvider } from "../models";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

afterAll(async () => {
  await pg.close();
});

it("keeps the newest single-route assistant samples and tolerates historical metadata", async () => {
  const { loadObservedCostSamples } = await import("./repository");
  await pg.exec(`
    CREATE TABLE chat_messages (
      model text, role text, created_at timestamp NOT NULL, metadata jsonb
    )
  `);
  const attempt = {
    apiProvider: ApiProvider.NANO_GPT,
    providerModel: "example/model",
  };
  const step = { attempts: [attempt] };
  const common = { creditCost: 1.25, promptTokens: 100 };
  const entries = [
    { ...common, turnTiming: { steps: [step] } },
    {
      ...common,
      promptTokens: "100",
      completionTokens: 20,
      cachedInputTokens: 10,
      cacheWriteTokens: 5,
      turnTiming: { steps: [step] },
      extra: "unrelated".repeat(12_000),
    },
    { ...common, turnTiming: { steps: [step, step] } },
    { ...common, turnTiming: { steps: [{ attempts: [attempt, attempt] }] } },
    { ...common, turnTiming: { steps: { 0: step } } },
    { ...common, turnTiming: { steps: [{ attempts: { 0: attempt } }] } },
    { ...common, turnTiming: { steps: [{ attempts: [{}] }] } },
    { ...common, turnTiming: { steps: [] } },
    common,
    { promptTokens: 100, turnTiming: { steps: [step] } },
  ];
  for (const [index, entry] of entries.entries()) {
    await pg.query(
      `INSERT INTO chat_messages VALUES ($1, $2, $3, $4)`,
      [
        `fixture-${index}`,
        ChatMessageRole.ASSISTANT,
        new Date(Date.UTC(2026, 11, 29, 0, index)).toISOString(),
        JSON.stringify(entry),
      ],
    );
  }
  const samples = await loadObservedCostSamples(
    new Date("2026-12-30T00:00:00Z"),
    createEndpointLogger(false, defaultLocale),
  );
  expect(samples).toEqual([
    {
      ...attempt,
      modelId: "fixture-1",
      promptTokens: 0,
      completionTokens: 20,
      cachedInputTokens: 10,
      cacheWriteTokens: 5,
      creditCost: 1.25,
    },
    {
      ...attempt,
      modelId: "fixture-0",
      promptTokens: 100,
      completionTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      creditCost: 1.25,
    },
  ]);
});
