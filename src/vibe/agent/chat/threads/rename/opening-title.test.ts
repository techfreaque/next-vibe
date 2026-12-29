/**
 * A chat is recognisable in the list from its first message on, whether or
 * not the model ever calls rename-thread.
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatThreads } from "../../db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../../testing/e2e-seed";
import { ThreadsRepository } from "../repository";
import { OPENING_TITLE_MAX_CHARS, openingTitle } from "./opening-title";

describe("openingTitle", () => {
  it("keeps a short message as it is", () => {
    expect(openingTitle("Which laptop should I buy?", "en-US")).toBe(
      "Which laptop should I buy?",
    );
    expect(openingTitle("-5 degrees, is that cold?", "en-US")).toBe(
      "-5 degrees, is that cold?",
    );
  });

  it("cuts a long message at a word and says so", () => {
    const title = openingTitle(
      "Please review this rental agreement and tell me which clauses are unusual",
      "en-US",
    );
    expect(title).toBe(
      "Please review this rental agreement and tell me which…",
    );
    expect(title.length).toBeLessThanOrEqual(OPENING_TITLE_MAX_CHARS);
  });

  it("cuts text without spaces and never splits an emoji", () => {
    expect(openingTitle("字".repeat(200), "en-US")).toHaveLength(
      OPENING_TITLE_MAX_CHARS,
    );
    expect(openingTitle(`ab${"😀".repeat(200)}`, "en-US")).toBe(
      `ab${"😀".repeat(28)}…`,
    );
  });

  it("takes the first line with words, without its markdown markers", () => {
    expect(
      openingTitle("\n---\n## **Plan**  my   week\nMonday: gym", "en-US"),
    ).toBe("Plan my week");
    expect(openingTitle("- [ ] buy milk", "en-US")).toBe("[ ] buy milk");
  });

  it("falls back to the default title when there are no words", () => {
    expect(openingTitle("", "de-DE")).toBe("Neuer Chat");
    expect(openingTitle(undefined, "en-US")).toBe("New Chat");
    expect(openingTitle("👍", "en-US")).toBe("New Chat");
  });

  it("formats a title when the browser treats replaceAll strings as regex", () => {
    const replaceAll = String.prototype.replaceAll;
    let title: string;
    Object.defineProperty(String.prototype, "replaceAll", {
      value(this: string, pattern: string | RegExp, replacement: string): string {
        return this.replace(
          typeof pattern === "string" ? new RegExp(pattern, "gm") : pattern,
          replacement,
        );
      },
    });
    try {
      title = openingTitle("## **Plan**  my week", "en-US");
    } finally {
      String.prototype.replaceAll = replaceAll;
    }
    expect(title).toBe("Plan my week");
  });
});

describe("a new thread", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  let owner: E2EAccount;

  beforeAll(async () => {
    owner = await createE2EUser(
      `opening-title-${crypto.randomUUID()}@example.invalid`,
    );
  });
  afterAll(async () => {
    await deleteE2EUser(owner);
  });

  const ensure = (
    threadId: string,
    openingText: string,
  ): ReturnType<typeof ThreadsRepository.ensureThread> =>
    ThreadsRepository.ensureThread({
      threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      userId: owner.user.id,
      leadId: owner.user.leadId,
      isIncognito: false,
      logger,
      user: owner.user,
      locale: defaultLocale,
      openingText,
    });

  it("is stored under its opening words and keeps them on the next message", async () => {
    const threadId = crypto.randomUUID();
    const created = await ensure(threadId, "Which laptop should I buy?");
    expect(created).toMatchObject({
      success: true,
      data: { isNew: true, title: "Which laptop should I buy?" },
    });
    const next = await ensure(threadId, "And a cheaper one?");
    expect(next).toMatchObject({
      success: true,
      data: { isNew: false, title: "Which laptop should I buy?" },
    });
    const [row] = await db
      .select({
        title: chatThreads.title,
        description: chatThreads.description,
        titleSetByUser: chatThreads.titleSetByUser,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    // No summary and not the user's choice: the model is still asked for one
    expect(row).toEqual({
      title: "Which laptop should I buy?",
      description: null,
      titleSetByUser: false,
    });
  });
});
