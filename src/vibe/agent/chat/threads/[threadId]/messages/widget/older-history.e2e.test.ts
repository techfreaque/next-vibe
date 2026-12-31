/**
 * E2E: "Show older messages" leaves the reader at the message they were on
 * (T-289). A long run is one answer to the page: its older steps join the
 * group on screen instead of standing above it.
 */
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator } from "playwright";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../../../../ai-stream/models";
import { until } from "../../../../../ai-stream/testing/e2e-chat";
import { chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";
import { MESSAGE_PAGE_SIZE } from "../pagination";
import { scopedTranslation } from "../i18n";
import { DOM_IDS } from "./layout";

const { t } = scopedTranslation.scopedT(defaultLocale);
const rootFolderId = DefaultFolderId.PRIVATE;
const CLICKS = 2;
const stepLabel = (index: number): string => `Step ${index} of the plan.`;

/** Questions and answers, or one run whose steps were shortened on the way. */
async function seedLongChat(
  owner: E2EAccount,
  threadId: string,
  kind: "conversation" | "run",
): Promise<void> {
  const start = Date.now() - 3_600_000;
  const run = crypto.randomUUID();
  const count = (CLICKS + 2) * MESSAGE_PAGE_SIZE;
  let parentId: string | null = null;
  const rows: (typeof chatMessages.$inferInsert)[] = [];
  for (let index = 0; index < count; index++) {
    const id = crypto.randomUUID();
    const asks = kind === "run" ? index === 0 : index % 2 === 0;
    const shortened = kind === "run" && index > 0 && index % 40 === 0;
    rows.push({
      id,
      threadId,
      parentId,
      role: asks ? ChatMessageRole.USER : ChatMessageRole.ASSISTANT,
      isAI: !asks,
      model: asks ? null : ChatModelId.UNCENSORED_LM_V1_2,
      sequenceId: asks ? null : kind === "run" ? run : crypto.randomUUID(),
      authorId: asks ? owner.user.id : null,
      content: `${stepLabel(index)}\n\n${"The harbor is quiet at dusk. ".repeat(6)}`,
      metadata: shortened ? { isCompacting: true } : {},
      createdAt: new Date(start + index * 1000),
      updatedAt: new Date(start + index * 1000),
    });
    parentId = id;
  }
  await db.insert(chatMessages).values(rows);
}

/** The first step on screen and how far below the top edge it stands. */
function readPlace(
  scroller: Locator,
  text?: string,
): Promise<{ text: string; offset: number } | null> {
  return scroller.evaluate((element, wanted) => {
    const edge = element.getBoundingClientRect().top;
    for (const row of element.querySelectorAll("*")) {
      const own = row.childElementCount === 0 ? row.textContent?.trim() : "";
      const label = /^Step \d+ of the plan\.$/.exec(own ?? "")?.[0];
      const offset = row.getBoundingClientRect().top - edge;
      if (label && (wanted ? label === wanted : offset >= 0)) {
        return { text: label, offset };
      }
    }
    return null;
  }, text);
}

describe("E2E: older messages open above the reader", () => {
  const e2e = useE2E("chat/older-history");
  const sizes = {
    desktop: { width: 1280, height: 800 },
    phone: { width: 390, height: 844 },
  };
  for (const [size, viewport] of Object.entries(sizes)) {
    e2e.it(
      `keeps the place in a conversation and in a long run (${size})`,
      async (fixtures) => {
        const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
        const owner = await createE2EUser(uniqueEmail("older"));
        cleanup(() => deleteE2EUser(owner));
        await seedPublicChatConsent(owner);
        await page.setViewportSize(viewport);
        await suppressOnboarding(context);
        await signInAs(fixtures, owner);
        const scroller = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
        const older = scroller.getByRole("button", {
          name: t("showOlderMessages"),
          exact: true,
        });

        for (const kind of ["run", "conversation"] as const) {
          const threadId = await seedThread(owner, {
            rootFolderId,
            title: "Harbor plan",
          });
          await seedLongChat(owner, threadId, kind);
          await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
            await page
              .locator("[data-hydrated]")
              .first()
              .waitFor({ state: "attached", timeout: 90_000 });
            await older.waitFor({ state: "attached" });
          });

          for (let click = 1; click <= CLICKS; click++) {
            // At the very top the browser does not hold the place itself.
            await until("the reader is at the top", async () => {
              await scroller.evaluate((element) => {
                element.scrollTop = 0;
              });
              await page.waitForTimeout(300);
              return (await scroller.evaluate((el) => el.scrollTop)) === 0;
            });
            let before = await readPlace(scroller);
            const height = await scroller.evaluate((el) => el.scrollHeight);
            // A slow page shows the button before it answers a click.
            await until("older messages are on the page", async () => {
              if (await older.isVisible()) {
                before = await readPlace(scroller);
                await older.click();
              }
              await page.waitForTimeout(1500);
              return (
                (await scroller.evaluate((el) => el.scrollHeight)) >
                height + 1000
              );
            });
            expect(before, "a step is on screen").not.toBeNull();
            const after = await readPlace(scroller, before?.text);
            const drift = Math.round(
              (after?.offset ?? Number.NaN) - (before?.offset ?? 0),
            );
            expect(
              Math.abs(drift) <= 2,
              `${kind}, click ${click}: ${before?.text} moved by ${drift}px`,
            ).toBe(true);
          }
        }
      },
      180_000,
    );
  }
});
