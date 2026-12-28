"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { scopedTranslation as assetCopy } from "@/assets/i18n";

import { useCurrentYear } from "../use-current-year";
import type definition from "./definition";

export function CapitalGoodsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { t: tAsset } = assetCopy.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const c = field.children;
  useCurrentYear("adjustmentYear");
  const money = (amount: number, currency: string): string =>
    formatMoney(amount, currency, intlLocale);

  const verdict = (): {
    variant: "info" | "success" | "warning";
    title: string;
  } => {
    if (!data) {
      return { variant: "info", title: "" };
    }
    const year = String(data.year);
    if (data.yearNumber === null) {
      return {
        variant: "info",
        title: t("capitalGoods.outsidePeriod", { year }),
      };
    }
    if (data.belowMateriality) {
      return {
        variant: "info",
        title: t("capitalGoods.belowMateriality", {
          amount: money(Math.abs(data.calculatedAdjustment), data.currency),
        }),
      };
    }
    if (data.adjustment > 0) {
      return {
        variant: "success",
        title: t("capitalGoods.deductMore", {
          amount: money(data.adjustment, data.currency),
          year,
        }),
      };
    }
    if (data.adjustment < 0) {
      return {
        variant: "warning",
        title: t("capitalGoods.payBack", {
          amount: money(-data.adjustment, data.currency),
          year,
        }),
      };
    }
    return { variant: "success", title: t("capitalGoods.noChange", { year }) };
  };
  const outcome = verdict();
  const asset = data?.asset;

  return (
    <AdminForm
      title={t("capitalGoods.title")}
      description={t("capitalGoods.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "capitalGoods.calculate" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant={outcome.variant} title={outcome.title} />
            <DetailGrid columns={2}>
              {asset && (
                <>
                  <DetailField
                    label={t("capitalGoods.asset")}
                    value={`${asset.inventoryNumber} · ${asset.name}`}
                  />
                  <DetailField
                    label={tAsset("fields.acquiredOn")}
                    value={formatDocDate(asset.acquiredOn, locale)}
                  />
                  <DetailField
                    label={tAsset("fields.commissionedOn")}
                    value={formatDocDate(asset.commissionedOn, locale)}
                  />
                  {interactive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="self-end justify-self-start"
                      onClick={() => {
                        void import("@/assets/[assetId]/definition").then(
                          ({ default: detail }) =>
                            push(detail.GET, {
                              urlPathParams: { assetId: asset.id },
                              data: { companyId: asset.companyId },
                            }),
                        );
                      }}
                    >
                      {t("capitalGoods.openAsset")}
                    </Button>
                  )}
                </>
              )}
              <DetailField
                label={t("fields.periodYears")}
                value={String(data.periodYears)}
              />
              <DetailField
                label={t("fields.yearNumber")}
                value={data.yearNumber === null ? "-" : String(data.yearNumber)}
              />
              <DetailField
                label={t("fields.annualShare")}
                value={money(data.annualShare, data.currency)}
              />
              <DetailField
                label={t("fields.changePoints")}
                value={String(data.changePoints)}
              />
              <DetailField
                label={t("fields.adjustment")}
                value={money(data.adjustment, data.currency)}
              />
              <DetailField
                label={t("fields.remainingYears")}
                value={
                  data.remainingYears.map((entry) => entry.year).join(", ") ||
                  "-"
                }
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={data.legalBasis}
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("capitalGoods.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        {companyId && (
          <Div className="flex flex-col gap-2">
            <EntityPickerFieldWidget
              key={companyId}
              fieldName="assetId"
              field={c.assetId}
              listData={{ companyId }}
            />
            {assetId && interactive && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() =>
                  form.setValue("assetId", undefined, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                {t("capitalGoods.removeAsset")}
              </Button>
            )}
          </Div>
        )}
        <SelectFieldWidget
          fieldName="kind"
          field={withValue(c.kind, undefined, null)}
        />
        {!assetId && (
          <IntFieldWidget
            fieldName="acquisitionYear"
            field={withValue(c.acquisitionYear, undefined, null)}
          />
        )}
        <NumberFieldWidget
          fieldName="initialInputVat"
          presentation="money"
          field={withValue(c.initialInputVat, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="initialDeductionPercent"
          presentation="quantity"
          field={withValue(c.initialDeductionPercent, undefined, null)}
        />
        <IntFieldWidget
          fieldName="adjustmentYear"
          field={withValue(c.adjustmentYear, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="currentDeductionPercent"
          presentation="quantity"
          field={withValue(c.currentDeductionPercent, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
