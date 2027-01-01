"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormDescription,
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
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import { TripPurpose } from "../../enum";
import { scopedTranslation } from "../../i18n";
import travelOrdersDefinition from "../../orders/list/definition";
import type update from "../[tripId]/update/definition";
import { matchesTravelDrive } from "./trip-order";

const NO_ORDER = "standalone";

/** Which business trip a drive belongs to; only matching trips are offered. */
export function TravelOrderSelect({
  companyId,
  vehicleAssetId,
}: {
  companyId: string | undefined;
  vehicleAssetId: string | undefined;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const disabled = useWidgetDisabled();
  const form = useWidgetForm<typeof update.POST>();
  const [travelOrderId, driverEmployeeId, purpose, tripDate] = form.watch([
    "travelOrderId",
    "driverEmployeeId",
    "purpose",
    "tripDate",
  ]);
  const day = formatAccountingDateInput(tripDate);
  const lookUp =
    Boolean(companyId && vehicleAssetId && day) &&
    purpose === TripPurpose.BUSINESS;
  const orders = useApiQuery({
    endpoint: travelOrdersDefinition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: lookUp },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const loading = lookUp && orders.isLoadingFresh;
  const eligible =
    lookUp && !loading
      ? (orders.data?.orders.filter((candidate) =>
          matchesTravelDrive(candidate, {
            vehicleAssetId,
            driverEmployeeId,
            purpose,
            tripDate: day,
          }),
        ) ?? [])
      : [];
  const invalid = Boolean(
    !loading &&
    travelOrderId &&
    !eligible.some((candidate) => candidate.id === travelOrderId),
  );
  return (
    <FormField
      control={form.control}
      name="travelOrderId"
      render={({ field: input }) => (
        <FormItem className="flex min-w-0 flex-col space-y-0 gap-1.5">
          <FormLabel className="flex min-h-6 items-center">
            {t("fields.travelOrderId")}
          </FormLabel>
          <Select
            value={input.value ?? NO_ORDER}
            disabled={disabled || (!input.value && eligible.length === 0)}
            onValueChange={(id) =>
              input.onChange(id === NO_ORDER ? undefined : id)
            }
          >
            <FormControl>
              <SelectTrigger
                className="h-10 min-w-0 [&>span]:truncate [&>svg]:shrink-0"
                ref={input.ref}
              >
                <SelectValue />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value={NO_ORDER}>{t("trip.noOrder")}</SelectItem>
              {travelOrderId && invalid && (
                <SelectItem value={travelOrderId} disabled>
                  {t("trip.orderIneligible")}
                </SelectItem>
              )}
              {eligible.map((candidate) => (
                <SelectItem key={candidate.id} value={candidate.id}>
                  {`${candidate.destination} · ${candidate.orderNumber} · ${candidate.employeeName}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {eligible.length > 0 && (
            <FormDescription>{t("trip.linkHelp")}</FormDescription>
          )}
          {invalid && (
            <Div className="text-sm text-destructive">
              {t("trip.orderIneligible")}
            </Div>
          )}
          <FormMessage t={t} />
        </FormItem>
      )}
    />
  );
}
