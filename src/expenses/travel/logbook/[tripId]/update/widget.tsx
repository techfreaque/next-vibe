"use client";

import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DriveFields, useReadingProblem } from "../../shared/drive-form";
import { useCarBook } from "../../shared/use-car-book";
import { useDrive } from "../../shared/use-drive";
import type definition from "./definition";

export function VehicleTripUpdateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.POST>();
  const { drive, problem } = useDrive(form.watch("tripId"));
  const book = useCarBook(drive?.companyId, drive?.vehicleId);
  const { blocks } = useReadingProblem();
  const c = field.children;
  useFillFromSaved(form, drive, (fill, saved) => {
    fill("tripDate", new Date(saved.tripDate));
    fill("route", saved.route);
    fill("occasion", saved.occasion ?? undefined);
    fill("purpose", saved.purpose);
    fill("odometerStart", saved.odometerStart);
    fill("odometerEnd", saved.odometerEnd);
    fill("driverEmployeeId", saved.driverEmployeeId ?? undefined);
    fill("travelOrderId", saved.travelOrder?.id);
    fill("fuelLitres", saved.fuelLitres || undefined);
    fill("fuelCost", saved.fuelCost || undefined);
  });

  // Nobody types into fields that the saved drive is about to fill.
  if (interactive && !drive) {
    return (
      <AdminForm title={t("driveUpdate.title")}>
        {problem ? (
          <ResultBanner variant="warning" title={problem} />
        ) : (
          <LoadingBlock />
        )}
      </AdminForm>
    );
  }

  return (
    <AdminForm
      about={
        drive
          ? `${formatDocDate(drive.tripDate, locale)} · ${drive.vehicleName}`
          : undefined
      }
      title={t("driveUpdate.title")}
      description={t("driveUpdate.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "driveUpdate.submit" }}
          disabled={blocks}
        />
      }
      status={null}
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner variant="success" title={t("driveUpdate.success")} />
        ) : undefined
      }
    >
      <DriveFields
        fields={c}
        companyId={drive?.companyId}
        vehicleId={drive?.vehicleId}
        tripId={drive?.id}
        book={book}
        driver={
          drive?.driverEmployeeId && drive.driverName
            ? { id: drive.driverEmployeeId, name: drive.driverName }
            : undefined
        }
      />
      <TextFieldWidget fieldName="changeReason" field={c.changeReason} />
    </AdminForm>
  );
}
