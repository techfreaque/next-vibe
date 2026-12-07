"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorPriceFormPage } from "../../form-page";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorPriceArchiveWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <VendorPriceFormPage
      title={t("archive.title")}
      description={t("archive.description")}
      consequence={t("archive.consequence")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "archive.title", variant: "destructive" }}
        />
      }
      done={data?.vendorPrice !== undefined}
      doneTitle={t("archive.success.title")}
      doneMessage={t("archive.success.description")}
    />
  );
}
