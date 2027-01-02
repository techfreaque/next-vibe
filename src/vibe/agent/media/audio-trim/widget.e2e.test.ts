import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { getStorageAdapter } from "../../chat/storage/index";
import endpoints from "./definition";

describe("Audio trim widget", () => {
  const e2e = useE2E("vibe/agent/audio-trim");

  e2e.it("cuts the user's MP3 and plays the result", async ({
    open,
    page,
    loginAs,
    cleanup,
  }) => {
    const admin = await resolveTestAdminUser();
    await loginAs(admin);
    const work = mkdtempSync(path.join(tmpdir(), "audio-trim-e2e-"));
    const source = path.join(work, "tone.mp3");
    const made = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=440:sample_rate=44100:duration=4",
        "-c:a",
        "libmp3lame",
        source,
      ],
      { stdio: "ignore" },
    );
    expect(made.status).toBe(0);
    const threadId = crypto.randomUUID();
    const uploaded = await getStorageAdapter().uploadFile(
      readFileSync(source),
      {
        filename: "tone.mp3",
        mimeType: "audio/mpeg",
        threadId,
        userId: admin.id,
      },
    );
    rmSync(work, { recursive: true, force: true });
    cleanup(async () => {
      await getStorageAdapter().deleteFile(uploaded.fileId, threadId);
    });

    const form = await open(endpoints.POST);
    await form.fill({
      inputAudioUrl: uploaded.url,
      startMs: 500,
      endMs: 2500,
    });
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
      codec: "mp3",
      trimmedStartMs: 500,
      trimmedEndMs: 2500,
    });
    // The player gets its address once the link is signed: the same file, signed.
    await page
      .locator(`audio[src^="${resultUrl}?"][src*="fileSig="]`)
      .waitFor({ state: "visible" });
    await page.getByText("0:00.500 - 0:02.500").waitFor();
  });
});
