"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useJustSaved } from "next-vibe/unified-ui/hooks/use-just-saved";
import { type JSX, useEffect } from "react";

import { VehicleOwnership } from "../enum";
import { scopedTranslation } from "../i18n";
import logbook from "../logbook/list/definition";
import { carName } from "../shared/car-name";

const NO_CAR = "none";

/** Opens the form of a new car and comes back when it is saved. */
export function useAddCar(
  companyId: string | undefined,
  ownership?: (typeof VehicleOwnership)[keyof typeof VehicleOwnership],
): () => void {
  const { push } = useWidgetNavigation();
  return () => {
    void import("./definition").then(({ default: def }) =>
      push(def.POST, {
        data: { companyId, ownership },
        popNavigationOnSuccess: 1,
      }),
    );
  };
}

/** Which car. A form also offers to add one; the logbook has its own button. */
export function FleetVehiclePicker({
  companyId,
  owner,
  optional = false,
  canAdd = false,
}: {
  companyId: string | undefined;
  /** Only cars of the company, or only private ones. */
  owner?: "company" | "private";
  optional?: boolean;
  canAdd?: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<typeof logbook.GET>();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const { data } = useApiQuery({
    endpoint: logbook.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const addCar = useAddCar(
    companyId,
    owner === "private" ? VehicleOwnership.PRIVATE : undefined,
  );
  const vehicles = (data?.vehicles ?? []).filter(
    ({ ownership }) =>
      !owner ||
      (ownership === VehicleOwnership.PRIVATE) === (owner === "private"),
  );
  // A car added from this form is the one meant. So is the only one there is.
  const savedId = useJustSaved();
  const obvious = canAdd
    ? (vehicles.find(({ id }) => id === savedId)?.id ??
      (vehicles.length === 1 && !optional ? vehicles[0]?.id : undefined))
    : undefined;
  useEffect(() => {
    if (obvious && !form.getValues("vehicleId")) {
      form.setValue("vehicleId", obvious);
    }
  }, [form, obvious]);
  // A car of the other kind stays behind when the way of travelling changes.
  const chosen = form.watch("vehicleId");
  const foreign =
    Boolean(owner && data && chosen) &&
    !vehicles.some(({ id }) => id === chosen);
  useEffect(() => {
    if (foreign) {
      form.setValue("vehicleId", undefined);
    }
  }, [foreign, form]);
  // Without any car the page says so itself.
  const nothingToChoose =
    vehicles.length === 0 && (optional || (data !== undefined && !canAdd));
  if (!interactive || nothingToChoose) {
    return null;
  }

  const missing = canAdd && form.formState.isSubmitted && !chosen;
  return (
    <FieldProblemsProvider
      value={{
        vehicleId: missing
          ? t(
              owner === "company"
                ? "errors.vehicleRequired"
                : "logbook.chooseCar",
            )
          : undefined,
      }}
    >
      <FormField
        control={form.control}
        name="vehicleId"
        render={({ field }) => (
          <FormItem className="min-w-0 space-y-1.5">
            <FormLabel className="flex min-h-6 items-center">
              {t("fields.vehicleId")}
              {canAdd ? (
                <Span className="ml-1 font-bold text-info">*</Span>
              ) : null}
            </FormLabel>
            {vehicles.length > 0 || !data ? (
              <Select
                value={
                  typeof field.value === "string"
                    ? field.value
                    : optional
                      ? NO_CAR
                      : ""
                }
                onValueChange={(id) => {
                  field.onChange(id === NO_CAR ? undefined : id);
                }}
                disabled={disabled || !data}
                name={field.name}
              >
                <FormControl>
                  <SelectTrigger
                    className="h-10 min-w-0 [&>span]:truncate [&>svg]:shrink-0"
                    ref={field.ref}
                  >
                    <SelectValue placeholder={t("logbook.chooseVehicle")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {optional ? (
                    <SelectItem value={NO_CAR}>{t("create.noCar")}</SelectItem>
                  ) : null}
                  {vehicles.map((car) => (
                    <SelectItem key={car.id} value={car.id}>
                      {carName(car)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Div className="text-sm text-muted-foreground">
                {`${t("logbook.noVehicles")}. ${data.canManageCars ? "" : t("logbook.askForCar")}`.trim()}
              </Div>
            )}
            {canAdd && !chosen && data?.canManageCars ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={addCar}
              >
                {t("vehicle.title")}
              </Button>
            ) : null}
            <FormMessage t={t} />
          </FormItem>
        )}
      />
    </FieldProblemsProvider>
  );
}
