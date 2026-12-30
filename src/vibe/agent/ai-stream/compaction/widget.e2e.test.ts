import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect } from "bun:test";
import { eq } from "drizzle-orm";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale, toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { z } from "zod";

import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { scopedTranslation as messagesTranslation } from "../../chat/threads/[threadId]/messages/i18n";
import { NO_SKILL_ID } from "../../skills/constants";
import {
  compactionNoticeChannel,
  COMPACTION_NOTICE_EVENT,
} from "./compaction-notice";
import { buildSseMessageRow } from "../repository/messages/db-writer/sse-row";
import { COMPACT_TRIGGER } from "../repository/run-state/constants";
import { until, waitVisibleThroughDevReload } from "../testing/e2e-chat";
import { createE2ECreditUser } from "../testing/e2e-credit-user";
import { scopedTranslation } from "./i18n";

const localeVariants = [
  "de-DE" as const,
  ...LanguagesArr.map((language) => canonicalSeoLocale(`${language}-GLOBAL`)).filter(
    (locale) => locale !== "de-DE",
  ),
];
const layouts: Array<[string, { width: number; height: number }]> = [
  ["desktop", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
];

describe("shortening notice in the chat composer", () => {
  const e2e = useE2E("chat-compaction-notice");

  for (const [index, locale] of localeVariants.entries()) {
    e2e.it(
      `keeps the localized notice live and after reload in ${locale}`,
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
        const ack = z.object({
          type: z.literal("subscribed"),
          channel: z.literal(channel),
        });
        const views = new Set<
          (payload: { notice: typeof notice } | { id: string }) => void
        >();
        const slowAck = Promise.withResolvers<void>();
        let deferAck = locale === "de-DE";
        await context.routeWebSocket(
          (url) => url.pathname === "/ws",
          (connection) => {
            const upstream = connection.connectToServer();
            let ackTimer: ReturnType<typeof setTimeout> | undefined;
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
            upstream.onMessage((frame) => {
              if (
                typeof frame !== "string" ||
                !frame.startsWith("{") ||
                !ack.safeParse(JSON.parse(frame)).success
              ) {
                connection.send(frame);
                return;
              }
              views.add(push);
              if (deferAck) {
                push({ notice });
                ackTimer = setTimeout(() => {
                  deferAck = false;
                  connection.send(frame);
                  slowAck.resolve();
                }, 5_200);
              } else {
                connection.send(frame);
                push({ notice });
              }
            });
            connection.onMessage((frame) => upstream.send(frame));
            connection.onClose(() => {
              clearTimeout(ackTimer);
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
        const { t } = scopedTranslation.scopedT(locale);
        for (const [layout, size] of locale === "de-DE" ? layouts : layouts.slice(index % 2, index % 2 + 1)) {
          await page.setViewportSize(size);
          await gotoReady(
            path,
            () =>
              card.getByRole("button", { name: t("notice.save") }).waitFor(),
            locale,
          );
          if (locale === "de-DE" && layout === "desktop") {
            await slowAck.promise;
            // Observe the state after the real delayed acknowledgement was handled.
            await page.waitForTimeout(300);
            expect(await card.isVisible()).toBe(true);
          }
          await card
            .getByText(
              t("notice.threshold", {
                tokens: new Intl.NumberFormat(toIntlLocale(locale)).format(
                  COMPACT_TRIGGER,
                ),
              }),
            )
            .waitFor();
          await page.reload({ waitUntil: "domcontentloaded" });
          await waitVisibleThroughDevReload(
            page,
            card.getByRole("button", { name: t("notice.save") }),
          );
          if (screenshots) {
            await page.screenshot({
              path: join(screenshots, `${locale}-${layout}.png`),
            });
          }
        }
        if (locale === "de-DE") {
          await card.getByRole("button", { name: t("notice.save") }).click();
          expect(JSON.parse((await posted.promise) ?? "{}")).toMatchObject({
            threadId,
            id: notice.id,
            saveState: true,
          });
          await card.waitFor({ state: "hidden" });
        }
      },
      120_000,
    );
  }

  e2e.it(
    "shows the completed summary live and after reload in every language",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const buyer = await createE2ECreditUser("compaction-completed", 0);
      cleanup(buyer.remove);
      await loginAs(buyer.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      const folder = DefaultFolderId.PRIVATE;
      for (const locale of localeVariants) {
        const { t } = messagesTranslation.scopedT(locale);
        const threadId = crypto.randomUUID();
        await db.insert(chatThreads).values({
          id: threadId,
          userId: buyer.user.id,
          leadId: buyer.user.leadId,
          title: "Harbor scene",
          titleSetByUser: true,
          rootFolderId: folder,
          defaultSkill: NO_SKILL_ID,
          syncEligible: false,
        });
        const first = buildSseMessageRow({
          id: crypto.randomUUID(),
          threadId,
          role: ChatMessageRole.USER,
          content: "Move the harbor scene to the evening.",
        });
        await db.insert(chatMessages).values(first);
        const pending = buildSseMessageRow({
          id: crypto.randomUUID(),
          threadId,
          parentId: first.id,
          role: ChatMessageRole.ASSISTANT,
          isAI: true,
          metadata: { isCompacting: true, isStreaming: true },
        });
        await db.insert(chatMessages).values(pending);
        const emit = createMessagesEmitter(
          createEndpointLogger(false, locale),
          buyer.user,
          { threadId, rootFolderId: folder },
          { fanOut: false },
        );
        const done = page.getByRole("button", {
          name: new RegExp(`^${t("compacting.title")}`),
        });
        const loading = page.getByRole("button", {
          name: new RegExp(`^${t("compacting.loading")}`),
        });
        await gotoReady(`/threads/private/${threadId}`, () => loading.waitFor(), locale);
        const content = "The harbor scene now starts at dusk.";
        const metadata = { isCompacting: true, isStreaming: false, compactedMessageCount: 1234 };
        await until(`summary completes in ${locale}`, async () => {
          emit("compacting-done", { responseData: { messages: [{ id: pending.id, content, metadata }] } });
          return await done.isVisible();
        });
        await db.update(chatMessages).set({ content, metadata }).where(eq(chatMessages.id, pending.id));
        const countLabel = `${t("tags.messages")}: ${new Intl.NumberFormat(stableIntlLocale(locale)).format(metadata.compactedMessageCount)}`;
        expect(await done.innerText()).toContain(countLabel);
        await page.reload({ waitUntil: "domcontentloaded" });
        await waitVisibleThroughDevReload(page, done);
        expect(await done.innerText()).toContain(countLabel);
      }
    },
    240_000,
  );
});
