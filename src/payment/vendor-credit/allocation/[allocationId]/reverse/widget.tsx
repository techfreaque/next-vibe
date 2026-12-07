"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorCreditAllocationReverseWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const note = data?.note;

  return (
    <AdminForm
      title={t("allocationReverse.title")}
      description={t("allocationReverse.description")}
      backButton={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
            className="-ml-1 gap-1.5 self-start"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("get.widget.back")}
          </Button>
        ) : undefined
      }
      primaryAction={
        note ? (
          <Button type="button" onClick={() => navigation.pop()}>
            {t("get.widget.select")}
          </Button>
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "allocationReverse.widget.submit" }}
          />
        )
      }
    >
      <FormAlertWidget field={{}} />
      {note ? (
        <ResultBanner
          variant="success"
          title={t("allocationReverse.success.title")}
          message={t("allocationReverse.success.description")}
        />
      ) : (
        <ResultBanner
          variant="warning"
          title={t("allocationReverse.title")}
          message={t("allocationReverse.widget.consequence")}
        />
      )}
    </AdminForm>
  );
}
