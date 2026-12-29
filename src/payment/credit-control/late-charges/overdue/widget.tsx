"use client";

import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import charges from "../definition";
import type definition from "./definition";

export function OverdueControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={false}
      main={{ label: t("lateCharges.draftsSection"), onClick: () => undefined }}
      more={[
        {
          label: t("lateCharges.draftsSection"),
          everybody: true,
          onClick: () =>
            push(charges.GET, {
              data: data
                ? {
                    companyId: data.selectedCompanyId,
                    asOfDate: data.evaluatedAsOfDate,
                  }
                : undefined,
            }),
        },
      ]}
    >
      {children}
    </CollectionButtons>
  );
}

export function OverdueListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={t("lateCharges.overdueInvoicesSection")}
      empty={t("lateCharges.emptyOverdue")}
      description={t("lateCharges.description")}
      emptyHint={t("lateCharges.description")}
      rows={(data?.overdueInvoices ?? []).map((invoice) => ({
        id: invoice.invoiceId,
        title: invoice.invoiceNumber,
        facts: [
          formatDocDate(invoice.dueDate, locale),
          formatMoney(invoice.openAmount, invoice.currency, locale),
        ],
      }))}
    />
  );
}
