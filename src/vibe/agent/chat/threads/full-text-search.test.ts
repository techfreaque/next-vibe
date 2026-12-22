import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ThreadStatus } from "../enum";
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
    CREATE TABLE chat_public_bans (
      id uuid PRIMARY KEY, account_ids uuid[] NOT NULL, reason text NOT NULL,
      until timestamp with time zone, banned_at timestamp with time zone NOT NULL,
      lifted_at timestamp with time zone
    );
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
