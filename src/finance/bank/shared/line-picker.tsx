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
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { ControlPanelSearch } from "next-vibe/unified-ui/templates/control-panel/search";
import { type JSX, useState } from "react";
import type { z } from "zod";

import { scopedTranslation } from "../i18n";
import listDefinition from "../list/definition";
import { formatStatementMoney } from "../statement/display";
import { BankAccountPicker } from "./account-picker";
import type { bankLineSchema } from "./schemas";

type BankLine = z.infer<typeof bankLineSchema>;

export function bankLineLabel(
  line: BankLine,
  locale: CountryLanguage,
  showReference = true,
): string {
  const reference = /^(?:(?:hash|id):)?[a-f0-9]{64}$/u.test(line.transactionId)
    ? undefined
    : line.transactionId;
  const title =
    line.counterparty ||
    line.description ||
    (showReference ? line.sourceReference || reference : undefined);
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
  searchScope,
  onSelect,
}: {
  companyId: string;
  value?: string;
  status: "open" | "matched" | "all";
  searchScope?: {
    bookedFrom: string;
    accepts: (line: BankLine) => boolean;
  };
  onSelect: (id: string, line: BankLine) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: panelT } = panelTranslation.scopedT(locale);
  const [accountId, setAccountId] = useState<string>();
  const [page, setPage] = useState(1);
  const [appliedSearch, setAppliedSearch] = useState("");
  const searchEnabled = !searchScope || appliedSearch.trim().length > 0;
  const query = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: {
      companyId,
      accountId,
      bookedFrom: searchScope?.bookedFrom,
      page,
      status,
      statementId: "all",
      search: appliedSearch || undefined,
    },
    options: { enabled: searchEnabled },
    logger,
    user,
  });
  const result =
    query.data?.selectedCompanyId === companyId ? query.data : undefined;
  const lines =
    result?.lines.filter((line) => searchScope?.accepts(line) ?? true) ?? [];
  const selected = lines.find(({ id }) => id === value);

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      {!searchScope && (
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
      )}
      <ControlPanelSearch
        locale={locale}
        searchable
        placeholder={t("ui.searchPlaceholder")}
        value={appliedSearch}
        maxLength={120}
        onSearch={(queryText) => {
          setAppliedSearch(queryText);
          setPage(1);
        }}
        facets={[]}
      />
      {searchEnabled &&
        (query.isError ? (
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
                const line = lines.find((candidate) => candidate.id === id);
                if (line) {
                  onSelect(id, line);
                }
              }}
              disabled={lines.length === 0 || query.isFetching}
            >
              <SelectTrigger
                aria-label={t("fields.line")}
                className="max-w-full"
              >
                <SelectValue placeholder={t("fields.line")} />
              </SelectTrigger>
              <SelectContent className="w-[var(--radix-select-trigger-width)]">
                {lines.map((line) => (
                  <SelectItem
                    key={line.id}
                    value={line.id}
                    className="whitespace-normal break-words [&>span:last-child]:min-w-0"
                  >
                    {bankLineLabel(line, locale, !searchScope)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {lines.length === 0 && (
              <ResultBanner
                variant="info"
                message={appliedSearch ? panelT("noRecordsHint") : undefined}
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
        ))}
    </Div>
  );
}
