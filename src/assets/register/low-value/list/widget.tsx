"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";

const SOURCE_LABEL = {
  company: "lowValue.list.sourceCompany",
  profile: "lowValue.list.sourceProfile",
  none: "lowValue.list.sourceNone",
} as const;

/** The limit in force, where it comes from and what it leaves out. */
function LowValueLimit(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return null;
  }
  return (
    <Div className="flex flex-col gap-2 pb-3">
      {data.threshold && data.thresholdCurrency ? (
        <P className="text-sm text-muted-foreground">
          {[
            `${t("fields.threshold")}: ${formatMoney(data.threshold, data.thresholdCurrency, locale)}`,
            t(SOURCE_LABEL[data.thresholdSource]),
            data.legalBasis,
          ]
            .filter(Boolean)
            .join(" · ")}
        </P>
      ) : (
        <ResultBanner
          variant="warning"
          title={t("lowValue.list.noThreshold")}
        />
      )}
      {data.otherCurrencyCount > 0 && (
        <ResultBanner
          variant="info"
          title={t("lowValue.list.otherCurrency", {
            count: data.otherCurrencyCount,
          })}
        />
      )}
    </Div>
  );
}

export function LowValueControls({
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
      allowed={data?.canManage}
      main={{
        label: t("lowValue.list.setPolicy"),
        onClick: () => {
          void import("../policy/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
      header={<LowValueLimit />}
    >
      {children}
    </CollectionButtons>
  );
}

/** The low-value assets in a chat; the app shows the shared list. */
export function LowValueListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const items = useWidgetValue<typeof definition.GET>()?.items ?? [];
  return (
    <CollectionResult
      title={t("lowValue.list.title")}
      description={t("lowValue.list.description")}
      empty={t("lowValue.list.empty")}
      emptyHint={t("lowValue.list.emptyMessage")}
      rows={items.map((item) => ({
        id: item.assetId,
        title: item.name,
        facts: [
          item.inventoryNumber,
          item.location,
          item.responsiblePerson,
          t(item.state),
        ],
        meta: formatMoney(item.acquisitionCost, item.currency, locale),
      }))}
    />
  );
}
