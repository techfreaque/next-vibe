import "server-only";

import { inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { scopedTranslation as senseCopy } from "next-vibe/dataflow/dashboard/i18n";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as collectionCopy } from "next-vibe/unified-ui/templates/collection/i18n";
import { scopedTranslation as panelCopy } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { describe, expect } from "vitest";

import { contacts } from "../../../db";
import { ContactStatus, ContactSubject } from "../../../enum";
import { SUPPORT_TICKETS_ADMIN_ALIAS } from "../../constants";
import { contactTicketMessages } from "../../db";
import { TicketAuthorType } from "../../enum";
import { scopedTranslation } from "../../i18n";

describe("E2E: support queue", () => {
  const e2e = useE2E("support-queue");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: collectionT } = collectionCopy.scopedT(defaultLocale);
  const { t: panelT } = panelCopy.scopedT(defaultLocale);
  const { t: senseT } = senseCopy.scopedT(defaultLocale);

  e2e.it(
    "shows the count and filters to tickets that need a reply",
    async (fixtures) => {
      const { page, gotoReady, loginAs, cleanup } = fixtures;
      await loginAs(await resolveTestAdminUser());
      const prefix = `SupportQueue-${crypto.randomUUID()}`;
      const unanswered = {
        id: crypto.randomUUID(),
        name: `${prefix} unanswered`,
      };
      const answered = { id: crypto.randomUUID(), name: `${prefix} answered` };
      cleanup(async () => {
        await db
          .delete(contacts)
          .where(inArray(contacts.id, [unanswered.id, answered.id]));
      });
      await db.insert(contacts).values(
        [unanswered, answered].map((ticket) => ({
          ...ticket,
          subject: ContactSubject.BUG_REPORT,
          message: "Could you check this?",
          status: ContactStatus.IN_PROGRESS,
        })),
      );
      await db.insert(contactTicketMessages).values({
        contactId: answered.id,
        authorType: TicketAuthorType.SUPPORT,
        body: "Already answered.",
      });

      const search = page.getByRole("textbox", { name: panelT("searchLabel") });
      await gotoReady(`/tools/${SUPPORT_TICKETS_ADMIN_ALIAS}`, () =>
        search.waitFor(),
      );
      await page.getByText(t("admin.workflow.moreViews"), { exact: true }).click();
      await page.getByRole("tab", { name: collectionT("allViews"), exact: true }).click();
      await search.fill(prefix);
      await search.press("Enter");
      const unansweredRow = page
        .getByText(unanswered.name, { exact: true })
        .filter({ visible: true });
      const answeredRow = page
        .getByText(answered.name, { exact: true })
        .filter({ visible: true });
      await unansweredRow.waitFor();
      await answeredRow.waitFor();

      const label = `${t("admin.list.presets.needsReply")} (1)`;
      await page.getByRole("tab", { name: label, exact: true }).click();
      await answeredRow.waitFor({ state: "hidden" });
      expect(await unansweredRow.isVisible()).toBe(true);
      await page.getByRole("heading", {
        name: t("admin.workflow.waitingPeople", { count: "1" }),
      }).waitFor();
      await page.getByRole("button", {
        name: t("admin.workflow.answerOldest"),
      }).waitFor();
      await page.getByText(t("admin.workflow.moreViews"), { exact: true }).click();

      await page.setViewportSize({ width: 390, height: 844 });
      await page
        .getByRole("button", { name: t("admin.workflow.replyHistory"), exact: true })
        .click();
      await page.getByRole("button", { name: t("admin.workflow.allFigures"), exact: true }).click();
      const needsReply = page.locator('[data-sense-block="ticketsNeedingReply"]');
      await needsReply.getByText("1", { exact: true }).waitFor();
      await saveAdminReviewScreenshots(page, "support-sense", "en-US");
      await page
        .getByRole("button", { name: senseT("edit.start"), exact: true })
        .click();
      await page
        .getByRole("button", { name: senseT("edit.add"), exact: true })
        .waitFor();
      await saveAdminReviewScreenshots(page, "support-sense-editor", "en-US");

      await page.getByRole("button", { name: t("admin.workflow.answerOldest") }).click();
      const draft = page.getByRole("textbox", {
        name: t("widget.composer.reply.placeholder"),
      });
      const body = "Here is the requested checklist.";
      await draft.waitFor();
      const more = page.getByText(t("admin.workflow.more"), { exact: true }).and(page.locator("summary"));
      await more.waitFor();
      expect(await more.count()).toBe(1);
      await draft.fill(body);
      await page.reload();
      await draft.waitFor();
      await page.waitForFunction(
        (expected) => document.querySelector("textarea")?.value === expected,
        body,
      );
      await page.locator('input[type="file"]').setInputFiles({
        name: "checklist.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("Check the order."),
      });
      expect(await draft.inputValue()).toBe(body);
      await page.getByRole("checkbox", { name: t("resolve.titleShort") }).check();
      await page.getByRole("button", { name: t("admin.workflow.sendAndSolve") }).click();
      const confirmation = page.locator('[aria-live="polite"]').filter({
        hasText: t("admin.workflow.currentStatus", { status: t(ContactStatus.RESOLVED) }),
      });
      await confirmation.waitFor();
      await page.getByRole("button", { name: t("widget.backToList") }).waitFor();
      await page.getByRole("link", { name: "checklist.txt" }).waitFor();

      await page.reload();
      await draft.waitFor();
      await confirmation.waitFor();
      expect(await draft.inputValue()).toBe("");
      await page.getByRole("link", { name: "checklist.txt" }).waitFor();
    },
  );
});
