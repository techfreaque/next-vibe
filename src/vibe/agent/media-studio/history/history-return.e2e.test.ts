import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { parseWsClientFrame } from "next-vibe/realtime/core/types";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { setVisibility } from "../../ai-stream/testing/e2e-resume";
import {
  createE2EUser,
  deleteE2EUser,
  signInAs,
} from "../../chat/testing/e2e-seed";
import { MediaStudioRepository } from "../repository";
import { scopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("E2E: Media Studio return", () => {
  const e2e = useE2E("media-studio/return");

  for (const offline of [false, true]) {
    e2e.it(
      offline ? "refetches on reconnect" : "notifies another open gallery",
      async (fixture) => {
        const { cleanup, context, gotoReady, page, uniqueEmail } = fixture;
        const buyer = await createE2EUser(uniqueEmail("studio-return"));
        cleanup(() => deleteE2EUser(buyer));
        await signInAs(fixture, buyer);
        const subscribed = Promise.withResolvers<void>();
        page.on("websocket", (socket) =>
          socket.on("framereceived", ({ payload }) => {
            const frame =
              typeof payload === "string" ? parseWsClientFrame(payload) : null;
            if (
              frame &&
              "type" in frame &&
              frame.type === "subscribed" &&
              frame.channel.includes("media-studio-history-GET")
            ) {
              subscribed.resolve();
            }
          }),
        );
        await gotoReady("/media-studio/speech", async () => {
          await page
            .getByRole("heading", { name: t("widget.titles.speech") })
            .waitFor();
          await page.locator("[data-hydrated]").first().waitFor();
        });

        const title = "A voice result completed while the gallery was away";
        if (!offline) {
          await subscribed.promise;
        }
        if (offline) {
          await setVisibility(page, true);
          await context.setOffline(true);
        }
        const admitted = Promise.withResolvers<void>();
        const finish = Promise.withResolvers<void>();
        const result = MediaStudioRepository.run({
          save: true,
          user: buyer.user,
          kind: "speech",
          model: "test",
          title,
          settings: { text: title },
          locale: defaultLocale,
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          generate: async ({ progress }) => {
            await progress?.("running");
            admitted.resolve();
            await finish.promise;
            return success({ audioUrl: "/test/recovered-speech.mp3" });
          },
        });
        try {
          await admitted.promise;
          const history = page.locator(".studio-history-panel");
          const card = history
            .getByText(title, { exact: true })
            .filter({ visible: true });
          if (!offline) {
            await card.waitFor({ timeout: 10_000 });
          }
          finish.resolve();
          expect((await result).success).toBe(true);

          if (offline) {
            await context.setOffline(false);
            await setVisibility(page, false);
          }
          await card.waitFor({ timeout: 10_000 });
          expect(await card.count()).toBe(1);
          await history
            .locator('audio[src$="/test/recovered-speech.mp3"]')
            .first()
            .waitFor({
              state: "attached",
              timeout: 10_000,
            });
        } finally {
          finish.resolve();
          await result;
        }
      },
    );
  }
});
