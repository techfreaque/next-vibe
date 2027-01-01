"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useDrive } from "../../shared/use-drive";
import type definition from "./definition";

export function VehicleTripCancelWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const { drive } = useDrive(form.watch("tripId"));
  return (
    <AdminForm
      about={
        drive
          ? `${formatDocDate(drive.tripDate, locale)} · ${drive.route || t("drive.privateRoute")} · ${drive.odometerEnd - drive.odometerStart} km`
          : undefined
      }
      title={t("driveCancel.title")}
      description={t("driveCancel.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "driveCancel.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner variant="success" title={t("driveCancel.success")} />
        ) : undefined
      }
    >
      <TextFieldWidget
        fieldName="changeReason"
        field={field.children.changeReason}
      />
    </AdminForm>
  );
}
