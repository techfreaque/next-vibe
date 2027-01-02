import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import definition from "./definition";
import { DetailsDisplay } from "./enum";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const SETTINGS_PATH = "/user/settings";

describe("E2E: thinking and tool call preferences", () => {
  const e2e = useE2E("chat-details-display");

  e2e.it(
    "defaults to Compact and keeps explicit choices after reload",
    async ({ page, gotoReady, loginAs, uniqueEmail, cleanup, capture }) => {
      const account = await createTestUser(uniqueEmail("chat-details"));
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }

      const { user } = account.data;
      cleanup(() => deleteTestUser(user.id));
      await loginAs(user);

      const picker = page.getByRole("combobox", {
        name: t("post.detailsDisplay.label"),
        exact: true,
      });
      await gotoReady(SETTINGS_PATH, () => picker.waitFor());
      // Empty while the settings load.
      await picker.filter({ hasText: /\S/ }).waitFor();
      expect((await picker.innerText()).trim()).toBe(
        t("enums.detailsDisplay.compact"),
      );

      await picker.click();
      expect(
        await page
          .getByRole("option", { name: t("enums.detailsDisplay.compact"), exact: true })
          .count(),
      ).toBe(1);

      const save = await capture(definition.POST, () =>
        page
          .getByRole("option", { name: t("enums.detailsDisplay.auto"), exact: true })
          .click(),
      );
      expect(save.response.success).toBe(true);
      expect(save.requestBody).toMatchObject({ detailsDisplay: DetailsDisplay.AUTO });

      await gotoReady(SETTINGS_PATH, () => picker.waitFor());
      // Empty while the settings load.
      await picker.filter({ hasText: /\S/ }).waitFor();
      expect((await picker.innerText()).trim()).toBe(
        t("enums.detailsDisplay.auto"),
      );
    },
  );
});
