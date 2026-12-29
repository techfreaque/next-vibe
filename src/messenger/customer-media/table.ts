import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation as studioTranslation } from "next-vibe/agent/media/media-studio/history/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import type { InternalMailContent } from "@/messenger/internal-mail";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";

import { scopedTranslation } from "./i18n";
import type { CustomerMedia } from "./schema";

type MediaTables = NonNullable<InternalMailContent["tables"]>;

export function customerMediaTables(
  media: CustomerMedia | undefined,
  locale: CountryLanguage,
): MediaTables {
  if (!media?.rows.length) {
    return [];
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { t: studioT } = studioTranslation.scopedT(locale);
  const intl = stableIntlLocale(locale);
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 6 });
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const columns = [
    studioT("get.response.kind"),
    t("jobs"),
    t("failures"),
    studioT("get.response.credits"),
    t("share"),
    studioT("get.response.modelName"),
  ];
  function table(
    title: string,
    usage: Pick<CustomerMedia, "rows" | "totalCredits">,
  ): MediaTables[number] {
    return {
      title,
      columns,
      rows: CREATE_KINDS.flatMap((kind) => {
        const row = usage.rows.find((entry) => entry.kind === kind);
        if (!row) {
          return [];
        }
        const models = new Set(
          row.models.map((id) => getInternalMailModelName(id) ?? id),
        );
        return [
          [
            studioT(`widget.kinds.${kind}`),
            number.format(row.jobs),
            number.format(row.failures),
            number.format(row.credits),
            usage.totalCredits > 0
              ? percent.format(row.credits / usage.totalCredits)
              : "",
            [...models].join(", "),
          ],
        ];
      }),
    };
  }
  return [
    table(t("title"), media),
    ...(media.afterCancellation
      ? [table(t("afterCancellation"), media.afterCancellation)]
      : []),
  ];
}
