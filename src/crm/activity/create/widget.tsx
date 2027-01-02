"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { utcDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { CrmActivityKind } from "../../enum";
import opportunityDefinition from "../../opportunity/[opportunityId]/get/definition";
import { CrmFields, CrmFormPage } from "../../shared/form-page";
import { ActivityAssigneePicker } from "../shared/assignee-picker";
import type definition from "./definition";

export function CrmActivityCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const selectedOpportunityId = form.watch("opportunityId");
  const assignedUserId = form.watch("assignedUserId");
  const recordCall = form.watch("completedCallNote") !== undefined;
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { opportunityId: selectedOpportunityId ?? "" },
        queryOptions: { enabled: !!selectedOpportunityId },
      },
    }),
    [selectedOpportunityId],
  );
  const { read } = useEndpoint(opportunityDefinition, options, logger, user);
  const previousOpportunity = useRef(selectedOpportunityId);
  useEffect(() => {
    if (previousOpportunity.current !== selectedOpportunityId) {
      previousOpportunity.current = selectedOpportunityId;
      form.setValue("assignedUserId", undefined, { shouldValidate: true });
    }
  }, [selectedOpportunityId, form]);
  // Most next steps are a call; the type stays one click away.
  const kind = form.watch("kind");
  useEffect(() => {
    if (kind === undefined) {
      form.setValue("kind", CrmActivityKind.CALL);
    }
  }, [kind, form]);
  const opportunityId = data?.activity.opportunityId;
  const openOpportunity = (): void => {
    if (!opportunityId) {
      return;
    }
    void import("../../opportunity/[opportunityId]/get/definition").then(
      (def) =>
        navigation.replace(def.default.GET, {
          urlPathParams: { opportunityId },
        }),
    );
  };
  const assignee = (
    <ActivityAssigneePicker
      companyId={
        read?.data?.id === selectedOpportunityId
          ? read?.data?.companyId
          : undefined
      }
      value={assignedUserId}
      create
      onChange={(value) =>
        form.setValue("assignedUserId", value, { shouldDirty: true })
      }
    />
  );
  const summary = (
    <TextFieldWidget fieldName="summary" field={field.children.summary} />
  );
  const note = (
    <TextareaFieldWidget fieldName="note" field={field.children.note} />
  );
  const chooseTomorrow = (): void => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    form.setValue("dueDate", utcDayFromPickerDate(tomorrow), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  // Without a next step the answer carries the finished call and its old date.
  const date = data?.activity.doneAt ? null : data?.activity.dueDate;
  const title = recordCall ? "inquiry.recordCall" : "activityCreate.title";
  const followup = date
    ? t("inquiry.callDate", { date: formatDocDate(date, locale) })
    : t("inquiry.noNextCall");
  return (
    <CrmFormPage
      title={t(title)}
      description={
        recordCall || data ? undefined : t("activityCreate.description")
      }
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.activity !== undefined}
      doneTitle={
        data?.recordedCall
          ? t("inquiry.callSaved")
          : t("activityCreate.success.title")
      }
      doneMessage={
        data?.recordedCall
          ? followup
          : date
            ? `${t("activityCreate.success.description")} ${formatDocDate(date, locale)}`
            : t("activityCreate.success.description")
      }
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <EntityPickerFieldWidget
        fieldName="opportunityId"
        field={field.children.opportunityId}
      />
      {recordCall ? (
        <>
          <TextareaFieldWidget
            fieldName="completedCallNote"
            field={field.children.completedCallNote}
          />
          <DateFieldWidget
            fieldName="dueDate"
            utcCalendarDay
            field={{
              ...field.children.dueDate,
              label: "inquiry.nextCall",
              description: "inquiry.nextCallHint",
            }}
          />
          <AdminFormMore
            title={t("widget.sectionMore")}
            expanded={Boolean(form.formState.errors.summary)}
          >
            {summary}
            {assignee}
            {note}
          </AdminFormMore>
        </>
      ) : (
        <>
          {summary}
          <CrmFields>
            <SelectFieldWidget fieldName="kind" field={field.children.kind} />
            <Div className="flex min-w-0 flex-col gap-1">
              <DateFieldWidget
                fieldName="dueDate"
                field={field.children.dueDate}
                utcCalendarDay
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="self-start"
                onClick={chooseTomorrow}
              >
                {t("inquiry.tomorrow")}
              </Button>
            </Div>
            {assignee}
          </CrmFields>
          {note}
        </>
      )}
    </CrmFormPage>
  );
}
