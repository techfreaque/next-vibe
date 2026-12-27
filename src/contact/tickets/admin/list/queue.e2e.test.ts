import "server-only";

import { inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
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
  const { t: panelT } = panelCopy.scopedT(defaultLocale);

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

      await page
        .getByRole("button", { name: panelT("toggleSearchPanel") })
        .click();
      const label = `${t("admin.list.presets.needsReply")} (1)`;
      await page.getByRole("button", { name: label, exact: true }).click();
      await answeredRow.waitFor({ state: "hidden" });
      expect(await unansweredRow.isVisible()).toBe(true);
    },
  );
});
