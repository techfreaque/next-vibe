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

import type { VerificationStatusValue } from "../enum";
import { VerificationStatusPill } from "../shared/result-cards";
import type definition from "./definition";

/** How many results need a look, only when some do. */
function VerificationSummary(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const facts = [
    data?.warnings ? `${t("fields.warnings")}: ${data.warnings}` : null,
    data?.stale ? `${t("fields.stale")}: ${data.stale}` : null,
  ].filter(Boolean);
  return facts.length > 0 ? (
    <Span className="text-sm text-muted-foreground">{facts.join(" · ")}</Span>
  ) : null;
}

export function VerificationListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const rows = new Map((data?.items ?? []).map((row) => [row.id, row]));
  const company = (): { companyId: string } => ({
    companyId: form.getValues("companyId"),
  });
  const verify = (): void => {
    void import("../check/definition").then(({ default: check }) =>
      push(check.POST, { data: company() }),
    );
  };
  const recheck = (): void => {
    void import("../recheck/definition").then(({ default: again }) =>
      push(again.POST, { data: company() }),
    );
  };
  return (
    <CollectionButtons
      allowed={Boolean(data)}
      main={{ label: t("list.verifyAction"), onClick: verify }}
      more={[{ label: t("list.recheckAction"), onClick: recheck }]}
      header={<VerificationSummary />}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (row && column === "status") {
          return <VerificationStatusPill status={row.status} />;
        }
        return row?.stale && column === "checkedAt"
          ? `${formatDocDate(row.checkedAt, locale)} · ${t("fields.stale")}`
          : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

function pill(status: typeof VerificationStatusValue): JSX.Element {
  return <VerificationStatusPill status={status} />;
}

/** The results as an answer in a chat; the app shows the shared list. */
export function VerificationListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const items = useWidgetValue<typeof definition.GET>()?.items ?? [];
  return (
    <CollectionResult
      title={t("list.titleShort")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.emptyHint")}
      rows={items.map((item) => ({
        id: item.id,
        title: item.partnerName,
        facts: [
          t(item.checkKind),
          item.finding,
          formatDocDate(item.checkedAt, locale),
        ],
        badges: pill(item.status),
      }))}
    />
  );
}
