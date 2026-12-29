import { createScopedTranslation } from "../../core/i18n/core/scoped-translation";
import { translations as errorsEn } from "../error-monitor/logs/i18n/en";
import { translations as operationsEn } from "../operations-summary/i18n/en";

function withErrorFigures(
  operations: typeof operationsEn,
  errors: typeof errorsEn,
): typeof operationsEn & Pick<typeof errorsEn, "get" | "widget"> {
  return { ...operations, get: errors.get, widget: errors.widget };
}

export const scopedTranslation = createScopedTranslation({
  en: withErrorFigures(operationsEn, errorsEn),
  de: () =>
    withErrorFigures(
      require("../operations-summary/i18n/de").translations,
      require("../error-monitor/logs/i18n/de").translations,
    ),
  es: () =>
    withErrorFigures(
      require("../operations-summary/i18n/es").translations,
      require("../error-monitor/logs/i18n/es").translations,
    ),
  fr: () =>
    withErrorFigures(
      require("../operations-summary/i18n/fr").translations,
      require("../error-monitor/logs/i18n/fr").translations,
    ),
  hi: () =>
    withErrorFigures(
      require("../operations-summary/i18n/hi").translations,
      require("../error-monitor/logs/i18n/hi").translations,
    ),
  id: () =>
    withErrorFigures(
      require("../operations-summary/i18n/id").translations,
      require("../error-monitor/logs/i18n/id").translations,
    ),
  it: () =>
    withErrorFigures(
      require("../operations-summary/i18n/it").translations,
      require("../error-monitor/logs/i18n/it").translations,
    ),
  pl: () =>
    withErrorFigures(
      require("../operations-summary/i18n/pl").translations,
      require("../error-monitor/logs/i18n/pl").translations,
    ),
  pt: () =>
    withErrorFigures(
      require("../operations-summary/i18n/pt").translations,
      require("../error-monitor/logs/i18n/pt").translations,
    ),
  sk: () =>
    withErrorFigures(
      require("../operations-summary/i18n/sk").translations,
      require("../error-monitor/logs/i18n/sk").translations,
    ),
});
