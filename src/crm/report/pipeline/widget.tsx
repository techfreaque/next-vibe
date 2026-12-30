"use client";

import { Choice } from "next-vibe/dataflow/dashboard/widget/block-editor";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { type JSX, useMemo } from "react";

import membersDefinition from "@/companies/[companyId]/members/list/definition";

import { UNASSIGNED_SALESPERSON } from "../../figures/filters";
import type definition from "./definition";

const ALL = "all";

function PipelineFilters({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const view = useWidgetValue<typeof definition.GET>()?.view;
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = view?.companyId ?? form?.getValues("companyId");
  const ownerUserId = form?.watch("ownerUserId");
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId: companyId ?? "" },
        queryOptions: { enabled: !!companyId },
      },
    }),
    [companyId],
  );
  const { read } = useEndpoint(membersDefinition, options, logger, user);

  return (
    <Div className="grid gap-3 @sm:grid-cols-2 @2xl:max-w-4xl @2xl:grid-cols-3 @lg:col-span-2">
      <DateFieldWidget
        fieldName="from"
        field={field.children.from}
        utcCalendarDay
      />
      <DateFieldWidget
        fieldName="to"
        field={field.children.to}
        utcCalendarDay
      />
      {companyId && (
        <Choice
          label={t("fields.ownerUserId.label")}
          value={ownerUserId ?? ALL}
          options={[
            { value: ALL, label: t("pipelineReport.allSalespeople") },
            {
              value: UNASSIGNED_SALESPERSON,
              label: t("pipelineReport.widget.noOwner"),
            },
            ...(read?.data?.members ?? []).map(({ userId, name, email }) => ({
              value: userId,
              label: name ?? email ?? t("fields.ownerUserId.label"),
            })),
          ]}
          onSelect={(value) =>
            form?.setValue("ownerUserId", value === ALL ? undefined : value, {
              shouldDirty: true,
            })
          }
        />
      )}
    </Div>
  );
}

export function CrmPipelineReportWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <SenseDashboardWidget
      compactActions
      compactSecondaryActions={2}
      filters={
        <AdminFormMore title={t("inquiry.filters")}>
          <PipelineFilters field={field} />
        </AdminFormMore>
      }
    />
  );
}
