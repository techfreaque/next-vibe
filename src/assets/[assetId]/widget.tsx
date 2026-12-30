"use client";

import { countryName } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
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
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import {
  AssetActionAvailability,
  AssetActionForm,
  AssetRecordPickers,
  useAssetActionDetail,
  useAssetActionRevision,
} from "../action-form";
import { AssetAmountField } from "../amount-field";
import { AssetStatus } from "../enum";
import bookPosting from "../post-depreciation/definition";
import { scopedTranslation as postingTranslation } from "../post-depreciation/i18n";
import { AssetBookSchedule, AssetYearEndValue } from "./book-schedule";
import commission from "./commission/definition";
import definitions from "./definition";
import retire from "./retire/definition";

export function AssetDetailWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const asset = useWidgetValue<typeof definitions.GET>();
  const response = useWidgetResponse();
  const form = useWidgetForm<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");

  if (!asset) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("detail.title")} />
        {interactive && !responseOnly && (
          <AssetRecordPickers companyId={companyId} />
        )}
        {response?.success === false ? (
          <EmptyBlock title={response.message} />
        ) : (
          companyId && assetId && <LoadingBlock />
        )}
      </WidgetShell>
    );
  }

  const actionArgs = {
    data: { companyId: asset.assetCompanyId, revision: asset.revision },
    urlPathParams: { assetId: asset.id },
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={asset.name}
        subtitle={`${formatMoney(asset.acquisitionCost, asset.currency, locale)} · ${t(asset.status)}`}
        actions={
          interactive &&
          !responseOnly &&
          asset.canManage &&
          asset.status !== AssetStatus.RETIRED && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  navigation.push(definitions.PATCH, {
                    ...actionArgs,
                    data: {
                      ...actionArgs.data,
                      inventoryNumber: asset.inventoryNumber,
                      name: asset.name,
                      location: asset.location,
                      responsiblePerson: asset.responsiblePerson,
                      acquisitionCost: asset.acquisitionCost,
                      currency: asset.currency,
                      acquiredOn: asset.acquiredOn,
                    },
                  })
                }
              >
                {t("edit.title")}
              </Button>
              {asset.status === AssetStatus.ACQUIRED ? (
                <Button
                  type="button"
                  onClick={() => navigation.push(commission.POST, actionArgs)}
                >
                  {t("commission.title")}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() =>
                    navigation.push(retire.POST, {
                      ...actionArgs,
                      data: {
                        ...actionArgs.data,
                        retirementReason: t("workflow.sold"),
                      },
                    })
                  }
                >
                  {t("workflow.recordSale")}
                </Button>
              )}
            </>
          )
        }
      />
      <AssetYearEndValue asset={asset} />
      {asset.retiredOn && (
        <SectionGroup title={t("workflow.endSaved")}>
          <DetailGrid>
            <DetailField
              label={t("fields.retiredOn")}
              value={formatDocDate(asset.retiredOn, locale)}
            />
            <DetailField
              label={t("fields.retirementReason")}
              value={asset.retirementReason}
            />
          </DetailGrid>
        </SectionGroup>
      )}
      <SectionGroup
        title={t("workflow.purchaseDetails")}
        collapsible={interactive && !responseOnly}
        defaultOpen={!interactive || responseOnly}
      >
        <DetailGrid columns={3}>
          <DetailField label={t("fields.id")} value={asset.id} mono />
          <DetailField
            label={t("fields.inventoryNumber")}
            value={asset.inventoryNumber}
          />
          <DetailField
            label={t("fields.acquisitionCost")}
            value={formatMoney(
              asset.acquisitionCost,
              asset.currency,
              locale,
              4,
            )}
          />
          <DetailField
            label={t("fields.acquiredOn")}
            value={formatDocDate(asset.acquiredOn, locale)}
          />
          <DetailField label={t("fields.location")} value={asset.location} />
          <DetailField
            label={t("fields.responsiblePerson")}
            value={asset.responsiblePerson}
          />
          {asset.commissionedOn && (
            <DetailField
              label={t("fields.commissionedOn")}
              value={formatDocDate(asset.commissionedOn, locale)}
            />
          )}
          {asset.depreciationStartOn && (
            <DetailField
              label={t("fields.depreciationStartOn")}
              value={formatDocDate(asset.depreciationStartOn, locale)}
            />
          )}
          {asset.usefulLifeMonths && (
            <DetailField
              label={t("fields.usefulLifeMonths")}
              value={asset.usefulLifeMonths}
            />
          )}
          {asset.residualValue && (
            <DetailField
              label={t("fields.residualValue")}
              value={formatMoney(
                asset.residualValue,
                asset.currency,
                locale,
                4,
              )}
            />
          )}
        </DetailGrid>
      </SectionGroup>
      <AssetBookSchedule key={asset.id} asset={asset} />
      {interactive && !responseOnly && asset.canManage && asset.bookPolicy && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() =>
            navigation.push(bookPosting.GET, {
              data: { companyId: asset.assetCompanyId, assetId: asset.id },
            })
          }
        >
          {postingTranslation.scopedT(locale).t("title")}
        </Button>
      )}
      <SectionGroup
        title={t("fields.taxVerification")}
        collapsible={interactive && !responseOnly}
        defaultOpen={!interactive || responseOnly}
      >
        <DetailField
          label={t("fields.countryProfile")}
          value={countryName(asset.countryProfile, locale)}
        />
        <DetailField
          label={t("fields.status")}
          value={t(asset.taxVerification)}
        />
      </SectionGroup>
    </WidgetShell>
  );
}

export function AssetEditWidget({
  field: { children },
}: {
  field: typeof definitions.PATCH.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.PATCH>();
  const form = useWidgetForm<typeof definitions.PATCH>();
  const t = useWidgetTranslation<typeof definitions.PATCH>();
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");
  const revision = form.watch("revision");
  const { detail, error } = useAssetActionDetail(companyId, assetId);
  useAssetActionRevision(detail, revision, (value) =>
    form.setValue("revision", value),
  );
  const initialized = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!detail) {
      return;
    }
    const key = `${detail.assetCompanyId}/${detail.id}`;
    if (initialized.current === key) {
      return;
    }
    initialized.current = key;
    form.setValue("name", detail.name);
    form.setValue("location", detail.location);
    form.setValue("responsiblePerson", detail.responsiblePerson);
    form.setValue("inventoryNumber", detail.inventoryNumber);
    form.setValue("acquisitionCost", detail.acquisitionCost);
    form.setValue("currency", detail.currency);
    form.setValue("acquiredOn", detail.acquiredOn);
  }, [detail, form]);

  const stale = Boolean(detail && revision && detail.revision !== revision);
  const allowed = Boolean(
    detail?.canManage && detail.status !== AssetStatus.RETIRED,
  );
  const acquired = detail?.status === AssetStatus.ACQUIRED;
  return (
    <AssetActionForm
      title="edit.title"
      description="edit.description"
      companyId={companyId}
      savedId={data?.id}
    >
      <AssetRecordPickers companyId={companyId} />
      <AssetActionAvailability
        assetId={assetId}
        error={error}
        stale={stale}
        unavailable={Boolean(detail && !allowed)}
        loading={!detail}
      />
      {allowed && !stale && revision && (
        <>
          <Div className="grid gap-4 @sm:grid-cols-2">
            {acquired && (
              <TextFieldWidget
                fieldName="inventoryNumber"
                field={children.inventoryNumber}
              />
            )}
            <TextFieldWidget fieldName="name" field={children.name} />
            <TextFieldWidget fieldName="location" field={children.location} />
            <TextFieldWidget
              fieldName="responsiblePerson"
              field={children.responsiblePerson}
            />
            {acquired && (
              <>
                <AssetAmountField
                  label={t("fields.acquisitionCost")}
                  value={form.watch("acquisitionCost")}
                  currency={form.watch("currency")}
                  invalid={Boolean(form.formState.errors.acquisitionCost)}
                  errorMessage={t("workflow.amountError")}
                  onChange={(value) =>
                    form.setValue("acquisitionCost", value, {
                      shouldDirty: true,
                    })
                  }
                />
                <CurrencySelectFieldWidget
                  fieldName="currency"
                  field={children.currency}
                />
                <TextFieldWidget
                  fieldName="acquiredOn"
                  field={children.acquiredOn}
                />
              </>
            )}
          </Div>
          <SubmitButtonWidget<typeof definitions.PATCH>
            field={{ text: "edit.submit", className: "self-start" }}
          />
        </>
      )}
    </AssetActionForm>
  );
}
