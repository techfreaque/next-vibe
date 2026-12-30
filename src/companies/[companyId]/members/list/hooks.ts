"use client";

import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";

import { scopedTranslation } from "./i18n";

export function useCompanyAccess(): {
  label: string;
  open: (companyId: string) => void;
} {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const openRelated = useRelatedEntityNavigation();
  return {
    label: t("get.titleShort"),
    open: (companyId) =>
      openRelated(
        () => import("./definition").then(({ default: list }) => list.GET),
        { urlPathParams: { companyId } },
      ),
  };
}
