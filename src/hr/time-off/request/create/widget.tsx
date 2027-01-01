"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import employeeDefinition from "../../../employee/[employeeId]/get/definition";
import { TimeOffRequestStatus, TimeOffUnit } from "../../../enum";
import { HrActionPage } from "../../../shared/action-page";
import {
  useAmountLabel,
  useOpenTeam,
  useTimeOffResult,
} from "../../../shared/widget-parts";
import { countLeaveDays } from "../../../shared/work-calendar";
import balanceDefinition from "../../balance/definition";
import { LeaveDayCount } from "./day-count";
import type definition from "./definition";

export function TimeOffRequestCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const response = useWidgetValue<typeof definition.POST>();
  const saved = response?.request;
  const addedAllowance = response?.addedAllowance;
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const submitting = useWidgetIsSubmitting();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const amount = useAmountLabel();
  const openTeam = useOpenTeam();
  const result = useTimeOffResult(undefined);
  const c = field.children;
  const employeeId = form?.watch("employeeId") ?? "";
  const typeId = form?.watch("typeId") ?? "";
  const startDate = formatAccountingDateInput(form?.watch("startDate"));
  const endDate =
    formatAccountingDateInput(form?.watch("endDate")) ?? startDate;
  const year = startDate ? Number(startDate.slice(0, 4)) : undefined;
  const recordNow = form?.watch("recordNow");
  const hours = Number(form?.watch("hours")) || 0;
  const workspaceCompanyId = useToolCompanyId();

  // Existing callers can still create drafts by omitting recordNow.
  useEffect(() => {
    if (interactive && recordNow === undefined) {
      form?.setValue("recordNow", true);
    }
  }, [form, interactive, recordNow]);

  const { data: employee } = useApiQuery({
    endpoint: employeeDefinition.GET,
    urlPathParams: { employeeId },
    options: { enabled: interactive && !saved && employeeId !== "" },
    logger,
    user,
  });
  const { data: balanceData } = useApiQuery({
    endpoint: balanceDefinition.GET,
    requestData: { companyId: workspaceCompanyId, employeeId, year },
    options: {
      enabled: interactive && !saved && employeeId !== "",
    },
    logger,
    user,
  });
  const companyId = balanceData?.selectedCompanyId ?? workspaceCompanyId;
  const balance = balanceData?.balances.find(
    (row) => row.employeeId === employeeId && row.typeId === typeId,
  );
  // The kinds of leave belong to the company: only a person of another company
  // makes the chosen one invalid.
  const typeIsForeign =
    typeId !== "" &&
    balance === undefined &&
    Boolean(balanceData?.balances.some((row) => row.employeeId === employeeId));
  useEffect(() => {
    if (interactive && typeIsForeign) {
      form.resetField("typeId", { defaultValue: "" });
    }
  }, [form, interactive, typeIsForeign]);
  const invalidOrder = Boolean(startDate && endDate && startDate > endDate);
  const counted =
    employee && startDate && endDate && !invalidOrder
      ? countLeaveDays(startDate, endDate, employee, employee.workplace)
      : undefined;
  const days = balance?.unit === TimeOffUnit.DAYS ? counted?.days : undefined;
  const requested = balance?.unit === TimeOffUnit.HOURS ? hours : days;
  const shortage =
    balance &&
    balance.remaining !== null &&
    ((requested !== undefined && requested > balance.remaining) ||
      balance.remaining === 0);
  const missing =
    requested !== undefined && balance && balance.remaining !== null
      ? Math.max(0, Math.round((requested - balance.remaining) * 100) / 100)
      : 0;
  const canGrantAndRecord = Boolean(
    shortage &&
    employee?.canWrite &&
    recordNow &&
    year &&
    endDate?.startsWith(String(year)) &&
    requested &&
    missing > 0 &&
    !invalidOrder,
  );
  const crossesYear = Boolean(
    startDate &&
    endDate &&
    balance &&
    balance.remaining !== null &&
    startDate.slice(0, 4) !== endDate.slice(0, 4),
  );
  const dateError = invalidOrder
    ? t("errors.invalidDates")
    : crossesYear
      ? t("errors.crossYear", { year: String(year) })
      : days === 0
        ? t("errors.noWorkingDays")
        : undefined;
  const { setError, clearErrors, getFieldState, subscribe, setValue } = form;
  useEffect(
    () =>
      subscribe({
        name: [
          "employeeId",
          "typeId",
          "startDate",
          "endDate",
          "hours",
          "recordNow",
        ],
        formState: { values: true },
        callback: () => setValue("maximumNewAllowance", undefined),
      }),
    [setValue, subscribe],
  );
  useEffect(() => {
    if (dateError && !saved) {
      setError("endDate", { type: "calendarPeriod", message: dateError });
    } else if (getFieldState("endDate").error?.type === "calendarPeriod") {
      clearErrors("endDate");
    }
  }, [clearErrors, dateError, getFieldState, saved, setError]);

  const recordStatus = saved?.status;
  const isDraft = recordStatus === TimeOffRequestStatus.DRAFT;
  const approved = recordStatus === TimeOffRequestStatus.APPROVED;

  const submitRequest = (): void => {
    if (!saved) {
      return;
    }
    void import("../[requestId]/submit/definition").then(
      ({ default: submit }) =>
        navigation.push(submit.POST, {
          urlPathParams: { requestId: saved.id },
        }),
    );
  };

  const grantDays = (): void => {
    void import("../../allocation/create/definition").then(
      ({ default: allocation }) =>
        navigation.push(allocation.POST, {
          data: {
            employeeId,
            typeId,
            year,
            // The missing days are no yearly allowance: the person types that.
            amount:
              requested &&
              balance?.allowanceEntered &&
              balance.remaining !== null
                ? Math.max(
                    0,
                    Math.round((requested - balance.remaining) * 100) / 100,
                  )
                : undefined,
          },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };

  const openTeamThen = (): void =>
    openTeam({ companyId: saved?.companyId, day: saved?.startDate });

  return (
    <HrActionPage
      title={t("workflow.recordTimeOff")}
      description={
        saved ? result.describe(saved) : t("requestCreate.description")
      }
      stickyPrimaryAction
      submit={
        canGrantAndRecord ? (
          <Button
            type="button"
            disabled={submitting}
            onClick={() => {
              form.setValue("maximumNewAllowance", missing);
              onSubmit?.();
            }}
          >
            {t("workflow.grantAndRecord", {
              amount: amount(missing, balance?.unit ?? TimeOffUnit.DAYS),
            })}
          </Button>
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            disabled={Boolean(dateError) || shortage}
            field={{
              text:
                recordNow === false
                  ? "widget.saveDraft"
                  : "workflow.recordTimeOff",
            }}
          />
        )
      }
      done={saved !== undefined}
      doneTitle={t(
        isDraft
          ? "requestCreate.success.title"
          : approved
            ? "workflow.recorded"
            : "workflow.submitted",
      )}
      doneMessage={[
        t(
          isDraft
            ? "requestCreate.success.description"
            : approved
              ? "workflow.recordedMessage"
              : "workflow.submittedMessage",
        ),
        saved && addedAllowance
          ? t("workflow.allowanceAdded", {
              amount: amount(addedAllowance, saved.unit),
              year: saved.startDate.slice(0, 4),
            })
          : undefined,
      ]
        .filter(Boolean)
        .join(" ")}
      doneAction={
        saved
          ? isDraft
            ? { label: t("widget.submit"), onClick: submitRequest }
            : approved
              ? { label: t("team.title"), onClick: openTeamThen }
              : {
                  label: t("requestList.titleShort"),
                  onClick: () => result.open(saved),
                }
          : undefined
      }
      doneSecondaryAction={
        saved && approved
          ? {
              label: t("requestList.titleShort"),
              onClick: () => result.open(saved),
            }
          : undefined
      }
    >
      <EntityPickerFieldWidget
        fieldName="employeeId"
        field={c.employeeId}
        showPrefilled
        selectedLabel={
          employee?.name ??
          balance?.employeeName ??
          balanceData?.balances[0]?.employeeName
        }
        listData={
          workspaceCompanyId ? { companyId: workspaceCompanyId } : undefined
        }
      />
      <Div className="grid min-w-0 grid-cols-2 gap-3">
        <DateFieldWidget fieldName="startDate" field={c.startDate} />
        <DateFieldWidget fieldName="endDate" field={c.endDate} />
      </Div>
      {employee && counted ? (
        <LeaveDayCount
          counted={counted}
          showDays={balance?.unit !== TimeOffUnit.HOURS}
          workplace={employee.workplace}
        />
      ) : null}
      <Div className="flex flex-col gap-2">
        <EntityPickerFieldWidget
          fieldName="typeId"
          field={{ ...c.typeId, description: undefined }}
          showPrefilled
          selectedLabel={balance?.typeName}
          listData={{ choicesOnly: true, ...(companyId ? { companyId } : {}) }}
        />
        {balance && balance.remaining !== null ? (
          <P
            role={shortage ? "alert" : undefined}
            className={
              shortage
                ? "text-sm text-destructive"
                : "text-sm text-muted-foreground"
            }
          >
            {shortage && !balance.allowanceEntered
              ? balance.why
              : shortage && requested
                ? t("errors.overBalance", {
                    type: balance.typeName,
                    year: String(balanceData?.yearApplied ?? year),
                    remaining: amount(balance.remaining, balance.unit),
                    amount: amount(requested, balance.unit),
                  })
                : [
                    t("balance.sentence", {
                      type: balance.typeName,
                      year: String(balanceData?.yearApplied ?? year),
                      remaining: balance.left,
                      why: balance.why,
                    }),
                    requested && !shortage
                      ? t("balance.after", {
                          amount: amount(
                            balance.remaining - requested,
                            balance.unit,
                          ),
                        })
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
          </P>
        ) : null}
        {shortage && employee?.canWrite && (
          <Button
            className="self-start"
            type="button"
            variant="outline"
            onClick={grantDays}
          >
            {t("workflow.grantDays")}
          </Button>
        )}
      </Div>
      {balance?.unit === TimeOffUnit.HOURS ? (
        <NumberFieldWidget
          fieldName="hours"
          field={withValue(c.hours, undefined, null)}
        />
      ) : null}
      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={Boolean(form.formState.errors.reason)}
      >
        <TextareaFieldWidget
          fieldName="reason"
          field={withValue(c.reason, undefined, null)}
        />
        <BooleanFieldWidget fieldName="recordNow" field={c.recordNow} />
      </AdminFormMore>
    </HrActionPage>
  );
}
