"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useChosenByOpener } from "next-vibe/unified-ui/hooks/use-chosen-by-opener";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ContractAction } from "../../enum";
import type definition from "./definition";

export function ContractStatusWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const action = form?.watch("action");
  const chosen = useChosenByOpener("action");
  const c = field.children;
  const { push } = useWidgetNavigation();
  const contractId = form.watch("contractId");
  const openContract = (): void => {
    if (typeof contractId !== "string") {
      return;
    }
    void import("../definition").then(({ default: contract }) =>
      push(contract.GET, { urlPathParams: { contractId } }),
    );
  };
  const doneTitle = ({
    title,
    status,
    endDate,
  }: typeof definition.POST.types.ResponseOutput): string => {
    if (action === ContractAction.ACTIVATE) {
      return t("status.activated", { title });
    }
    return endDate
      ? t(
          action === ContractAction.TERMINATE
            ? "status.terminated"
            : "status.renewed",
          { title, date: formatDocDate(endDate, locale) },
        )
      : `${title}: ${t(status)}`;
  };
  return (
    <AdminForm
      title={chosen && action ? t(action) : t("status.title")}
      overrideTitle={chosen}
      description={chosen ? undefined : t("status.description")}
      saved={data !== undefined}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: action ?? "status.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={doneTitle(data)}
            message={data.contractNumber}
          >
            {typeof contractId === "string" ? (
              <Button size="sm" onClick={openContract}>
                {t("create.openContract")}
              </Button>
            ) : null}
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection
        title={action && !chosen ? t(action) : t("status.titleShort")}
      >
        {chosen ? null : (
          <SelectFieldWidget fieldName="action" field={c.action} />
        )}
        {action === ContractAction.RENEW ? (
          <TextFieldWidget fieldName="newEndDate" field={c.newEndDate} />
        ) : null}
        {action === ContractAction.TERMINATE ? (
          <TextFieldWidget fieldName="effectiveDate" field={c.effectiveDate} />
        ) : null}
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
