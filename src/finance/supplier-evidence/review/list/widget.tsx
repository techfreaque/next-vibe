"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";

/** "Add e-invoice", for those who may turn documents into bills. */
export function ReviewInboxListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const companyId = useWidgetForm<typeof definition.GET>().watch("companyId");
  const { push } = useWidgetNavigation();
  const add = data?.canManage ? (
    <Button
      type="button"
      size="sm"
      onClick={() => {
        void import("../intake/definition").then((def) =>
          push(def.default.POST, { data: { companyId } }),
        );
      }}
    >
      {t("intake.titleShort")}
    </Button>
  ) : null;
  return (
    <CollectionSlots buttons={add ?? <Div />} emptyAction={add}>
      {children}
    </CollectionSlots>
  );
}

/** The documents to check as a result in a chat; the app shows the shared list. */
export function ReviewInboxListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const items = useWidgetValue<typeof definition.GET>()?.items ?? [];
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
      />
      {items.length === 0 ? (
        <EmptyBlock
          title={t("list.emptyTitle")}
          message={t("list.emptyDescription")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {items.map((item) => (
            <ListItem
              key={item.id}
              title={item.supplierName ?? t("reasons.missing_supplier_name")}
              subtitle={[item.documentNumber, item.problems]
                .filter(Boolean)
                .join(" · ")}
              badges={
                <StatusPill status={item.status} label={t(item.status)} />
              }
              meta={
                item.totalAmount && item.currency
                  ? formatMoney(item.totalAmount, item.currency, locale)
                  : undefined
              }
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
