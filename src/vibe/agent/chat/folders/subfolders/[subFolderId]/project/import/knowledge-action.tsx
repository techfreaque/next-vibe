"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type projectDefinition from "../definition";
import { scopedTranslation } from "./i18n";

export function StoryImportKnowledgeAction(): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<typeof projectDefinition.GET>();
  const navigation = useWidgetNavigation();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        const subFolderId = form.getValues().subFolderId;
        if (!subFolderId) {
          return;
        }
        const { default: endpoints } = await import("./definition");
        navigation.push(endpoints.GET, { urlPathParams: { subFolderId } });
      }}
    >
      {t("title")}
    </Button>
  );
}
