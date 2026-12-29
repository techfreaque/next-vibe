import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { z } from "zod";

import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { NO_SKILL_ID } from "../../skills/constants";
import {
  compactionNoticeChannel,
  COMPACTION_NOTICE_EVENT,
} from "../compaction-notice";
import { COMPACT_TRIGGER } from "../repository/run-state/constants";
import { createE2ECreditUser } from "../testing/e2e-credit-user";
import { scopedTranslation } from "./i18n";

const localeVariants: ["en-US", "de-DE"] = ["en-US", "de-DE"];
const layouts: Array<[string, { width: number; height: number }]> = [
  ["desktop", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
];

describe("shortening notice in the chat composer", () => {
  const e2e = useE2E("chat-compaction-notice");

  e2e.it(
    "shows the live notice on desktop and phone in English and German",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const buyer = await createE2ECreditUser("compaction-composer", 0);
      cleanup(buyer.remove);
      await loginAs(buyer.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      const threadId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: buyer.user.id,
        leadId: buyer.user.leadId,
        title: "Harbor scene",
        titleSetByUser: true,
        rootFolderId: DefaultFolderId.PRIVATE,
        defaultSkill: NO_SKILL_ID,
        syncEligible: false,
      });
      const first = crypto.randomUUID();
      await db.insert(chatMessages).values([
        {
          id: first,
          threadId,
          role: ChatMessageRole.USER,
          content: "Move the harbor scene to the evening and update the notes.",
        },
        {
          threadId,
          parentId: first,
          role: ChatMessageRole.ASSISTANT,
          isAI: true,
          content:
            "The scene now starts at dusk. Mara waits on the pier and the ferry is late.",
        },
      ]);

      const channel = compactionNoticeChannel(buyer.user.id, threadId);
      const notice = {
        id: crypto.randomUUID(),
        threshold: COMPACT_TRIGGER,
        skillId: NO_SKILL_ID,
        favoriteId: null,
      };
      const subscribe = z.object({
        type: z.literal("subscribe"),
        channel: z.literal(channel),
      });
      const views = new Set<
        (payload: { notice: typeof notice } | { id: string }) => void
      >();
      await context.routeWebSocket(
        (url) => url.pathname === "/ws",
        (connection) => {
          const upstream = connection.connectToServer();
          const push = (
            payload: { notice: typeof notice } | { id: string },
          ): void => {
            connection.send(
              JSON.stringify({
                channel,
                event: COMPACTION_NOTICE_EVENT,
                data: {
                  endpointPath: ["vibe", "agent", "ai-stream", "compaction"],
                  endpointMethod: "POST",
                  eventName: COMPACTION_NOTICE_EVENT,
                  payload,
                },
              }),
            );
          };
          connection.onMessage((frame) => {
            upstream.send(frame);
            if (
              typeof frame === "string" &&
              frame.startsWith("{") &&
              subscribe.safeParse(JSON.parse(frame)).success
            ) {
              views.add(push);
              push({ notice });
            }
          });
          connection.onClose(() => {
            views.delete(push);
            upstream.close();
          });
        },
      );

      const posted = Promise.withResolvers<string | null>();
      await context.route(
        (url) => url.pathname.endsWith("/vibe/agent/ai-stream/compaction"),
        async (route) => {
          posted.resolve(route.request().postData());
          for (const push of views) {
            push({ id: notice.id });
          }
          await route.fulfill({
            json: { success: true, data: { sent: true } },
          });
        },
      );

      const screenshots = process.env["COMPACTION_SCREENSHOTS"];
      if (screenshots) {
        await mkdir(screenshots, { recursive: true });
      }
      const card = page.getByTestId("chat-compaction-notice");
      const path = `/threads/private/${threadId}`;
      for (const locale of localeVariants) {
        const { t } = scopedTranslation.scopedT(locale);
        for (const [layout, size] of layouts) {
          await page.setViewportSize(size);
          await gotoReady(
            path,
            () =>
              card.getByRole("button", { name: t("notice.save") }).waitFor(),
            locale,
          );
          await card
            .getByText(
              t("notice.threshold", {
                tokens: new Intl.NumberFormat(toIntlLocale(locale)).format(
                  COMPACT_TRIGGER,
                ),
              }),
            )
            .waitFor();
          if (screenshots) {
            await page.screenshot({
              path: join(screenshots, `${locale}-${layout}.png`),
            });
          }
        }
      }

      const { t } = scopedTranslation.scopedT("de-DE");
      await card.getByRole("button", { name: t("notice.save") }).click();
      expect(JSON.parse((await posted.promise) ?? "{}")).toMatchObject({
        threadId,
        id: notice.id,
        saveState: true,
      });
      await card.waitFor({ state: "hidden" });
    },
    180_000,
  );
});
