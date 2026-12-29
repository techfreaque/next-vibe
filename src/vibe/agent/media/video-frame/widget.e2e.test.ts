import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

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
  }) => {
    await loginAs(await resolveTestAdminUser());
    const threadId = "00000000-0000-4000-8000-000000000001";
    const documentUrl = buildStorageFilePath(threadId, "document.md");
    const videoUrl = buildStorageFilePath(threadId, "clip.mp4");
    const requested: string[] = [];
    page.on("request", (request) => {
      requested.push(new URL(request.url()).pathname);
    });
    await page.route(`**${videoUrl}`, (route) => route.abort());

    await open(endpoints.POST, { query: { videoUrl: documentUrl } });
    const input = page.getByLabel(t("post.videoUrl.label"), { exact: true });
    expect(await input.inputValue()).toBe(documentUrl);
    expect(requested).not.toContain(documentUrl);

    await input.fill(videoUrl);
    const preview = page.locator("video");
    await preview.waitFor({ state: "visible" });
    expect(await preview.getAttribute("src")).toBe(videoUrl);
  });
});
