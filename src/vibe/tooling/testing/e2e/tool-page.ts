// Testing infrastructure - messages are for test debugging, not end users

import type { Page } from "playwright";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation as helpTranslation } from "../../../help-tool/i18n";
import { scopedTranslation as widgetTranslation } from "../../../unified-ui/hooks/i18n";

/** An object or list printed as it came from the server. */
const RAW_DATA = /^\s*[[{]\s*\n\s*(?:"[\w.-]+":|\{)/m;

/**
 * Why a person could not work with the tool page that is open, else nothing.
 * All of these answer with status 200, so the status proves nothing.
 */
export async function toolPageFault(
  page: Page,
  locale: CountryLanguage,
): Promise<string | undefined> {
  const text = await page.locator("body").innerText();
  const { t: widgetT } = widgetTranslation.scopedT(locale);
  const { t: helpT } = helpTranslation.scopedT(locale);
  if (text.includes(widgetT("widgets.toolUnavailable.unknownTitle"))) {
    return "leads to no tool";
  }
  if (text.includes(helpT("erp.overview.noCompany"))) {
    return "asks for a company";
  }
  if (RAW_DATA.test(text)) {
    return "shows raw data";
  }
  // The heading comes with the tool: without it the page is still loading.
  return (await page.locator("h1").filter({ visible: true }).count()) === 0
    ? "did not load"
    : undefined;
}
