import { inArray } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { scopedTranslation as paginationCopy } from "next-vibe/unified-ui/hooks/i18n";
import { scopedTranslation as collectionCopy } from "next-vibe/unified-ui/templates/collection/i18n";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { contacts } from "../../db";
import { ContactStatus, ContactSubject } from "../../enum";
import detail from "../[ticketId]/definition";
import { formatTicketRef, SUPPORT_TICKETS_ALIAS } from "../constants";
import { contactTicketMessages } from "../db";
import { TicketAuthorType, TicketCategory } from "../enum";
import { scopedTranslation } from "../i18n";

describe("E2E: my support tickets", () => {
  const e2e = useE2E("my-support-tickets");
  const locale = "de-DE";
  const { t } = scopedTranslation.scopedT(locale);
  const { t: collectionT } = collectionCopy.scopedT(locale);
  const { t: paginationT } = paginationCopy.scopedT(locale);

  e2e.it("filters the owner's tickets and opens the conversation", async (fixtures) => {
    const { page, gotoReady, cleanup } = fixtures;
    const owner = await createE2ECreditUser("ticket-owner", 0);
    cleanup(owner.remove);
    const stranger = await createE2ECreditUser("ticket-stranger", 0);
    cleanup(stranger.remove);
    const waiting = { id: crypto.randomUUID(), title: "Testanfrage mit Antwort" };
    const done = { id: crypto.randomUUID(), title: "Gelöste Testanfrage" };
    const answer = "Die Testanfrage ist beantwortet.";
    const note = "Interne Testnotiz.";
    cleanup(async () => {
      await db.delete(contacts).where(inArray(contacts.id, [waiting.id, done.id]));
    });

    const refs = await db.insert(contacts).values(
      [waiting, done].map(({ id, title }) => ({
        id,
        userId: owner.user.id,
        leadId: owner.user.leadId,
        name: "Testkonto",
        subject: ContactSubject.BUG_REPORT,
        category: TicketCategory.BUG,
        message: title,
        status: id === waiting.id ? ContactStatus.WAITING_FOR_USER : ContactStatus.RESOLVED,
      })),
    ).returning({ id: contacts.id, number: contacts.ticketNumber });
    const waitingNumber = refs.find(({ id }) => id === waiting.id)?.number;
    expect(waitingNumber).toBeDefined();
    if (waitingNumber === undefined) {
      return;
    }
    await db.insert(contactTicketMessages).values([
      { contactId: waiting.id, authorType: TicketAuthorType.USER, body: waiting.title, createdAt: new Date("2026-12-07T08:00:00Z") },
      { contactId: waiting.id, authorType: TicketAuthorType.SUPPORT, body: answer, createdAt: new Date("2026-12-07T09:00:00Z") },
      { contactId: waiting.id, authorType: TicketAuthorType.NOTE, body: note, createdAt: new Date("2026-12-07T10:00:00Z") },
    ]);

    const ticketId = formatTicketRef(waitingNumber);
    const denied = await sendTestRequest({
      endpoint: detail.GET,
      data: {},
      urlPathParams: { ticketId },
      user: stranger.user,
      toolExecutionContext: undefined,
    });
    expect(denied).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const listPath = `/tools/${SUPPORT_TICKETS_ALIAS}`;
    const empty = page.getByText(t("widget.emptyTitle"), { exact: true });
    await authAtlas(fixtures, stranger.user);
    await gotoReady(listPath, () => empty.waitFor(), locale);

    await authAtlas(fixtures, owner.user);
    const waitingTab = page.getByRole("tab", { name: t("widget.filters.waiting") });
    const waitingTitle = page.getByText(waiting.title, { exact: true }).filter({ visible: true });
    const doneTitle = page.getByText(done.title, { exact: true }).filter({ visible: true });
    await gotoReady(listPath, () => waitingTab.waitFor(), locale);
    await waitingTitle.waitFor();
    await doneTitle.waitFor();

    const pageSize = page.getByRole("combobox", {
      name: paginationT("widgets.pagination.itemsPerPage"),
    });
    await pageSize.click();
    await page.getByRole("option", { name: "10", exact: true }).click();
    await page.waitForURL((url) => url.searchParams.get("arg.paginationInfo.limit") === "10");

    const waitingMenu = page.getByRole("button", {
      name: collectionT("rowActions", { name: waiting.title }),
      exact: true,
    });
    await waitingMenu.click();
    expect(await page.getByRole("menuitem", { name: t("resolve.titleShort") }).isVisible()).toBe(true);
    await page.getByRole("menuitem", { name: t("reply.titleShort") }).click();
    const composer = page.getByRole("dialog");
    await composer.getByRole("textbox", { name: t("reply.message.label") }).waitFor();
    await composer.getByRole("button", { name: collectionT("actionCancel") }).click();

    await page.getByRole("tab", { name: t("widget.filters.open"), exact: true }).click();
    await waitingTitle.waitFor({ state: "hidden" });
    await doneTitle.waitFor({ state: "hidden" });
    await waitingTab.click();
    await waitingTitle.waitFor();
    expect(await doneTitle.isVisible()).toBe(false);
    await waitingTitle.click();
    await page.getByText(answer, { exact: true }).waitFor();
    expect(await page.getByText(note, { exact: true }).count()).toBe(0);
    await page.getByRole("button", { name: t("widget.backToList") }).click();
    await waitingTitle.waitFor();
    expect(await doneTitle.isVisible()).toBe(false);
  });
});
