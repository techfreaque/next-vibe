import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import { chatMessages } from "../../db";
import { ChatMessageRole } from "../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedThread,
  signInAs,
} from "../../testing/e2e-seed";
import definition from "./definition";

describe("E2E: thread media", () => {
  const e2e = useE2E("agent/chat/threads/media");

  e2e.it(
    "filters generated files and loads the next cursor in the widget",
    async ({ open, page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const owner = await createE2EUser(uniqueEmail("thread-media"));
      cleanup(() => deleteE2EUser(owner));
      const threadId = await seedThread(owner, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Media widget test",
      });
      const imageUrl = "https://example.com/media/amber-lighthouse.png";
      await db.insert(chatMessages).values([
        {
          threadId,
          role: ChatMessageRole.TOOL,
          createdAt: new Date("2026-02-01T10:00:00Z"),
          metadata: {
            toolCall: {
              toolCallId: "image",
              toolName: IMAGE_GEN_ALIAS,
              args: { prompt: "Amber lighthouse", model: "z-image-base" },
              result: { imageUrl },
            },
          },
        },
        {
          threadId,
          role: ChatMessageRole.TOOL,
          createdAt: new Date("2026-02-01T10:00:01Z"),
          metadata: {
            toolCall: {
              toolCallId: "video",
              toolName: VIDEO_GEN_ALIAS,
              args: { prompt: "Waves at dusk" },
              result: { videoUrl: "https://example.com/media/waves.mp4" },
            },
          },
        },
      ]);
      await signInAs({ context, baseUrl, loginAs }, owner);
      const form = await open(definition.GET, {
        query: { threadId, limit: "1" },
        ready: (widgetPage) =>
          widgetPage.getByText("Waves at dusk", { exact: true }).waitFor({ timeout: 60_000 }),
      });
      expect((await form.firstCall()).response.success).toBe(true);
      expect(
        await page.getByText("Amber lighthouse", { exact: true }).count(),
      ).toBe(0);
      await page.getByRole("button", { name: "Older files" }).click();
      await page.getByText("Amber lighthouse", { exact: true }).waitFor();
      await page.getByRole("button", { name: "Open file" }).last().click();
      const detail = page.getByRole("dialog", { name: "Amber lighthouse" });
      await detail.getByText("Z Image Base", { exact: true }).waitFor();
      expect(
        await detail.getByRole("link", { name: "Amber lighthouse" }).getAttribute("href"),
      ).toBe(imageUrl);
      await page.keyboard.press("Escape");

      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- EndpointForm fills controls from a structured value.
      await form.fill({ type: "image" });
      await page
        .getByText("Waves at dusk", { exact: true })
        .waitFor({ state: "hidden" });
      await page.getByText("Amber lighthouse", { exact: true }).waitFor();
    },
  );
});
