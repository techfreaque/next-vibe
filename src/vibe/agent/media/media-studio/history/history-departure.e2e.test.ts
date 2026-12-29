import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  createHref,
  rerunHref,
} from "next-vibe/agent/media/media-studio/create-kinds";

import { until } from "../../../ai-stream/testing/e2e-chat";
import { replayAfterDeparture } from "../../../ai-stream/testing/e2e-departure";
import {
  emulatePhone,
  routeKillableSocket,
  setVisibility,
} from "../../../ai-stream/testing/e2e-resume";
import { ImageGenModelId } from "../../image-generation/models";
import { MusicGenModelId } from "../../music-generation/models";
import { scopedTranslation as consentTranslation } from "../../../models/uncensored-consent/i18n";
import { DEFAULT_TTS_VOICE_ID } from "../../text-to-speech/constants";
import { VideoGenModelId } from "../../video-generation/models";
import { studioGenerations } from "../db";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const cases = [
  {
    kind: "image",
    model: ImageGenModelId.CHROMA,
    title: "A small red circle on a white background",
    fixture: "e2e-vibe-agent-image-generation-resolves-the-default-image-m",
  },
  {
    kind: "video",
    model: VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
    title: "A red ball bouncing once on a white floor",
    fixture: "v1-media-videos",
  },
  {
    kind: "music",
    model: MusicGenModelId.LYRIA_3_CLIP_PREVIEW,
    title: "Short calm piano melody",
    fixture: "v1-media-music",
  },
  {
    kind: "speech",
    model: DEFAULT_TTS_VOICE_ID,
    title: "Hi.",
    fixture:
      "e2e-vibe-agent-text-to-speech-speaks-the-text-or-says-which-provider-key-is-missing",
  },
] as const;

describe("E2E: leave Media Studio during a generation", () => {
  const e2e = useE2E("media-studio/departure");
  for (const { kind, model, title, fixture: prefix } of cases) {
    e2e.it(
      `recovers a completed ${kind} generation`,
      async (fixture) => {
        const { context, gotoReady, page } = fixture;
        const account = await replayAfterDeparture(fixture, prefix);
        const href =
          kind === "video"
            ? rerunHref(defaultLocale, kind, {
                model,
                prompt: title,
                duration: 1,
                resolution: "720p",
              })
            : createHref(defaultLocale, kind, model);
        const path = href.slice(defaultLocale.length + 1);
        const composer = page.locator(
          kind === "speech"
            ? '[data-hydrated] [data-field="text"] textarea'
            : '[data-hydrated] [data-field="prompt"] textarea',
        );
        const heading = t(`widget.titles.${kind}`);
        const socket = await routeKillableSocket(page);
        const cdp = await context.newCDPSession(page);
        if (kind === "speech") {
          await emulatePhone(cdp);
        }
        await gotoReady(path, async () => {
          await composer.waitFor();
          await page.getByRole("heading", { name: heading }).waitFor();
        });

        const readJobs = () =>
          db
            .select()
            .from(studioGenerations)
            .where(eq(studioGenerations.userId, account.user.id));
        await composer.fill(title);
        await page.getByTestId("endpoint-submit").click();
        if (kind === "image") {
          await page
            .getByRole("button", {
              name: consentTranslation.scopedT(defaultLocale).t("dialog.agree"),
            })
            .click();
        }
        await until(
          "Studio has admitted generation",
          async () =>
            (await readJobs()).some((job) => job.status === "running"),
          60_000,
        );

        let returned = page;
        const url = page.url();
        switch (kind) {
          case "image":
            await page.close();
            break;
          case "video":
            await page.goto(
              new URL(`/${defaultLocale}/media-studio`, url).href,
            );
            break;
          case "music":
            await context.setOffline(true);
            socket.kill();
            break;
          case "speech":
            await setVisibility(page, true);
            socket.kill();
            await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
            break;
        }

        await until("Studio settles the job on the server", async () =>
          (await readJobs()).some(
            (job) => job.status === "completed" || job.status === "failed",
          ),
        );
        const jobs = await readJobs();
        expect(jobs).toHaveLength(1);
        expect(jobs[0]).toMatchObject({
          status: "completed",
          kind,
          title,
          model,
        });
        expect(jobs[0]?.url).toBeTruthy();

        switch (kind) {
          case "image":
            returned = await context.newPage();
            await returned.goto(url);
            break;
          case "video":
            await page.goBack();
            break;
          case "music":
            await context.setOffline(false);
            break;
          case "speech":
            await cdp.send("Page.setWebLifecycleState", { state: "active" });
            await setVisibility(page, false);
            break;
        }
        const history = returned.locator(".studio-history-panel");
        const card = history
          .getByText(title, { exact: true })
          .filter({ visible: true });
        await card.waitFor({ timeout: 15_000 });
        expect(await card.count()).toBe(1);
        const src = jobs[0]?.url;
        await until("gallery displays the persisted media URL", () =>
          history.locator("img[src], video[src], audio[src]").evaluateAll(
            (elements, resultUrl) =>
              elements.some((element) => {
                const asset = element.getAttribute("src");
                return (
                  asset &&
                  resultUrl &&
                  new URL(asset, element.baseURI).pathname ===
                    new URL(resultUrl, element.baseURI).pathname
                );
              }),
            src,
          ),
        );
      },
      150_000,
    );
  }
});
