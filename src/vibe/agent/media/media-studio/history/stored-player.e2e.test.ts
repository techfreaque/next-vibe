import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import { chatThreads } from "../../../chat/db";
import { getStorageAdapter } from "../../../chat/storage";
import { studioGenerations } from "../db";

describe("E2E: a stored file in the studio", () => {
  const e2e = useE2E("media-studio/stored-player");

  // A phone's media player and download manager have no session of the page.
  e2e.it(
    "gives a player and its download a link that works alone",
    async ({ baseUrl, cleanup, gotoReady, loginAs, page }) => {
      const { user, remove } = await createE2ECreditUser("studio-player", 5);
      cleanup(remove);
      await loginAs(user);
      const threadId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        title: "Stored clip",
        rootFolderId: DefaultFolderId.PRIVATE,
      });
      const clip = Buffer.from(
        await Bun.file(
          "src/generated/ai-fixtures/media/test-voice.wav",
        ).arrayBuffer(),
      );
      const { url } = await getStorageAdapter().uploadFile(clip, {
        filename: "clip.wav",
        mimeType: "audio/wav",
        threadId,
        userId: user.id,
      });
      await db.insert(studioGenerations).values({
        userId: user.id,
        kind: "speech",
        model: "test",
        title: "Stored clip",
        status: "completed",
        url,
      });

      const player = page.locator("audio[src]:visible");
      const download = page.locator("a[download]:visible");
      await gotoReady("/media-studio/speech", async () => {
        await player.first().waitFor();
        await download.first().waitFor();
      });
      const { pathname } = new URL(url, baseUrl);
      expect((await fetch(new URL(pathname, baseUrl))).ok).toBe(false);
      for (const link of [
        await player.first().getAttribute("src"),
        await download.first().getAttribute("href"),
      ]) {
        expect(link).toContain(pathname);
        const alone = await fetch(new URL(link ?? "", baseUrl));
        expect(alone.status).toBe(200);
        expect((await alone.arrayBuffer()).byteLength).toBe(clip.byteLength);
      }
    },
  );
});
