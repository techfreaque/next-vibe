"use client";

import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";
import type { CategoryListGetResponseOutput } from "./definition";

type Category = CategoryListGetResponseOutput["categories"][number];

export function ProductCategoryControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{
        label: t("get.widget.addCategory"),
        onClick: () => {
          const companyId = form.getValues("filters.companyId");
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, { data: { details: { companyId } } }),
          );
        },
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The categories in a chat and in a picker; the app shows the shared list. */
export function ProductCategoryListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const onPick = usePickerCallback<Category>();
  const all = useWidgetValue<typeof definition.GET>()?.categories ?? [];
  // A hidden category stays on its products, but nobody picks it any more.
  const categories = onPick ? all.filter(({ isActive }) => isActive) : all;
  return (
    <CollectionResult
      title={t("get.title")}
      description={t("get.description")}
      empty={t("get.widget.emptyTitle")}
      emptyHint={t("get.widget.empty")}
      rows={categories.map((category) => ({
        id: category.id,
        title: category.name,
        facts: [
          category.parentName,
          category.isActive ? null : t("get.widget.inactive"),
        ],
        onClick:
          onPick &&
          ((): void => {
            onPick(category);
            navigation.pop();
          }),
      }))}
    />
  );
}
