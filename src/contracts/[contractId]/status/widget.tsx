"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useChosenByOpener } from "next-vibe/unified-ui/hooks/use-chosen-by-opener";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { ContractAction, ExpiryState } from "../../enum";
import { contractDateSchema } from "../../shared/endpoint-basics";
import type { ContractHeader } from "../../shared/fields";
import { isoToday } from "../../shared/logic";
import contractDefinition from "../definition";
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
  const terminating = action === ContractAction.TERMINATE && !data;
  const { data: found } = useApiQuery({
    endpoint: contractDefinition.GET,
    urlPathParams: { contractId: contractId ?? "" },
    options: { enabled: terminating && Boolean(contractId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const contract = terminating ? found?.contract : undefined;
  // In time the contract runs to its end. Too late, only a person knows when.
  const inTime = contract && contract.expiry !== ExpiryState.NOTICE_PASSED;
  const regularEnd = inTime ? contract.endDate : null;
  const filled = useRef(false);
  useEffect(() => {
    if (regularEnd && !filled.current && !form.getValues("effectiveDate")) {
      filled.current = true;
      form.setValue("effectiveDate", regularEnd);
    }
  }, [form, regularEnd]);
  const ends = contractDateSchema.safeParse(
    form.watch("effectiveDate") || isoToday(),
  ).data;
  const whatEnds = (own: ContractHeader): string =>
    [
      own.title,
      own.partnerName,
      own.monthlyAmount === null
        ? null
        : t("status.monthly", {
            amount: formatMoney(own.monthlyAmount, own.currency, locale),
          }),
    ]
      .filter(Boolean)
      .join(", ");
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
      {contract ? <TerminationFacts contract={contract} ends={ends} /> : null}
      <AdminFormSection
        title={
          contract
            ? whatEnds(contract)
            : action && !chosen
              ? t(action)
              : t("status.titleShort")
        }
      >
        {contract ? <TerminationFacts contract={contract} ends={ends} /> : null}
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

/** Until when somebody can give notice, and when it ends then. */
function TerminationFacts({
  contract,
  ends,
}: {
  contract: ContractHeader;
  /** The day in the form. None while somebody types it. */
  ends: string | undefined;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { noticeDeadline } = contract;
  const date = ends ? formatDocDate(ends, locale) : null;
  const passed = contract.expiry === ExpiryState.NOTICE_PASSED;
  return (
    <Div className="flex flex-col gap-1">
      {passed ? <P className="text-destructive">{t(contract.expiry)}</P> : null}
      {date ? (
        <P>
          {noticeDeadline && !passed
            ? t("status.cancelUntil", {
                deadline: formatDocDate(noticeDeadline, locale),
                date,
              })
            : t("status.endsOn", { date })}
        </P>
      ) : null}
    </Div>
  );
}
