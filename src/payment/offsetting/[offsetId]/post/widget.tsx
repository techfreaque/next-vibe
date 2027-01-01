"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";

import { mutualOffsetStatusLabelKey } from "../../enum";
import offsetDefinition from "../definition";
import type definition from "./definition";

export function MutualOffsetPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  // Opened from a record, the offset and the action are already chosen.
  const [chooses] = useState(!form.getValues("offsetId"));
  const action = form.watch("action") ?? "POST";
  const offsetId = form.watch("offsetId");
  const { data: offset } = useApiQuery({
    endpoint: offsetDefinition.GET,
    urlPathParams: { offsetId },
    options: { enabled: interactive && Boolean(offsetId) && !data?.id },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../list/definition");
      push(def.default.GET);
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  const submitText =
    action === "REVERSE"
      ? ("post.widget.submitReverse" as const)
      : ("post.widget.submitPost" as const);

  return (
    <AdminForm
      title={t(chooses ? "post.title" : submitText)}
      overrideTitle={!chooses}
      description={t("post.description")}
      backButton={backButton}
      primaryAction={
        data?.id || !interactive ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: submitText }}
          />
        )
      }
    >
      {data?.id ? (
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.widget.postedSummary", {
            offsetNumber: data.offsetNumber,
            status: t(mutualOffsetStatusLabelKey(data.status)),
            total: formatMoney(
              data.totalOffsetFormatted,
              data.currency,
              locale,
            ),
          })}
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openList}
              >
                {t("post.widget.viewList")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          {chooses && (
            <EntityPickerFieldWidget
              fieldName="offsetId"
              field={{ ...field.children.offsetId, hidden: false }}
            />
          )}

          {chooses && (
            <SelectFieldWidget
              fieldName="action"
              field={field.children.action}
            />
          )}

          {action !== "REVERSE" && offset && (
            <BillRuns
              companyId={offset.companyId}
              billIds={offset.allocations.map(({ billId }) => billId)}
              effect="lowers"
            />
          )}

          {action === "REVERSE" && (
            <>
              <TextFieldWidget
                fieldName="reversalDate"
                field={field.children.reversalDate}
              />
              <TextareaFieldWidget
                fieldName="reversalReason"
                field={field.children.reversalReason}
              />
            </>
          )}
        </Div>
      )}
    </AdminForm>
  );
}
