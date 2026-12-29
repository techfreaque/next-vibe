import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import {
  CREATE_MODEL_PARAM,
  CREATE_SETTINGS_PARAM,
  IMAGE_MODE_PARAM,
  parseSettingsParam,
} from "next-vibe/agent/media/media-studio/create-kinds";

import {
  createE2EUser,
  deleteE2EUser,
  seedThread,
  seedThreadFile,
  signInAs,
} from "../../../chat/testing/e2e-seed";
import { studioGenerations } from "../db";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

const screenshots = process.env["STUDIO_MODEL_SCREENSHOTS"];
const { t } = scopedTranslation.scopedT(defaultLocale);

const media = [
  [
    "image",
    "z-image-base",
    "Z Image Base",
    "New illustration",
    "image.jpeg",
    "image/jpeg",
  ],
  [
    "image",
    "qwen-edit",
    "Qwen Edit Uncensored",
    "Edited illustration",
    "image.jpeg",
    "image/jpeg",
  ],
  [
    "image",
    "venice-upscaler",
    "Venice Upscaler",
    "2x",
    "image.jpeg",
    "image/jpeg",
  ],
  [
    "video",
    "grok-imagine-video-1.5-lite",
    "Grok Imagine Video 1.5 Lite",
    "Seaside video",
    "video.mp4",
    "video/mp4",
  ],
  [
    "music",
    "lyria-3-clip-preview",
    "Lyria 3 Clip Preview",
    "Music clip",
    "music.mp3",
    "audio/mpeg",
  ],
  [
    "sound",
    "elevenlabs-sound-effects-v2",
    "ElevenLabs Sound Effects v2",
    "Sound effect clip",
    "voice.wav",
    "audio/wav",
  ],
  [
    "speech",
    "gemini-orus",
    "Orus (Gemini)",
    "Spoken narration",
    "voice.wav",
    "audio/wav",
  ],
  [
    "speech",
    "fish-audio-s2.1-pro-clone",
    "Fish Audio S2.1 Pro",
    "Cloned voice narration",
    "voice-clone.mp3",
    "audio/mpeg",
  ],
  [
    "transcribe",
    "voxtral-mini-transcribe",
    "Voxtral Mini Transcribe",
    "Transcribed recording",
    null,
    null,
  ],
] as const;

describe("E2E: Media Studio model provenance", () => {
  const e2e = useE2E("media-studio/model-provenance");

  e2e.it(
    "shows catalog names for saved media and in the full-size view",
    async (fixture) => {
      const { cleanup, gotoReady, page, uniqueEmail } = fixture;
      const owner = await createE2EUser(uniqueEmail("studio-models"));
      cleanup(() => deleteE2EUser(owner));
      await signInAs(fixture, owner);
      const threadId = await seedThread(owner, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Media provenance fixtures",
      });
      for (const [
        index,
        [kind, model, , title, file, mimeType],
      ] of media.entries()) {
        const stored =
          file && mimeType
            ? await seedThreadFile(owner, threadId, {
                name: file,
                mimeType,
                bytes: Buffer.from(
                  await Bun.file(
                    `src/generated/ai-fixtures/media/test-${file}`,
                  ).arrayBuffer(),
                ),
              })
            : null;
        if (stored) {
          cleanup(stored.remove);
        }
        await db.insert(studioGenerations).values({
          userId: owner.user.id,
          createdAt: new Date(Date.UTC(2026, 11, 16, 20, index)),
          kind,
          model,
          title,
          status: "completed",
          url: stored?.url,
          credits: 1.2,
          transcript: kind === "transcribe" ? "The tide is coming in." : null,
          settings:
            title === "Edited illustration" && stored
              ? { inputMediaUrl: stored.url }
              : null,
        });
      }
      await db.insert(studioGenerations).values({
        userId: owner.user.id,
        kind: "transcribe",
        model: "",
        title: "Transcript without attribution",
        transcript: "An older recording.",
        status: "completed",
      });
      const output = await sendTestRequest({
        endpoint: definition.GET,
        data: { paginationInfo: { limit: 20, page: 1 } },
        user: owner.user,
        toolExecutionContext: undefined,
      });
      expect(output.success).toBe(true);
      if (output.success) {
        for (const [, model, modelName, title] of media) {
          expect(output.data.items).toContainEqual(
            expect.objectContaining({ title, model, modelName }),
          );
        }
        expect(output.data.items).toContainEqual(
          expect.objectContaining({
            title: "Transcript without attribution",
            model: null,
            modelName: null,
          }),
        );
      }

      for (const kind of new Set(media.map(([kind]) => kind))) {
        const panel = page.locator(".studio-history-panel");
        await gotoReady(`/media-studio/${kind}`, async () => {
          await page
            .locator("[data-hydrated]")
            .first()
            .waitFor({ state: "attached" });
          await panel.getByTestId("history-model").first().waitFor();
        });
        if (kind === "image") {
          for (const [title, modelId, mode] of [
            ["Edited illustration", "qwen-edit", "edit"],
            ["2x", "venice-upscaler", "upscale"],
          ] as const) {
            const link = panel
              .getByTestId("history-card")
              .filter({ hasText: title })
              .getByRole("link", { name: t("widget.runAgain") });
            const href = await link.getAttribute("href");
            expect(href).not.toBeNull();
            const search = new URL(href ?? "", page.url()).searchParams;
            expect(search.get(IMAGE_MODE_PARAM)).toBe(mode);
            expect(
              parseSettingsParam(search.get(CREATE_SETTINGS_PARAM))?.[
                CREATE_MODEL_PARAM.image
              ],
            ).toBe(modelId);
          }
        }
        const expected = media
          .filter(([type]) => type === kind)
          .map(([, , modelName]) => modelName)
          .reverse();
        const latest = media.findLast(([type]) => type === kind);
        if (!latest) {
          continue;
        }
        for (const [size, width, colorScheme] of [
          ["desktop", 1440, "light"],
          ["mobile", 390, "dark"],
        ] as const) {
          await page.setViewportSize({ width, height: 900 });
          await page.emulateMedia({ colorScheme });
          expect(
            await panel.getByTestId("history-model").allTextContents(),
          ).toEqual(expected);
          if (screenshots) {
            await panel.screenshot({
              path: `${screenshots}/${size}-${kind}.png`,
              animations: "disabled",
            });
          }
          const card = panel
            .getByTestId("history-card")
            .filter({ hasText: latest[3] });
          await card
            .getByRole("button", { name: t("widget.open"), exact: true })
            .click();
          const dialog = page.getByRole("dialog");
          await dialog.getByText(latest[2], { exact: true }).waitFor();
          if (screenshots) {
            await dialog.screenshot({
              path: `${screenshots}/${size}-${kind}-detail.png`,
              animations: "disabled",
            });
          }
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "hidden" });
        }
      }
    },
    240_000,
  );
});
