"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import billGet from "../../[billId]/get/definition";
import { groupedIban } from "../../payment-batch/grouped-iban";
import {
  PAYMENT_SOLUTIONS,
  paymentProblemText,
} from "../../payment-batch/problems";
import { useOpenBills } from "../shared/use-open-bills";
import type definition from "./definition";

/** One small window for the account that keeps a bill from being paid. */
export function SupplierAccountWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const billId = useWidgetForm<typeof definition.POST>().watch("billId");
  const bill = useApiQuery({
    endpoint: billGet.GET,
    urlPathParams: { billId: billId ?? "" },
    options: { enabled: interactive && Boolean(billId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  const row = useOpenBills(bill?.companyId, !data)?.rows.find(
    (entry) => entry.billId === billId,
  );
  const problems = (row?.problems ?? []).filter(({ kind }) =>
    ["account", "addAccount"].includes(PAYMENT_SOLUTIONS[kind]),
  );
  const names = problems
    .find(({ kind }) => kind === "sharedAccount")
    ?.names?.join(", ");
  // A new IBAN can turn out to be shared as well: then the server says so.
  const refused = response?.success === false ? response : undefined;
  const asksShared =
    !interactive ||
    names !== undefined ||
    refused?.errorType.errorKey === ErrorResponseTypes.CONFLICT.errorKey;
  const c = field.children;

  return (
    <AdminForm
      title={t("account.title")}
      about={bill?.supplierName}
      description={t("account.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "account.save" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("account.success")}: ${data.supplierName}`}
            message={groupedIban(data.savedIban)}
          />
        ) : undefined
      }
    >
      {row && problems.length > 0 && !refused ? (
        <ResultBanner
          variant="warning"
          title={problems
            .map((problem) => paymentProblemText(problem, row.currency, locale))
            .join(" ")}
          message={names ? t("account.otherWrong", { names }) : undefined}
        />
      ) : null}
      {billId && interactive ? null : (
        <EntityPickerFieldWidget fieldName="billId" field={c.billId} />
      )}
      <TextFieldWidget fieldName="iban" field={c.iban} />
      <TextFieldWidget fieldName="bic" field={c.bic} />
      {asksShared ? (
        <Div className="flex flex-col gap-1">
          <BooleanFieldWidget
            fieldName="confirmShared"
            field={c.confirmShared}
          />
          {interactive ? (
            <P className="text-sm text-muted-foreground">
              {t("account.confirmSharedHint")}
            </P>
          ) : null}
        </Div>
      ) : null}
    </AdminForm>
  );
}
