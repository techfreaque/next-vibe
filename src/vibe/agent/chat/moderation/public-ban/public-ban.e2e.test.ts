import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { E2E_ARTIFACTS_DIR } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import userView from "@/users/view/definition";

import { scopedTranslation as feedTranslation } from "../../public-feed/i18n";
import {
  createE2EUser,
  deleteE2EUser,
  promotePublicChatTestAdmin,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../testing/e2e-seed";
import { chatPublicBans } from "./db";
import moderation from "./definition";
import { PublicBanReason } from "./enum";
import { scopedTranslation } from "./i18n";

describe("E2E: public-folder ban", () => {
  const e2e = useE2E("agent/chat/public-ban");

  e2e.it(
    "shows the notice in English and German and keeps private chat available",
    async (fixtures) => {
      const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
      const target = await createE2EUser(uniqueEmail("target"));
      cleanup(() => deleteE2EUser(target));
      cleanup(async () => {
        await db
          .delete(chatPublicBans)
          .where(eq(chatPublicBans.subjectId, target.user.id));
      });
      const moderator = await createE2EUser(uniqueEmail("moderator"));
      cleanup(() => deleteE2EUser(moderator));
      const admin = await promotePublicChatTestAdmin(moderator);
      await seedPublicChatConsent(target);
      const privateId = await seedThread(target, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Private moderation fixture",
      });
      const privateMessage = "This message is visible in private chat.";
      await seedMessage(target, privateId, privateMessage);

      const result = await sendTestRequest({
        endpoint: moderation.POST,
        user: admin,
        data: {
          accountId: target.user.id,
          reason: PublicBanReason.SPAM,
          note: "Disposable browser test",
        },
        toolExecutionContext: undefined,
      });
      expect(result.success, JSON.stringify(result)).toBe(true);
      if (!result.success) {
        return;
      }
      await signInAs(fixtures, target);
      await suppressOnboarding(context);

      const artifacts = join(E2E_ARTIFACTS_DIR, "public-ban-notice");
      await mkdir(artifacts, { recursive: true });
      for (const locale of ["en-US", "de-DE"] as const) {
        const { t } = scopedTranslation.scopedT(locale);
        const heading = page.getByRole("heading", {
          name: t("notice"),
          exact: true,
        });
        await gotoReady(
          `/threads/${DefaultFolderId.PUBLIC}`,
          () => heading.waitFor(),
          locale,
        );
        await page
          .getByText(`${t("noticeReason")} · ${t(PublicBanReason.SPAM)}`, {
            exact: true,
          })
          .waitFor();
        await page.screenshot({ path: join(artifacts, `${locale}.png`) });
        await page
          .getByRole("button", { name: t("privateChats"), exact: true })
          .click();
        await page.waitForURL(
          `**/${locale}/threads/${DefaultFolderId.PRIVATE}/new`,
        );
      }
      await gotoReady(`/threads/${DefaultFolderId.PRIVATE}/${privateId}`, () =>
        page.getByText(privateMessage, { exact: true }).waitFor(),
      );

      const lifted = await sendTestRequest({
        endpoint: moderation.PATCH,
        user: admin,
        data: { banId: result.data.id },
        toolExecutionContext: undefined,
      });
      expect(lifted.success, JSON.stringify(lifted)).toBe(true);
      const { t: feedT } = feedTranslation.scopedT("en-US");
      await gotoReady(
        `/threads/${DefaultFolderId.PUBLIC}`,
        () => page.getByPlaceholder(feedT("get.search.description")).waitFor(),
        "en-US",
      );
      expect(
        await page
          .getByRole("heading", {
            name: scopedTranslation.scopedT("en-US").t("notice"),
          })
          .count(),
      ).toBe(0);
    },
  );
  e2e.it(
    "applies a ban from the admin widget and lifts it from the account audit",
    async (fixtures) => {
      const { cleanup, page, uniqueEmail } = fixtures;
      const target = await createE2EUser(
        uniqueEmail("public-ban-audit-target"),
      );
      cleanup(() => deleteE2EUser(target));
      cleanup(async () => {
        await db
          .delete(chatPublicBans)
          .where(eq(chatPublicBans.subjectId, target.user.id));
      });
      const moderator = await createE2EUser(
        uniqueEmail("public-ban-audit-moderator"),
      );
      cleanup(() => deleteE2EUser(moderator));
      const admin = await promotePublicChatTestAdmin(moderator);
      await signInAs(fixtures, { ...moderator, user: admin });

      const { t } = scopedTranslation.scopedT("en-US");
      const note = "Disposable account audit test";
      const form = await fixtures.open(moderation.POST);
      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- endpoint form driver
      await form.fill({
        accountId: target.user.id,
        reason: PublicBanReason.SPAM,
        note,
      });
      const applied = await form.submit();
      expect(applied.sent && applied.response.success).toBe(true);
      // The account opens on its purchases; the ban is audited on the overview.
      await fixtures.open(userView.GET, {
        query: { userId: target.user.id, tab: "overview" },
        ready: () => page.getByText(note, { exact: true }).waitFor(),
      });
      const lift = page.getByRole("button", { name: t("lift"), exact: true });
      await lift.click();
      const lifted = await fixtures.capture(moderation.PATCH, () =>
        lift.click(),
      );
      expect(lifted.response.success).toBe(true);
      await page.getByText(t("lifted"), { exact: true }).waitFor();
    },
  );
});
