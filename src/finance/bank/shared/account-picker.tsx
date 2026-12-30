"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useEffect, useRef } from "react";
import type { z } from "zod";

import { AccountSubtype } from "@/chart-of-accounts/enum";

import { scopedTranslation } from "../i18n";
import listDefinition from "../list/definition";
import {
  type AutoSelectBankState,
  resolveAutoBankAccountId,
} from "./account-picker-logic";
import type { bankAccountStatusSchema } from "./schemas";

export function useAutoBankAccount(
  {
    companyId,
    accountId,
    bankAccounts,
  }: Pick<AutoSelectBankState, "companyId" | "accountId" | "bankAccounts">,
  onSelect: (id: string) => void,
): void {
  const autoSelected = useRef<string | null>(null);
  useEffect(() => {
    const next = resolveAutoBankAccountId({
      companyId,
      accountId,
      bankAccounts,
      autoSelectedCompanyId: autoSelected.current,
    });
    if (companyId && next) {
      autoSelected.current = companyId;
      onSelect(next);
    }
  }, [accountId, bankAccounts, companyId, onSelect]);
}

export function BankAccountPicker({
  companyId,
  accountId,
  accountName,
  accountStatuses,
  onSelect,
}: {
  companyId?: string;
  accountId?: string;
  accountName?: string | null;
  accountStatuses?: z.infer<typeof bankAccountStatusSchema>[];
  onSelect: (id: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  const query = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId, page: 1, statementId: "all" },
    options: { enabled: interactive && Boolean(companyId) && !accountStatuses },
    logger,
    user,
  });
  const accounts =
    accountStatuses ??
    (query.data?.selectedCompanyId === companyId
      ? query.data?.accountStatuses
      : undefined);

  useAutoBankAccount(
    {
      companyId,
      accountId,
      bankAccounts: companyId
        ? accounts?.map(({ accountId: id }) => ({
            id,
            companyId,
            isActive: true,
            subtype: AccountSubtype.BANK,
          }))
        : undefined,
    },
    onSelect,
  );

  const selected = accounts?.find(({ accountId: id }) => id === accountId);
  const label = selected?.accountName ?? accountName ?? t("fields.account");

  return (
    <Select
      value={accountId}
      onValueChange={onSelect}
      disabled={!accounts?.length}
    >
      <SelectTrigger
        aria-label={t("fields.account")}
        className="w-fit max-w-full"
      >
        <SelectValue placeholder={label}>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {accounts?.map((account) => (
          <SelectItem key={account.accountId} value={account.accountId}>
            {account.accountName}
            {accounts.filter(
              ({ accountName: name }) => name === account.accountName,
            ).length > 1
              ? ` (${account.accountCode})`
              : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
