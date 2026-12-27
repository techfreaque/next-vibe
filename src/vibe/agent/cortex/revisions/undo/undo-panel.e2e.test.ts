/**
 * E2E: getting files back on the Cortex page. A deleted file waits in the
 * trash and comes back from there, and what one change did is undone from the
 * list of changes. Each step is read back from the file itself.
 */

import { describe, expect } from "bun:test";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Locator } from "playwright";

import { until } from "../../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import { getNode } from "../../repository";
import writeEndpoints from "../../write/definition";
import { scopedTranslation } from "../i18n";

const FILE = "/documents/travel.md";
const { t } = scopedTranslation.scopedT("en-US");

async function save(
  user: JwtPrivatePayloadType,
  content: string,
): Promise<void> {
  const saved = await sendTestRequest({
    endpoint: writeEndpoints.POST,
    data: { path: FILE, content, createParents: true },
    user,
    toolExecutionContext: undefined,
  });
  expect(saved.success, saved.message).toBe(true);
}

describe("E2E: getting files back on the Cortex page", () => {
  const e2e = useE2E("cortex/undo-panel");

  e2e.it(
    "restores a deleted file and undoes a change",
    async ({ page, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("undo-panel", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await save(owner.user, "Hotel up to 100 euros.");
      await save(owner.user, "Hotel up to 120 euros.");
      const holds = async (part: string): Promise<boolean> =>
        (await getNode(owner.user.id, FILE))?.content?.includes(part) ?? false;
      const button = (name: string): Locator =>
        page.getByRole("button", { name, exact: true });

      await gotoReady(`/cortex?path=${encodeURIComponent(FILE)}`, async () => {
        await button("Delete").waitFor();
      });
      await button("Delete").click();
      await page.getByRole("alertdialog").getByText("trash").waitFor();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Delete", exact: true })
        .click();
      await until(
        "the file is deleted",
        async () => (await getNode(owner.user.id, FILE)) === null,
      );

      await button(t("trash.title")).click();
      const panel = page.getByRole("dialog");
      await panel.getByText(FILE).waitFor();
      await panel.getByRole("button", { name: t("widget.restore") }).click();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: t("widget.confirmProceed") })
        .click();
      await until("the file is back", () => holds("120 euros"));
      // The list follows by itself.
      await panel.getByText(t("widget.trashEmptyTitle")).waitFor();
      await page.keyboard.press("Escape");
      await panel.waitFor({ state: "detached" });

      await save(owner.user, "Hotel up to 140 euros.");
      await button(t("changes.title")).click();
      await panel
        .getByRole("button", { name: t("widget.undoChange") })
        .first()
        .click();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: t("undo.submitButton.label") })
        .click();
      await until("the last change is undone", () => holds("120 euros"));
    },
  );
});
