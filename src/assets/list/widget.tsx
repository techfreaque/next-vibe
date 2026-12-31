"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { formatCollectionAmount } from "next-vibe/unified-ui/templates/collection/format-collection-amount";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, type ReactNode, useEffect, useRef } from "react";

import detail from "../[assetId]/definition";
import create from "../create/definition";
import type definitions from "./definition";
import type { AssetListResponse } from "./definition";

export function AssetListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const view = useWidgetValue<typeof definitions.GET>()?.view;
  return (
    <CollectionSlots summary={view && <SenseDashboardWidget inline />}>
      {children}
    </CollectionSlots>
  );
}

function AssetCreateButton({ companyId }: { companyId: string }): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  return (
    <Button
      type="button"
      onClick={() => navigation.push(create.POST, { data: { companyId } })}
    >
      {t("create.title")}
    </Button>
  );
}

type AssetListRow = AssetListResponse["assets"][number];

export function AssetListWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const value = useWidgetValue<typeof definitions.GET>();
  const response = useWidgetResponse();
  const form = useWidgetForm<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const onSubmit = useWidgetOnSubmit();
  const locale = useWidgetLocale();
  const onPick = usePickerCallback<AssetListRow>();
  const companyId = form.watch("companyId");
  const search = form.watch("search");
  const status = form.watch("status");
  const scope = JSON.stringify([companyId, search, status]);
  const priorScope = useRef(scope);
  const data =
    responseOnly || (value?.selectedCompanyId ?? undefined) === companyId
      ? value
      : undefined;
  const page = form.watch("page") ?? 1;
  const pageSize = form.watch("pageSize") ?? 20;
  const showControls = interactive && !responseOnly;

  useEffect(() => {
    if (priorScope.current === scope) {
      return;
    }
    priorScope.current = scope;
    form.setValue("page", 1, { shouldDirty: true });
  }, [form, scope]);

  const goToPage = (nextPage: number): void => {
    if (nextPage === page) {
      return;
    }
    form.setValue("page", nextPage, { shouldDirty: true });
    onSubmit?.();
  };

  const openAsset = (asset: AssetListRow): void => {
    if (onPick) {
      onPick(asset);
      return;
    }
    navigation.push(detail.GET, {
      data: { companyId: asset.companyId },
      urlPathParams: { assetId: asset.id },
    });
  };
  const controls = (
    <Div className="grid gap-4 @sm:grid-cols-3">
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={children.companyId}
      />
      <TextFieldWidget fieldName="search" field={children.search} />
      <SelectFieldWidget fieldName="status" field={children.status} />
    </Div>
  );
  const createAction =
    showControls && !onPick && data?.canManage && companyId ? (
      <AssetCreateButton companyId={companyId} />
    ) : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        actions={createAction}
      />
      {showControls && controls}
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : !data && companyId ? (
        <LoadingBlock />
      ) : data?.assets.length ? (
        <Div className="overflow-hidden rounded-lg border">
          {data.assets.map((asset) => (
            <ListItem
              key={asset.id}
              title={asset.name}
              subtitle={`${asset.inventoryNumber} · ${formatCollectionAmount({ amount: asset.acquisitionCost, currency: asset.currency }, locale)} · ${t(asset.status)}`}
              onClick={showControls ? () => openAsset(asset) : undefined}
            />
          ))}
        </Div>
      ) : (
        <EmptyBlock
          title={t(
            companyId || responseOnly
              ? "feedback.empty"
              : "feedback.pickCompany",
          )}
        />
      )}
      {showControls && data && (page > 1 || data.total > pageSize) && (
        <Div className="flex flex-row gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            {t("navigation.previous")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={page * pageSize >= data.total}
            onClick={() => goToPage(page + 1)}
          >
            {t("navigation.next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
