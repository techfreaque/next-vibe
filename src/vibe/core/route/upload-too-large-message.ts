import type { CountryLanguage } from "../i18n/core/config";
import { toIntlLocale } from "../i18n/core/language-utils";
import type { TranslatedKeyType } from "../i18n/core/scoped-translation";
import { scopedTranslation } from "../i18n/shared";
import { MAX_UPLOAD_BYTES } from "./body-limit";

/** What a person reads when the files of one send are over the limit. */
export function getUploadTooLargeMessage(
  uploadBytes: number,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const formatMegabytes = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  // Round the refused total up so a file just above the cap cannot appear
  // to have the same size as the cap.
  const bytesPerMegabyte = 1024 * 1024;
  const roundedUploadMegabytes =
    Math.ceil((uploadBytes * 10) / bytesPerMegabyte) / 10;
  return t("errors.uploadTooLargeDetail", {
    size: formatMegabytes.format(roundedUploadMegabytes),
    limit: formatMegabytes.format(MAX_UPLOAD_BYTES / bytesPerMegabyte),
  });
}
