import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { getStorageAdapter } from "../../chat/storage/index";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";

describe("Video frame source preview", () => {
  const e2e = useE2E("vibe/agent/video-frame");
  const { t } = scopedTranslation.scopedT(defaultLocale);

  e2e.it("lets the user replace a document link without trying to play it", async ({
    open,
    page,
    loginAs,
    cleanup,
  }) => {
    const admin = await resolveTestAdminUser();
    await loginAs(admin);
    // A stored video gets a player only when its link can be signed, so the
    // file must exist. Its bytes are never read: the request is aborted.
    const threadId = crypto.randomUUID();
    const uploaded = await getStorageAdapter().uploadFile(Buffer.from("clip"), {
      filename: "clip.mp4",
      mimeType: "video/mp4",
      threadId,
      userId: admin.id,
    });
    cleanup(async () => {
      await getStorageAdapter().deleteFile(uploaded.fileId, threadId);
    });
    const documentUrl = buildStorageFilePath(threadId, "document.md");
    const videoUrl = uploaded.url;
    const requested: string[] = [];
    page.on("request", (request) => {
      requested.push(new URL(request.url()).pathname);
    });
    await page.route(`**${videoUrl}?*`, (route) => route.abort());

    await open(endpoints.POST, { query: { videoUrl: documentUrl } });
    const input = page.getByLabel(t("post.videoUrl.label"), { exact: true });
    expect(await input.inputValue()).toBe(documentUrl);
    expect(requested).not.toContain(documentUrl);

    await input.fill(videoUrl);
    await page
      .locator(`video[src^="${videoUrl}?"][src*="fileSig="]`)
      .waitFor({ state: "visible" });
  });
});
