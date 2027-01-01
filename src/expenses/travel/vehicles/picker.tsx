"use client";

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
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import logbook from "../logbook/list/definition";

export function FleetVehiclePicker({
  companyId,
  onVehicleChange,
}: {
  companyId: string | undefined;
  onVehicleChange?: () => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const { data } = useApiQuery({
    endpoint: logbook.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const vehicles = data?.vehicles ?? [];
  if (!interactive) {
    return null;
  }

  return (
    <FormField
      control={form.control}
      name="vehicleAssetId"
      render={({ field }) => (
        <FormItem className="min-w-0 space-y-1.5">
          <FormLabel className="flex min-h-6 items-center">
            {t("fields.vehicleAssetId")}
          </FormLabel>
          <Select
            value={typeof field.value === "string" ? field.value : ""}
            onValueChange={(id) => {
              field.onChange(id);
              onVehicleChange?.();
            }}
            disabled={disabled || vehicles.length === 0}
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
              {vehicles.map(({ id, name, plate }) => (
                <SelectItem key={id} value={id}>
                  {name} ({plate})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {data && vehicles.length === 0 && (
            <Div className="text-sm text-muted-foreground">
              {t("logbook.noVehicles")}
            </Div>
          )}
          <FormMessage t={t} />
        </FormItem>
      )}
    />
  );
}
