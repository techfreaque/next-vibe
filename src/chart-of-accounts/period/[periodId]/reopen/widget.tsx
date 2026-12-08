"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import periodDefinition from "../get/definition";
import type definition from "./definition";

export function CoaPeriodReopenWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showForm = interactive && !responseOnly && !data?.reopened;

  const periodId = form.watch("periodId");
  const selectedClosedAt = form.watch("closedAt");
  const initialPeriodId = useRef(periodId);
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { periodId },
        queryOptions: { enabled: showForm && Boolean(periodId) },
      },
    }),
    [periodId, showForm],
  );
  const read = useEndpoint(periodDefinition, options, logger, user).read;
  const period =
    read?.response?.success && read.response.data.result.id === periodId
      ? read.response.data.result
      : undefined;
  const availableClosedAt = period?.reopenableClosedAt;

  useEffect(() => {
    if (initialPeriodId.current !== periodId) {
      initialPeriodId.current = periodId;
      form.resetField("closedAt");
      form.resetField("confirmOrdinary");
      form.resetField("reason");
    }
    if (availableClosedAt && !form.getValues("closedAt")) {
      form.setValue("closedAt", availableClosedAt, { shouldDirty: true });
    }
  }, [availableClosedAt, form, periodId]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={period?.name}
        backButton={
          navigation.canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("widget.back")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {data?.reopened && (
        <ResultBanner
          variant="success"
          title={t("success.title")}
          message={t("success.description")}
        />
      )}
      {showForm && (
        <Div className="flex flex-col gap-4">
          {!periodId && (
            <EntityPickerFieldWidget
              fieldName="periodId"
              field={children.periodId}
            />
          )}
          {periodId && !period && !read?.response && (
            <LoadingBlock message={t("widget.loading")} />
          )}
          {periodId && read?.response?.success === false && (
            <ResultBanner
              variant="danger"
              title={t("errors.notFound.title")}
              message={read.response.message}
            />
          )}
          {period &&
            (!availableClosedAt ||
              (selectedClosedAt && selectedClosedAt !== availableClosedAt)) && (
              <ResultBanner
                variant="warning"
                title={t("errors.conflict.title")}
                message={t("errors.conflict.description")}
              />
            )}
          {availableClosedAt && selectedClosedAt === availableClosedAt && (
            <>
              <TextareaFieldWidget fieldName="reason" field={children.reason} />
              <BooleanFieldWidget
                fieldName="confirmOrdinary"
                field={children.confirmOrdinary}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "title", className: "self-start" }}
              />
            </>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
