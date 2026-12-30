"use client";

import { Button } from "next-vibe/ui/components/button";
import { Input } from "next-vibe/ui/components/input";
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
import { z } from "zod";

import type definition from "./definition";
const groupChoice = z.object({ id: z.uuid(), name: z.string() });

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
  const onPick = usePickerCallback<z.infer<typeof groupChoice>>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const search = form.watch("filters.search");
  const all = data?.categories ?? [];
  // A hidden category stays on its products, but nobody picks it any more.
  const categories = onPick ? all.filter(({ isActive }) => isActive) : all;
  return (
    <CollectionResult
      title={t("get.title")}
      description={t("get.description")}
      empty={t("get.widget.emptyTitle")}
      emptyHint={t("get.widget.empty")}
      actions={
        onPick && data?.canWrite ? (
          <Button
            type="button"
            onClick={() => {
              const companyId = form.getValues("filters.companyId");
              void import("../create/definition").then(({ default: create }) =>
                navigation.replace(create.POST, {
                  data: { details: { companyId } },
                  renderInModal: true,
                  pickerCallback: (value) => {
                    const picked = groupChoice.safeParse(value);
                    if (picked.success) {
                      onPick(picked.data);
                    }
                  },
                }),
              );
            }}
          >
            {t("get.widget.addCategory")}
          </Button>
        ) : undefined
      }
      toolbar={
        onPick ? (
          <Input
            aria-label={t("get.widget.search")}
            placeholder={t("get.widget.search")}
            value={search ?? ""}
            onChangeText={(value) => {
              form.setValue("filters.search", value || undefined, {
                shouldDirty: true,
              });
              form.setValue("page", 1, { shouldDirty: true });
            }}
          />
        ) : undefined
      }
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
