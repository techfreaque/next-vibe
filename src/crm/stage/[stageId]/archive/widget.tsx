"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CrmStageArchiveWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <CrmFormPage
      title={t("stageArchive.title")}
      description={t("stageArchive.description")}
      consequence={t("stageArchive.widget.consequence")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "stageArchive.title", variant: "destructive" }}
        />
      }
      done={data?.stage !== undefined}
      doneTitle={t("stageArchive.success.title")}
      doneMessage={t("stageArchive.success.description")}
    />
  );
}
