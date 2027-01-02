import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { getStorageAdapter } from "../../chat/storage/index";
import endpoints from "./definition";

describe("Video audio extract widget", () => {
  const e2e = useE2E("vibe/agent/video-audio-extract");

  e2e.it("saves the sound track of the user's video and plays it", async ({
    open,
    page,
    loginAs,
    cleanup,
  }) => {
    const admin = await resolveTestAdminUser();
    await loginAs(admin);
    const work = mkdtempSync(path.join(tmpdir(), "video-audio-extract-e2e-"));
    const source = path.join(work, "clip.mp4");
    const made = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "color=c=blue:size=160x120:rate=24:duration=3",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=440:sample_rate=48000:duration=3",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        source,
      ],
      { stdio: "ignore" },
    );
    expect(made.status).toBe(0);
    const threadId = crypto.randomUUID();
    const uploaded = await getStorageAdapter().uploadFile(
      readFileSync(source),
      {
        filename: "clip.mp4",
        mimeType: "video/mp4",
        threadId,
        userId: admin.id,
      },
    );
    rmSync(work, { recursive: true, force: true });
    cleanup(async () => {
      await getStorageAdapter().deleteFile(uploaded.fileId, threadId);
    });

    const form = await open(endpoints.POST);
    await form.fill({ inputVideoUrl: uploaded.url });
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) {
      return;
    }
    expect(result.response.success, JSON.stringify(result.response)).toBe(
      true,
    );
    if (!result.response.success) {
      return;
    }
    const resultUrl = result.response.data.audioUrl;
    const ref = resultUrl.split("/files/")[1]?.split("/");
    if (ref?.[0] && ref[1]) {
      const [resultThread, resultFile] = ref;
      cleanup(async () => {
        await getStorageAdapter().deleteFile(
          resultFile.replace(/\.[a-z0-9]+$/, ""),
          resultThread,
        );
      });
    }
    expect(result.response.data).toMatchObject({
      codec: "aac",
      sourceCodec: "aac",
      reencoded: false,
    });
    // The player gets its address once the link is signed: the same file, signed.
    await page
      .locator(`audio[src^="${resultUrl}?"][src*="fileSig="]`)
      .waitFor({ state: "visible" });
    await page.getByText("Original track, no quality loss").waitFor();
  });
});
