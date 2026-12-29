import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { scopedTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import { errors, type Locator, type Page } from "playwright";
import { expect } from "vitest";

/** Use the page's normal recovery when Atlas rejects a read before routing it. */
export async function waitForAtlasRead(
  page: Page,
  locale: CountryLanguage,
  expected: Locator,
): Promise<void> {
  const retry = page
    .getByRole("button", {
      name: scopedTranslation.scopedT(locale).t("retry"),
      exact: true,
    })
    .filter({ visible: true })
    .first();

  for (let attempt = 0; attempt < 3; attempt++) {
    await expected.or(retry).first().waitFor();
    if (await expected.isVisible()) {
      return;
    }
    try {
      await retry.click({ timeout: 2_500 });
    } catch (error) {
      // A retry can disappear as the workspace finishes replacing a failed read.
      expect(error).toBeInstanceOf(errors.TimeoutError);
    }
    await retry.waitFor({ state: "hidden" });
  }
  await expected.waitFor();
}
