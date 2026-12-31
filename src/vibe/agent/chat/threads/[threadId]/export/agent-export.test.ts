import "server-only";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { TOOL_RESULT_MAX_CHARS } from "../../../../ai-stream/repository/context/tool-result-bound";
import { chatMessages, chatThreads } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import { ThreadExportRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const threadId = crypto.randomUUID();
const longText = "a long chat ".repeat(TOOL_RESULT_MAX_CHARS / 10).trim();
let owner: TestUser;

function exportAs(platform: Platform, download?: "json" | "markdown") {
  return ThreadExportRepository.exportResponse({
    threadId,
    user: owner.user,
    locale: defaultLocale,
    logger,
    download,
    format: undefined,
    platform,
  });
}

describe("export of a long chat", () => {
  beforeAll(async () => {
    const created = await createTestUser(
      `thread-export-${threadId}@example.com`,
    );
    if (!created.success) {
      expect.unreachable("seed failed");
      return;
    }
    owner = created.data;
    await db.insert(chatThreads).values({
      id: threadId,
      userId: owner.user.id,
      leadId: owner.user.leadId,
      title: "Long chat",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values({
      threadId,
      role: ChatMessageRole.USER,
      content: longText,
      authorId: owner.user.id,
    });
  });

  afterAll(async () => {
    await deleteTestUser(owner.user.id);
  });

  it("gives an agent the file links instead of the text", async () => {
    const result = await exportAs(Platform.AI);
    expect(result).toMatchObject({
      success: true,
      data: {
        messageCount: 1,
        json: "",
        markdown: "",
        jsonUrl: `/api/${defaultLocale}/vibe/agent/chat/threads/${threadId}/export?download=json`,
        markdownUrl: `/api/${defaultLocale}/vibe/agent/chat/threads/${threadId}/export?download=markdown`,
      },
    });
  });

  it("still gives a page the text", async () => {
    const result = await exportAs(Platform.NEXT_PAGE);
    expect(JSON.stringify(result)).toContain(longText);
  });

  it("delivers the whole chat behind the link", async () => {
    const result = await exportAs(Platform.NEXT_API, "markdown");
    if (!("response" in result)) {
      expect.unreachable("no file");
      return;
    }
    expect(await result.response.text()).toContain(longText);
  });
});
