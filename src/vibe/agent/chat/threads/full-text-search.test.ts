import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { ThreadStatus } from "../enum";
import { chatPublicBans } from "../moderation/public-ban/db";
import { scopedTranslation as threadMessagesTranslations } from "./[threadId]/messages/search/i18n";
import { scopedTranslation as globalMessagesTranslations } from "./search-messages/i18n";
import type { ThreadSearchGetRequestOutput } from "./search-threads/definition";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const user: JwtPrivatePayloadType = {
  id: randomUUID(),
  leadId: randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const threadId = randomUUID();
const archivedId = randomUUID();
const otherUsersThreadId = randomUUID();
const incognitoId = randomUUID();
const messageId = randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const { t: globalMessagesT } = globalMessagesTranslations.scopedT(defaultLocale);
const { t: threadMessagesT } = threadMessagesTranslations.scopedT(defaultLocale);

mock.module("next-vibe/database", () => ({ db: fixtureDb }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY,
      uncensored_consent_at timestamp, uncensored_consent_version integer,
      public_rules_accepted_at timestamp, public_rules_version integer
    );
    ${looseTable(chatPublicBans)}
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY, user_id uuid, root_folder_id text, status text,
      title text NOT NULL, description text, system_prompt text, search_vector text,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY, thread_id uuid, content text, role text,
      author_id text, error_type text, error_code text,
      search_vector text, metadata jsonb, created_at timestamp DEFAULT now()
    );
  `);
  await pg.query(
    `INSERT INTO chat_threads (id, user_id, root_folder_id, status, title, system_prompt) VALUES
      ($1, $2, 'private', $5, 'Synthetic orchids', 'Tulips'),
      ($3, $6, 'private', $5, 'Other orchids', NULL),
      ($4, $2, 'incognito', $5, 'Private fixture', NULL),
      ($7, $2, 'private', $8, 'Archived orchids', NULL)`,
    [
      threadId,
      user.id,
      otherUsersThreadId,
      incognitoId,
      ThreadStatus.ACTIVE,
      randomUUID(),
      archivedId,
      ThreadStatus.ARCHIVED,
    ],
  );
  await pg.query(
    `INSERT INTO chat_messages (id, thread_id, content, role, search_vector) VALUES
      ($1, $2, 'Orchids bloom in spring', 'user', NULL),
      ($6, $3, 'Orchids from a different account', 'user', NULL),
      ($7, $4, 'Orchids in incognito', 'user', NULL),
      ($5, $2, NULL, 'user', 'orchid')`,
    [
      messageId,
      threadId,
      otherUsersThreadId,
      incognitoId,
      randomUUID(),
      randomUUID(),
      randomUUID(),
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

test("thread search uses source fields and applies ownership and archive filters", async () => {
  const { SearchThreadsRepository } = await import("./search-threads/repository");
  const params: ThreadSearchGetRequestOutput = {
    query: "orchids",
    pagination: { page: 1, limit: 20 },
    sortBy: "relevance",
    includeArchived: false,
  };
  const result = await SearchThreadsRepository.searchThreads(
    user,
    params,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data).toMatchObject({
    totalResults: 1,
    results: [
      { id: threadId, headline: expect.stringContaining("<b>orchids</b>") },
    ],
  });

  const prompt = await SearchThreadsRepository.searchThreads(
    user,
    { ...params, query: "tulips" },
    logger,
    defaultLocale,
  );
  expect(prompt.success && prompt.data).toMatchObject({
    totalResults: 1,
    results: [{ id: threadId }],
  });
});

test("global message search uses source content and applies ownership and incognito filters", async () => {
  const { GlobalMessageSearchRepository } = await import("./search-messages/repository");
  const result = await GlobalMessageSearchRepository.searchMessages(
    { query: "orchid", filters: {}, pagination: { page: 1, limit: 10 } },
    user,
    globalMessagesT,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data).toMatchObject({
    total: 1,
    results: [{ messageId, headline: expect.stringContaining("<b>Orchids</b>") }],
  });
});

test("in-thread message search ranks source content and counts matching messages", async () => {
  const { MessageSearchRepository } = await import("./[threadId]/messages/search/repository");
  const result = await MessageSearchRepository.searchMessages(
    { query: "orchid", pagination: { page: 1, limit: 20 } },
    { threadId },
    user,
    threadMessagesT,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data).toMatchObject({
    totalCount: 1,
    results: [{ id: messageId, headline: expect.stringContaining("<b>Orchids</b>") }],
  });
});

test("a message too varied for one search vector is saved, and search still answers (prod 8Y7Lx2R524Boro2b)", async () => {
  const { messageSearchVector, threadSearchVector, chatMessages, chatThreads } = await import("../db");
  const { cortexNodes, cortexSearchVector } = await import("../../cortex/db");
  await fixtureDb.execute(sql`CREATE INDEX ON chat_messages USING gin ((${messageSearchVector(chatMessages)}))`);
  await fixtureDb.execute(sql`CREATE INDEX ON chat_threads USING gin ((${threadSearchVector(chatThreads)}))`);
  await pg.exec("CREATE TABLE cortex_nodes (id uuid PRIMARY KEY, path text NOT NULL, content text)");
  await fixtureDb.execute(sql`CREATE INDEX ON cortex_nodes USING gin ((${cortexSearchVector(cortexNodes)}))`);
  const words = (count: number): string =>
    Array.from({ length: count }, (_, index) => `w${index.toString(36)}-x${(index * 7).toString(36)}`).join(" ");
  const long = `Magnolias ${words(60_000)}`;
  await expect(pg.query("SELECT to_tsvector('english', $1)", [long])).rejects.toThrow("too long for tsvector");

  const longId = randomUUID();
  await pg.query("INSERT INTO chat_messages (id, thread_id, content, role) VALUES ($1, $2, $3, 'user')", [longId, threadId, long]);
  await pg.query("INSERT INTO chat_messages (id, thread_id, role, metadata) VALUES ($1, $2, 'tool', $3)", [
    randomUUID(),
    threadId,
    { toolCall: { toolName: "fetch-url", result: long.replace("Magnolias", "Page") } },
  ]);
  await pg.query("UPDATE chat_threads SET system_prompt = $2 WHERE id = $1", [threadId, long]);
  await pg.query("INSERT INTO cortex_nodes VALUES ($1, '/documents/long.md', $2)", [randomUUID(), long]);

  const { GlobalMessageSearchRepository } = await import("./search-messages/repository");
  const result = await GlobalMessageSearchRepository.searchMessages(
    { query: "magnolia", filters: {}, pagination: { page: 1, limit: 10 } },
    user,
    globalMessagesT,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data).toMatchObject({ total: 1, results: [{ messageId: longId }] });
});
