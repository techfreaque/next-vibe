"use client";

import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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

import { MandateAction, type MandateStatusValue } from "../../enum";
import { groupedIban, MandatePill } from "../../shared/mandate-words";
import type definition from "./definition";

export function MandateListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const rows = new Map((data?.mandates ?? []).map((row) => [row.id, row]));
  const addMandate = (): void => {
    void Promise.all([
      import("../definition"),
      import("../[mandateId]/definition"),
    ]).then(([{ default: mandate }, { default: record }]) =>
      push(mandate.POST, {
        data: {
          companyId: form.getValues("companyId"),
          action: MandateAction.SAVE,
        },
        replaceOnSuccess: {
          endpoint: record.GET,
          getUrlPathParams: ({ mandate: created }) => ({
            mandateId: created.id,
          }),
        },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={data?.canManage}
      main={{ label: t("overview.addMandate"), onClick: addMandate }}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        if (column === "iban") {
          return (
            <Span className="whitespace-nowrap">{groupedIban(row.iban)}</Span>
          );
        }
        return column === "status" ? (
          <MandatePill status={row.status} label={t(row.status)} />
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The mandates as a result in a chat; the app shows the shared list. */
export function MandateListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const mandates = useWidgetValue<typeof definition.GET>()?.mandates ?? [];
  const pill = (status: MandateStatusValue): JSX.Element => (
    <MandatePill status={status} label={t(status)} />
  );
  return (
    <CollectionResult
      title={t("mandates.title")}
      description={t("mandates.description")}
      empty={t("mandates.empty")}
      emptyHint={t("mandates.emptyHint")}
      rows={mandates.map((row) => ({
        id: row.id,
        title: row.partnerName,
        facts: [
          row.reference,
          groupedIban(row.iban),
          formatDocDate(row.signedOn, locale),
        ],
        badges: pill(row.status),
      }))}
    />
  );
}
