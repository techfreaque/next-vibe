"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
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
import { resolveEndpoint } from "next-vibe/unified-ui/hooks/resolve-endpoint";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { DocumentScopePicker } from "@/finance/document-list-ui";

import type { AttentionItemKey } from "./constants";
import type definition from "./definition";
import type { AttentionItem } from "./definition";

const ITEM_ICONS = {
  overdueInvoices: "receipt",
  billsToApprove: "file-text",
  billsToPay: "banknote",
  bankLinesToBook: "wallet",
  documentsToReview: "inbox",
  mailBillsToReview: "mail",
  expenseReportsToApprove: "credit-card",
  draftJournalEntries: "pencil",
  taxFilingsDue: "calendar",
  unresolvedErrors: "alert-triangle",
  openSupportTickets: "message-square",
  subscriptionsCanceledToday: "x-circle",
} as const satisfies Record<AttentionItemKey, string>;

/** Items that warn rather than inform: money or deadlines already late. */
const URGENT_KEYS: ReadonlySet<AttentionItemKey> = new Set([
  "overdueInvoices",
  "taxFilingsDue",
  "unresolvedErrors",
]);

/** Due dates are calendar days at UTC midnight; due today is not late yet. */
function startOfUtcToday(): Date {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now;
}

export function WorkspaceAttentionWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive();
  const embedded = interactive && responseOnly;
  const isInteractive = interactive && !responseOnly;
  const companyId = form.watch("companyId");
  const items = data?.items ?? [];

  const open = (item: AttentionItem): void => {
    void resolveEndpoint(item.alias)
      .catch(() => null)
      .then((endpoint) => {
        if (endpoint) {
          push(endpoint, { data: item.args });
        }
        return undefined;
      });
  };

  const plural = new Intl.PluralRules(stableIntlLocale(locale));
  const itemLabel = ({ key, count }: AttentionItem): string => {
    switch (plural.select(count)) {
      case "one":
        return t(`itemsOne.${key}`);
      case "few":
        return t(`itemsFew.${key}`);
      default:
        return t(`items.${key}`);
    }
  };

  const detail = (item: AttentionItem): string | undefined => {
    if (item.amount !== undefined && item.currency) {
      return formatMoney(item.amount, item.currency, locale);
    }
    if (item.dueDate) {
      const past = new Date(item.dueDate) < startOfUtcToday();
      return t(past ? "widget.overdueSince" : "widget.nextDue", {
        date: formatDocDate(item.dueDate, locale),
      });
    }
    return undefined;
  };

  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : "md"}
      className="min-w-0"
    >
      {!embedded && <WidgetHeader size="page" title={t("title")} />}
      {isInteractive && (
        <Div className="flex min-w-0 flex-wrap items-center gap-2">
          <DocumentScopePicker
            kind="company"
            required
            appliedLabel={data?.selectedCompanyName}
            value={companyId ?? data?.selectedCompanyId ?? undefined}
            onSelect={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {response?.success !== false && !data && (
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      )}
      {data && (
        <Div className="flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-3">
          {embedded && (
            <Span className="text-sm font-semibold">{t("title")}</Span>
          )}
          {items.length === 0 ? (
            <Div className="flex items-center gap-2">
              <Icon
                icon="check-circle"
                className="size-4 shrink-0 text-success"
              />
              <Span className="text-sm text-muted-foreground">
                {t("widget.empty")}
              </Span>
            </Div>
          ) : (
            <Div className="grid min-w-0 grid-cols-1 gap-2 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {items.map((item) => {
                const extra = detail(item);
                const urgent = URGENT_KEYS.has(item.key);
                const count = new Intl.NumberFormat(
                  stableIntlLocale(locale),
                ).format(item.count);
                const label = itemLabel(item);
                return (
                  <Button
                    key={item.key}
                    type="button"
                    variant="outline"
                    disabled={!interactive}
                    onClick={() => open(item)}
                    aria-label={`${count} ${label}`}
                    // Without a target it is a plain figure, not a switched off button.
                    className="h-auto min-w-0 justify-start gap-3 whitespace-normal px-3 py-2 text-left disabled:opacity-100"
                  >
                    <Icon
                      icon={ITEM_ICONS[item.key]}
                      className={
                        urgent
                          ? "size-4 shrink-0 text-destructive"
                          : "size-4 shrink-0 text-muted-foreground"
                      }
                    />
                    <Span
                      className={
                        urgent
                          ? "shrink-0 text-base font-semibold tabular-nums text-destructive"
                          : "shrink-0 text-base font-semibold tabular-nums"
                      }
                    >
                      {count}
                    </Span>
                    <Div className="flex min-w-0 flex-1 flex-col">
                      <Span className="text-sm font-medium leading-snug">
                        {label}
                      </Span>
                      {extra && (
                        <Span className="text-xs text-muted-foreground tabular-nums">
                          {extra}
                        </Span>
                      )}
                    </Div>
                  </Button>
                );
              })}
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
