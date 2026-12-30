"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { PartnerRoleFilter } from "@/contacts/enum";

import { ContractKind } from "../enum";
import {
  type EditableMilestone,
  type EditablePrice,
  MilestonesEditor,
  PricesEditor,
} from "../shared/editors";
import type definition from "./definition";

export function ContractCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const response = useWidgetResponse();
  const refused = response?.success === false ? response.message : undefined;
  const endError = t("errors.endBeforeStart");
  const renewalError = t("errors.renewalNeedsEnd");
  const partnerError = t("errors.partnerNotFound");
  const projectError = t("errors.projectNotFound");
  const { setError } = form;
  const errorField =
    refused === endError
      ? "endDate"
      : refused === renewalError
        ? form.watch("endDate")
          ? "renewalMonths"
          : "endDate"
        : refused === partnerError
          ? "partnerId"
          : refused === projectError
            ? "projectId"
            : undefined;
  useEffect(() => {
    if (errorField && refused) {
      setError(errorField, { message: refused }, { shouldFocus: true });
    }
  }, [errorField, refused, setError]);
  const interactive = useWidgetIsInteractive();
  const renews = !interactive || form.watch("autoRenew");
  const companyId = form?.watch("companyId");
  const kind = form?.watch("kind") ?? ContractKind.CUSTOMER;
  const prices: EditablePrice[] = form?.watch("prices") ?? [];
  const milestones: EditableMilestone[] = form?.watch("milestones") ?? [];

  const openOne = (contractId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[contractId]/definition");
      push(def.default.GET, { urlPathParams: { contractId } });
    })();
  };

  return (
    <AdminForm
      stickyPrimaryAction
      alert={errorField ? <></> : undefined}
      title={t("create.title")}
      description={t("create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("create.draftSaved")}
            message={[
              data.titleOut,
              data.monthlyAmountOut !== null
                ? t("create.savedAmount", {
                    amount: formatMoney(
                      data.monthlyAmountOut,
                      data.currencyOut,
                      locale,
                    ),
                  })
                : null,
              data.noticeDeadline
                ? t("create.savedDeadline", {
                    date: formatDocDate(data.noticeDeadline, locale),
                  })
                : t("create.noDeadline"),
              t("create.next"),
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <Button size="sm" onClick={(): void => openOne(data.contractId)}>
              {t("create.openContract")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("create.who")} columns={2}>
        <TextFieldWidget fieldName="title" field={c.title} />
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={c.partnerId}
          listData={{
            companyId,
            role:
              kind === ContractKind.VENDOR
                ? PartnerRoleFilter.VENDOR
                : PartnerRoleFilter.CUSTOMER,
          }}
        />
        <NumberFieldWidget
          presentation="money"
          fieldName="monthlyAmount"
          field={c.monthlyAmount}
          currency={form.watch("currency")}
        />
      </AdminFormSection>
      <AdminFormSection title={t("create.term")} columns={2}>
        <TextFieldWidget fieldName="startDate" field={c.startDate} />
        <TextFieldWidget fieldName="endDate" field={c.endDate} />
        <NumberFieldWidget
          presentation="quantity"
          fieldName="noticeDays"
          field={c.noticeDays}
        />
      </AdminFormSection>
      <SectionGroup
        title={t("create.moreDetails")}
        collapsible={interactive}
        key={errorField ?? "details"}
        defaultOpen={
          !interactive ||
          errorField === "projectId" ||
          errorField === "renewalMonths"
        }
      >
        <Div className="flex flex-col gap-4">
          <AdminFormSection title={t("create.term")} columns={2}>
            <NumberFieldWidget
              presentation="quantity"
              fieldName="reminderDays"
              field={c.reminderDays}
            />
            <BooleanFieldWidget fieldName="autoRenew" field={c.autoRenew} />
            {renews ? (
              <NumberFieldWidget
                presentation="quantity"
                fieldName="renewalMonths"
                field={c.renewalMonths}
              />
            ) : null}
          </AdminFormSection>
          <AdminFormSection title={t("create.money")} columns={2}>
            <EntityPickerFieldWidget
              fieldName="projectId"
              field={c.projectId}
              listData={{ companyId }}
            />
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={c.currency}
            />
            <NumberFieldWidget
              presentation="money"
              fieldName="totalValue"
              field={c.totalValue}
            />
            <NumberFieldWidget
              presentation="quantity"
              fieldName="priceTolerancePercent"
              field={c.priceTolerancePercent}
            />
            <TextareaFieldWidget fieldName="terms" field={c.terms} />
          </AdminFormSection>
          <AdminFormSection title={t("fields.prices")}>
            <PricesEditor
              prices={prices}
              onChange={(next): void => {
                form?.setValue("prices", next, { shouldDirty: true });
              }}
              labels={{
                item: t("fields.item"),
                unit: t("fields.unit"),
                price: t("fields.unitPrice"),
                add: t("create.addPrice"),
                remove: t("create.remove"),
              }}
            />
          </AdminFormSection>
          <AdminFormSection title={t("fields.milestones")}>
            <MilestonesEditor
              milestones={milestones}
              onChange={(next): void => {
                form?.setValue("milestones", next, { shouldDirty: true });
              }}
              labels={{
                title: t("fields.milestoneTitle"),
                dueDate: t("fields.dueDate"),
                amount: t("fields.amount"),
                add: t("create.addMilestone"),
                remove: t("create.remove"),
              }}
            />
          </AdminFormSection>
        </Div>
      </SectionGroup>
    </AdminForm>
  );
}
