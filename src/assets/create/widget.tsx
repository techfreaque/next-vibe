"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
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
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const editing = interactive && !responseOnly && !data?.id;
  const companyId = form.watch("companyId");
  const currency = form.watch("currency");
  const companyCurrency = useWorkspaceCompany()?.companies.find(
    ({ id }) => id === companyId,
  )?.currency;
  const nextNumber = useNextInventoryNumber(editing ? companyId : undefined);

  useEffect(() => {
    if (!editing) {
      return;
    }
    if (!form.getValues("acquiredOn")) {
      form.setValue("acquiredOn", new Date().toISOString().slice(0, 10), {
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

  return (
    <AssetActionForm
      title="create.title"
      description="create.description"
      companyId={companyId}
      savedId={data?.id}
      next={{
        message: t("create.next"),
        action: bookButton,
      }}
    >
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={children.companyId}
      />
      <Div className="grid gap-4 @sm:grid-cols-2">
        <TextFieldWidget fieldName="name" field={children.name} />
        <TextFieldWidget
          fieldName="inventoryNumber"
          field={children.inventoryNumber}
        />
        <AssetAmountField
          label={t("fields.acquisitionCost")}
          value={form.watch("acquisitionCost")}
          currency={currency}
          invalid={Boolean(form.formState.errors.acquisitionCost)}
          onChange={(value) =>
            form.setValue("acquisitionCost", value, { shouldDirty: true })
          }
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={children.currency}
        />
        <TextFieldWidget fieldName="acquiredOn" field={children.acquiredOn} />
        <TextFieldWidget fieldName="location" field={children.location} />
        <TextFieldWidget
          fieldName="responsiblePerson"
          field={children.responsiblePerson}
        />
      </Div>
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
