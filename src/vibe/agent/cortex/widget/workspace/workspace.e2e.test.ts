/**
 * E2E: naming a file with the keyboard only. The name field opens out of a
 * menu that hands the focus back when it closes, so the first letters were
 * lost while both asked for the focus.
 */

import { describe, expect } from "bun:test";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";

import { until } from "../../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import { getNode } from "../../repository";
import { scopedTranslation } from "../i18n";

const { t } = scopedTranslation.scopedT("en-US");

describe("E2E: naming files in the Cortex workspace", () => {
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
});
