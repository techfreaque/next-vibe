"use client";

import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CategoryWidget(): JSX.Element {
  const category = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  if (!category) {
    return (
      <WidgetShell layout="page">
        <FormAlertWidget field={{}} />
        <LoadingBlock />
      </WidgetShell>
    );
  }
  const categoryId = form.getValues("categoryId");
  const edit = (): void => {
    void import("../update/definition").then(({ default: update }) =>
      push(update.PATCH, {
        urlPathParams: { categoryId },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const showProducts = (): void => {
    void import("../../../catalog/list/definition").then(
      ({ default: catalog }) =>
        push(catalog.GET, { data: { filters: { categoryId } } }),
    );
  };
  const buttons = interactive ? (
    <>
      <Button type="button" variant="outline" onClick={showProducts}>
        {t("patch.showProducts")}
      </Button>
      {category.canWrite && (
        <Button type="button" onClick={edit}>
          {t("patch.edit")}
        </Button>
      )}
    </>
  ) : undefined;
  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={category.name} actions={buttons} />
      <RecordSheet>
        <RecordSheetTitle
          title={category.name}
          badges={
            <StatusPill
              status={category.isActive ? "active" : "inactive"}
              variant={category.isActive ? "success" : "muted"}
              label={
                category.isActive
                  ? t("patch.isActiveLabel")
                  : t("patch.hiddenState")
              }
            />
          }
        />
        <RecordFieldGroup
          fields={[
            {
              id: "parent",
              label: t("post.parentId.label"),
              value: category.parentName ?? "-",
            },
            {
              id: "products",
              label: t("patch.productCount"),
              value: String(category.productCount),
            },
            {
              id: "order",
              label: t("post.sortOrder.label"),
              value: String(category.sortOrder),
            },
          ]}
        />
      </RecordSheet>
    </WidgetShell>
  );
}
