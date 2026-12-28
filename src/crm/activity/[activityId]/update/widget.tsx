"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { pickerDateFromUtcDay } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { CrmFields, CrmFormPage } from "../../../shared/form-page";
import { ActivityAssigneePicker } from "../../shared/assignee-picker";
import definition from "./definition";

const activityRead = { GET: definition.GET };

export function CrmActivityUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const activityId = form.watch("activityId");
  const assignee = form.watch("assignedUserId");
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { activityId: activityId ?? "" },
        queryOptions: { enabled: !!activityId },
      },
    }),
    [activityId],
  );
  const { read } = useEndpoint(activityRead, options, logger, user);
  const saved = read?.data?.activity.id === activityId ? read?.data : undefined;
  const filledFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!saved || filledFor.current === saved.activity.id) {
      return;
    }
    filledFor.current = saved.activity.id;
    form.setValue("summary", saved.activity.summary);
    form.setValue("kind", saved.activity.kind);
    form.setValue("dueDate", pickerDateFromUtcDay(saved.activity.dueDate));
    form.setValue("note", saved.note ?? undefined);
  }, [saved, form]);

  return (
    <CrmFormPage
      title={data?.activity.summary ?? t("activityUpdate.title")}
      description={t("activityUpdate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        saved && (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "widget.save" }}
          />
        )
      }
      done={data?.activity !== undefined}
      doneTitle={t("activityUpdate.success.title")}
      doneMessage={t("activityUpdate.success.description")}
    >
      {read?.error ? (
        <EmptyBlock title={read.error.message} />
      ) : saved ? (
        <>
          <TextFieldWidget fieldName="summary" field={field.children.summary} />
          <CrmFields>
            <SelectFieldWidget fieldName="kind" field={field.children.kind} />
            <DateFieldWidget
              fieldName="dueDate"
              field={field.children.dueDate}
            />
            <ActivityAssigneePicker
              companyId={saved.companyId}
              value={
                assignee === undefined
                  ? saved.activity.assignedUserId
                  : assignee
              }
              savedName={
                assignee === undefined ? saved.assignedName : undefined
              }
              onChange={(value) =>
                form.setValue("assignedUserId", value, { shouldDirty: true })
              }
            />
          </CrmFields>
          <TextareaFieldWidget fieldName="note" field={field.children.note} />
        </>
      ) : (
        <LoadingBlock />
      )}
    </CrmFormPage>
  );
}

export function CrmActivityDetailsWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={data?.activity.summary ?? t("response.activity")}
      />
      {data && (
        <DetailGrid columns={2}>
          <DetailField
            label={t("response.kind")}
            value={t(data.activity.kind)}
          />
          <DetailField
            label={t("response.assignedName")}
            value={data.assignedName ?? t("fields.assignedUserId.unassigned")}
          />
          {data.activity.dueDate && (
            <DetailField
              label={t("response.dueDate")}
              value={formatDocDate(data.activity.dueDate, locale)}
            />
          )}
          {data.note && (
            <DetailField label={t("response.note")} value={data.note} />
          )}
        </DetailGrid>
      )}
    </WidgetShell>
  );
}
