"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { isoDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/text-field/iso-date";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";

import { AssetActionForm } from "../action-form";
import { AssetAmountField } from "../amount-field";
import listDefinition from "../list/definition";
import type definitions from "./definition";

export function AssetCreateWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const editing = interactive && !responseOnly && !data?.id;
  const companyId = form.watch("companyId");
  const currency = form.watch("currency");
  const name = form.watch("name");
  const acquisitionCost = form.watch("acquisitionCost");
  const inventoryNumber = form.watch("inventoryNumber");
  const companyCurrency = useWorkspaceCompany()?.companies.find(
    ({ id }) => id === companyId,
  )?.currency;
  const nextNumber = useNextInventoryNumber(editing ? companyId : undefined);

  useEffect(() => {
    if (!editing) {
      return;
    }
    const today = isoDayFromPickerDate(new Date());
    if (today && !form.getValues("acquiredOn")) {
      form.setValue("acquiredOn", today, {
        shouldDirty: false,
      });
    }
    if (companyCurrency && !form.getValues("currency")) {
      form.setValue("currency", companyCurrency, { shouldDirty: false });
    }
    if (nextNumber && !form.getValues("inventoryNumber")) {
      form.setValue("inventoryNumber", nextNumber, { shouldDirty: false });
    }
  }, [companyCurrency, editing, form, nextNumber]);

  const bookButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={() =>
        void import("../lifecycle/post/definition").then((mod) =>
          navigation.push(mod.default.POST, {
            data: { companyId, assetId: data?.id },
          }),
        )
      }
    >
      {t("create.book")}
    </Button>
  );

  const planButton = (
    <Button
      type="button"
      onClick={() => {
        if (!data?.id) {
          return;
        }
        const assetId = data.id;
        void import("../[assetId]/commission/definition").then((mod) =>
          navigation.push(mod.default.POST, {
            data: { companyId },
            urlPathParams: { assetId },
          }),
        );
      }}
    >
      {t("workflow.plan")}
    </Button>
  );

  return (
    <AssetActionForm
      title="create.title"
      description="create.description"
      companyId={companyId}
      savedId={data?.id}
      receipt={{
        title: t("workflow.purchaseSaved", {
          name,
          amount: formatMoney(acquisitionCost, currency, locale),
        }),
        message: t("workflow.purchaseNext"),
        primary: planButton,
        secondary: bookButton,
      }}
    >
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={children.companyId}
      />
      <TextFieldWidget fieldName="name" field={children.name} />
      <Div className="grid items-start gap-3 @sm:grid-cols-2 @sm:gap-4">
        <AssetAmountField
          label={t("fields.acquisitionCost")}
          value={acquisitionCost}
          currency={currency}
          invalid={Boolean(form.formState.errors.acquisitionCost)}
          errorMessage={t("workflow.amountError")}
          onChange={(value) =>
            form.setValue("acquisitionCost", value, {
              shouldDirty: true,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />
        <TextFieldWidget fieldName="acquiredOn" field={children.acquiredOn} />
      </Div>
      <SectionGroup
        title={t("workflow.options")}
        collapsible={Boolean(inventoryNumber && currency)}
        defaultOpen={false}
      >
        <Div className="grid gap-4 @sm:grid-cols-2">
          <TextFieldWidget
            fieldName="inventoryNumber"
            field={children.inventoryNumber}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={children.currency}
          />
          <TextFieldWidget fieldName="location" field={children.location} />
          <TextFieldWidget
            fieldName="responsiblePerson"
            field={children.responsiblePerson}
          />
        </Div>
      </SectionGroup>
      <SubmitButtonWidget<typeof definitions.POST>
        field={{ text: "create.submit", className: "self-start" }}
      />
    </AssetActionForm>
  );
}

/** The number after the highest one in use, in the same style ("FA-0004"). */
function useNextInventoryNumber(
  companyId: string | undefined,
): string | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const list = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId, page: 1, pageSize: 100 },
    options: { enabled: Boolean(companyId) },
    logger,
    user,
  }).data;
  if (!companyId || !list) {
    return undefined;
  }
  const highest = list.assets
    .map(({ inventoryNumber }) => /^(.*?)(\d+)$/u.exec(inventoryNumber))
    .filter((match) => match !== null)
    .toSorted((a, b) => Number(b[2]) - Number(a[2]))[0];
  return highest
    ? `${highest[1]}${String(Number(highest[2]) + 1).padStart(highest[2].length, "0")}`
    : "FA-0001";
}
