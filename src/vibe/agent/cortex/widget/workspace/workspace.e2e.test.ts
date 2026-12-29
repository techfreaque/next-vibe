/**
 * E2E: correcting a memory where it stands, losing the connection, and naming
 * a file with the keyboard only. The name field opens out of a
 * menu that hands the focus back when it closes, so the first letters were
 * lost while both asked for the focus.
 */

import { describe, expect } from "bun:test";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { scopedTranslation as uiTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { until } from "../../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import { getNode } from "../../repository";
import writeEndpoints from "../../write/definition";
import { scopedTranslation as revisionsTranslation } from "../../revisions/i18n";
import { scopedTranslation } from "../i18n";

const { t } = scopedTranslation.scopedT("en-US");
const { t: revisions } = revisionsTranslation.scopedT("en-US");

describe("E2E: the Cortex workspace", () => {
  const e2e = useE2E("cortex/workspace");

  e2e.it(
    "keeps every letter typed right after the menu closed",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-workspace", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      const create = page.getByRole("button", { name: "New", exact: true });
      await gotoReady("/cortex?folder=/documents/inbox", () =>
        create.waitFor(),
      );

      const name = async (item: string, text: string): Promise<void> => {
        await page.getByRole("menuitem", { name: item }).waitFor();
        await page.getByRole("menuitem", { name: item }).press("Enter");
        const field = page.getByRole("dialog").getByRole("textbox");
        await field.and(page.locator(":focus")).waitFor();
        await page.keyboard.press("ControlOrMeta+a");
        await page.keyboard.type(text);
        expect(await field.inputValue()).toBe(text);
        await page.keyboard.press("Enter");
        await page.getByRole("heading", { name: text, exact: true }).waitFor();
      };

      await create.press("Enter");
      await name("New note", "Packing list");
      await page
        .getByRole("button", { name: "More for Packing list" })
        .last()
        .press("Enter");
      await name(t("actions.rename"), "Packing list Graz");
      await until(
        "the note has its new name",
        async () =>
          (await getNode(
            owner.user.id,
            "/documents/inbox/Packing-list-Graz.md",
          )) !== null,
      );
    },
  );

  e2e.it(
    "corrects a memory on the overview and keeps the header of the file",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-correct", 0);
      cleanup(owner.remove);
      const path = "/memories/identity/tea.md";
      const file = (text: string): string =>
        `---\npriority: 3\n---\n\n${text}\n`;
      const saved = await sendTestRequest({
        endpoint: writeEndpoints.POST,
        data: { path, content: file("Drinks black tea."), createParents: true },
        user: owner.user,
        toolExecutionContext: undefined,
      });
      expect(saved.success, saved.message).toBe(true);
      await loginAs(owner.user);
      const pencil = page.getByRole("button", {
        name: t("start.edit", { name: "Tea" }),
      });
      await gotoReady("/cortex", () => pencil.waitFor());
      await pencil.click();
      const field = page.getByRole("textbox", { name: "Tea" });
      await field.and(page.locator(":focus")).waitFor();
      expect(await field.inputValue()).toBe("Drinks black tea.");
      await field.fill("Drinks green tea.");
      await page.keyboard.press("ControlOrMeta+s");
      // The keyboard goes on where it was.
      await pencil.and(page.locator(":focus")).waitFor();
      await until(
        "the note says the new sentence",
        async () =>
          (await getNode(owner.user.id, path))?.content ===
          file("Drinks green tea."),
      );
      await page
        .getByRole("button", { name: `${t("done.undo")}: Tea` })
        .waitFor();
      await page.keyboard.press("ControlOrMeta+z");
      await until(
        "the note says the old sentence again",
        async () =>
          (await getNode(owner.user.id, path))?.content ===
          file("Drinks black tea."),
      );
    },
  );

  e2e.it(
    "writes the first memory where it will stand, and takes it back",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-first", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      const name = t("start.starters.context.name");
      const write = page.getByRole("button", {
        name: t("start.writeNamed", { name }),
      });
      await gotoReady("/cortex", () => write.waitFor());
      await write.press("Enter");
      const field = page.getByRole("textbox", {
        name: `${t("file.text")}: ${name}`,
      });
      await field.and(page.locator(":focus")).waitFor();
      await page.keyboard.type("Short answers first.");
      await page.keyboard.press("ControlOrMeta+s");
      const edit = page.getByRole("button", { name: t("start.edit", { name }) });
      await edit.and(page.locator(":focus")).waitFor();
      const path = "/memories/context/How-I-want-answers.md";
      expect((await getNode(owner.user.id, path))?.content).toBe(
        "Short answers first.\n",
      );
      await page.keyboard.press("ControlOrMeta+z");
      await write.waitFor();
      expect(await getNode(owner.user.id, path)).toBeNull();
    },
  );

  e2e.it(
    "reaches the three parts of the overview from the search box",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-skip", 0);
      cleanup(owner.remove);
      const added = await sendTestRequest({
        endpoint: writeEndpoints.POST,
        data: { path: "/memories/context/tea.md", content: "Black tea.", createParents: true },
        user: owner.user,
        toolExecutionContext: undefined,
      });
      expect(added.success, added.message).toBe(true);
      await loginAs(owner.user);
      const box = page.getByRole("combobox");
      const focused = (role: "button" | "region", name: string): Promise<void> =>
        page
          .getByRole(role, { name, exact: true })
          .and(page.locator(":focus"))
          .waitFor();
      await gotoReady("/cortex", () => page.getByText("Black tea.").waitFor());
      await box.focus();
      await page.keyboard.press("Tab");
      await focused("button", t("nav.skip"));
      await page.keyboard.press("Enter");
      const guarded = t("start.jump", { name: t("start.guarded") });
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await focused("button", guarded);
      await page.keyboard.press("Enter");
      await focused("region", t("start.guarded"));
    },
  );

  e2e.it(
    "keeps everything loaded when a view is opened offline for the first time",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-offline", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      const place = (name: string): ReturnType<typeof page.getByRole> =>
        page.getByRole("treeitem", { name, exact: true });
      await gotoReady("/cortex", () => page.getByText(t("start.starters.context.name")).waitFor());
      // The code of the later views comes on its own, right after the start.
      await page.waitForLoadState("networkidle");
      await page.context().setOffline(true);
      for (const view of [t("nav.changes"), t("nav.trash")]) {
        await place(view).click();
        await page.getByRole("heading", { name: view, exact: true }).waitFor();
        await page.getByText(t("waits")).waitFor();
      }
      await place(t("nav.start")).click();
      await page.getByText(t("start.starters.context.name")).waitFor();
      await page.context().setOffline(false);
      await place(t("nav.trash")).click();
      await page.getByText(t("waits")).waitFor({ state: "detached" });
    },
  );

  e2e.it(
    "says in place that the code of a view did not arrive, and gets it later",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("cortex-no-code", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      const code = "**/revisions/trash/widget*";
      await page.route(code, (route) => route.abort());
      const trash = page.getByRole("treeitem", {
        name: t("nav.trash"),
        exact: true,
      });
      await gotoReady("/cortex", () => trash.waitFor());
      await trash.click();
      const { t: ui } = uiTranslation.scopedT("en-US");
      await page.getByText(ui("widgets.errorBoundary.notLoaded")).waitFor();
      await trash.waitFor();
      await page.unroute(code);
      await page
        .getByRole("button", { name: ui("widgets.errorBoundary.retry") })
        .click();
      await page.getByText(revisions("widget.trashEmptyTitle")).waitFor();
    },
  );
});
