"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { ControlPanelSearch } from "next-vibe/unified-ui/templates/control-panel/search";
import { type JSX, useState } from "react";
import type { z } from "zod";

import { scopedTranslation } from "../i18n";
import listDefinition from "../list/definition";
import { formatStatementMoney } from "../statement/display";
import { BankAccountPicker } from "./account-picker";
import type { bankLineSchema } from "./schemas";

type BankLine = z.infer<typeof bankLineSchema>;

export function bankLineLabel(line: BankLine, locale: CountryLanguage): string {
  const reference = /^(?:(?:hash|id):)?[a-f0-9]{64}$/u.test(line.transactionId)
    ? undefined
    : line.transactionId;
  const title =
    line.counterparty || line.description || line.sourceReference || reference;
  return [
    title,
    formatDocDate(line.bookedDate, locale),
    formatStatementMoney(line.amount, line.currency, locale),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function BankLinePicker({
  companyId,
  value,
  status,
  onSelect,
}: {
  companyId: string;
  value?: string;
  status: "open" | "matched" | "all";
  onSelect: (id: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const [accountId, setAccountId] = useState<string>();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const query = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: {
      companyId,
      accountId,
      page,
      status,
      statementId: "all",
      search: appliedSearch || undefined,
    },
    options: {},
    logger,
    user,
  });
  const result =
    query.data?.selectedCompanyId === companyId ? query.data : undefined;
  const lines = result?.lines ?? [];
  const selected = lines.find(({ id }) => id === value);

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <BankAccountPicker
        companyId={companyId}
        accountId={accountId ?? result?.selectedAccountId ?? undefined}
        accountName={result?.selectedAccountName}
        accountStatuses={result?.accountStatuses}
        onSelect={(id) => {
          setAccountId(id);
          setPage(1);
        }}
      />
      <ControlPanelSearch
        locale={locale}
        searchable
        placeholder={t("ui.searchPlaceholder")}
        value={search}
        onValueChange={(next) => setSearch(next.slice(0, 120))}
        onSubmit={() => {
          setAppliedSearch(search.trim());
          setPage(1);
        }}
        facets={
          appliedSearch
            ? [
                {
                  id: "bank-line-search",
                  kind: "search",
                  label: appliedSearch,
                  onRemove: () => {
                    setSearch("");
                    setAppliedSearch("");
                    setPage(1);
                  },
                },
              ]
            : []
        }
      />
      {query.isError ? (
        <ResultBanner
          variant="warning"
          title={query.error?.message ?? t("errors.network.title")}
        />
      ) : query.isLoadingFresh ? (
        <LoadingBlock />
      ) : (
        <>
          <Select
            value={selected?.id}
            onValueChange={(id) => {
              if (lines.some((line) => line.id === id)) {
                onSelect(id);
              }
            }}
            disabled={lines.length === 0 || query.isFetching}
          >
            <SelectTrigger aria-label={t("fields.line")} className="max-w-full">
              <SelectValue placeholder={t("fields.line")} />
            </SelectTrigger>
            <SelectContent>
              {lines.map((line) => (
                <SelectItem key={line.id} value={line.id}>
                  {bankLineLabel(line, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {lines.length === 0 && (
            <ResultBanner
              variant="info"
              title={t(
                appliedSearch ? "ui.noSearchResults" : "ui.noTransactions",
              )}
            />
          )}
          {result && result.pageCount > 1 && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={page === 1 || query.isFetching}
                onClick={() => setPage(page - 1)}
              >
                {t("ui.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={page >= result.pageCount || query.isFetching}
                onClick={() => setPage(page + 1)}
              >
                {t("ui.next")}
              </Button>
            </Div>
          )}
        </>
      )}
    </Div>
  );
}
