import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { IDEMPOTENCY_KEY_HEADER_NAME } from "next-vibe/core/route/idempotency/constants";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { REQUEST_ID_HEADER_NAME } from "next-vibe/logger/with-log-context";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { scopedTranslation as createScopedTranslation } from "next-vibe/agent/media/media-studio/i18n";

import { setVisibility } from "../../../ai-stream/testing/e2e-resume";
import {
  createE2EUser,
  deleteE2EUser,
  signInAs,
} from "../../../chat/testing/e2e-seed";
import { MediaStudioRepository } from "../repository";
import { scopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: createT } = createScopedTranslation.scopedT(defaultLocale);

/**
 * iOS drops a Studio POST that is in flight when the user switches apps,
 * while the server keeps the run going (prod a_YdKZQAtIFQSIjI). The page
 * finds the run by the call's request id once it is visible again and says
 * where the result lands instead of showing a failed request.
 */
describe("E2E: Media Studio lost response", () => {
  const e2e = useE2E("media-studio/lost-response");

  for (const stored of [true, false]) {
    e2e.it(
      stored
        ? "shows the kept run when the server holds it"
        : "keeps the error when no run exists",
      async (fixture) => {
        const { cleanup, gotoReady, page, uniqueEmail } = fixture;
        const buyer = await createE2EUser(uniqueEmail("studio-lost"));
        cleanup(() => deleteE2EUser(buyer));
        await signInAs(fixture, buyer);
        await gotoReady("/media-studio/speech", async () => {
          await page
            .getByRole("heading", { name: t("widget.titles.speech") })
            .waitFor();
          await page.locator("[data-hydrated]").first().waitFor();
        });

        const title = stored
          ? "A spoken line the phone lost on the way back"
          : "A spoken line that never reached the server";
        const runs: Promise<unknown>[] = [];
        let attempts = 0;
        const actionKeys = new Set<string | undefined>();
        // The server gets the call (here: the run is made directly with the
        // call's request id), the browser never sees the answer.
        await page.route("**/vibe/agent/text-to-speech**", async (route) => {
          if (route.request().method() !== "POST") {
            return route.fallback();
          }
          const requestId = route.request().headers()[REQUEST_ID_HEADER_NAME];
          expect(requestId).toBeTruthy();
          attempts += 1;
          actionKeys.add(
            route.request().headers()[
              IDEMPOTENCY_KEY_HEADER_NAME.toLowerCase()
            ],
          );
          if (stored) {
            runs.push(
              MediaStudioRepository.run({
                save: true,
                user: buyer.user,
                kind: "speech",
                model: "test",
                title,
                settings: { text: title },
                locale: defaultLocale,
                logger,
                toolExecutionContext: {
                  ...rootlessToolExecutionContext(),
                  requestId,
                },
                generate: async ({ progress }) => {
                  await progress?.("running");
                  return success({ audioUrl: "/test/lost-response.mp3" });
                },
              }),
            );
            await Promise.all(runs);
          }
          // Like iOS: the tab is in the background when the request dies.
          if (attempts === 1) {
            await setVisibility(page, true);
          }
          await route.abort("failed");
        });

        await page.locator('textarea[name="text"]').fill(title);
        await Promise.all([
          page.waitForEvent(
            "requestfailed",
            (request) =>
              request.method() === "POST" &&
              request.url().endsWith("/vibe/agent/text-to-speech"),
          ),
          page.getByTestId("endpoint-submit").click(),
        ]);
        await setVisibility(page, false);

        const notice = page.getByText(createT("responseLostRunKept"));
        if (stored) {
          await notice.waitFor({ timeout: 15_000 });
          await page
            .locator(".studio-history-panel")
            .getByText(title, { exact: true })
            .filter({ visible: true })
            .first()
            .waitFor({ timeout: 10_000 });
          expect(attempts).toBe(1);
        } else {
          await page
            .locator('[role="alert"]')
            .first()
            .waitFor({ timeout: 15_000 });
          expect(await notice.count()).toBe(0);
          // One resend for the hidden tab and two for the visible one, all with
          // the key of the first call: whichever one arrives, the server runs
          // the action once.
          expect(attempts).toBe(4);
          expect(actionKeys.size).toBe(1);
          expect([...actionKeys][0]).toBeTruthy();
        }
        await Promise.all(runs);
      },
    );
  }
});
