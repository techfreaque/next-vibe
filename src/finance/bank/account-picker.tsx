"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useEffect, useRef, useState } from "react";
import { z } from "zod";

import accountListDefinition from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype } from "@/chart-of-accounts/enum";

import { resolveAutoBankAccountId } from "./account-picker-logic";
import { scopedTranslation } from "./i18n";

const accountSelection = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  name: z.string(),
  subtype: z.string(),
  code: z.string(),
  isActive: z.boolean(),
});

export function BankAccountPicker({
  companyId,
  accountId,
  accountName,
  onSelect,
}: {
  companyId?: string;
  accountId?: string;
  accountName?: string | null;
  onSelect(id: string): void;
}): JSX.Element {
  const { push } = useWidgetNavigation();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  const [picked, setPicked] = useState<{
    companyId: string;
    id: string;
    name: string;
  }>();
  const [selectionRejected, setSelectionRejected] = useState(false);

  // Track which company has already had an explicit pick or initial auto-select,
  // so refetches never overwrite an operator's explicit bank account choice.
  const userPickedForCompany = useRef<{ companyId: string; id: string } | null>(
    null,
  );
  const autoSelectedForCompany = useRef<string | null>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const bankAccountsQuery = useApiQuery({
    endpoint: accountListDefinition.GET,
    requestData: {
      companyId,
      postableOnly: true,
      subtypes: [AccountSubtype.BANK],
      page: 1,
      pageSize: 50,
    },
    options: {
      enabled: interactive && Boolean(companyId),
      queryKey: `bank-account-picker:${companyId ?? ""}`,
    },
    logger,
    user,
  });
  const bankAccounts = bankAccountsQuery.data?.accounts;

  useEffect(() => {
    if (
      !companyId ||
      bankAccountsQuery.isFetching ||
      !bankAccounts ||
      bankAccounts.length === 0
    ) {
      return;
    }
    const companyOwned = bankAccounts.filter(
      (acct) => acct.companyId === companyId,
    );
    if (companyOwned.length === 0) {
      return;
    }
    if (accountId) {
      if (companyOwned.some((acct) => acct.id === accountId)) {
        autoSelectedForCompany.current = companyId;
      }
      return;
    }
    const nextId = resolveAutoBankAccountId({
      companyId,
      accountId,
      bankAccounts: companyOwned,
      userPickedCompanyId: userPickedForCompany.current?.companyId,
      autoSelectedCompanyId: autoSelectedForCompany.current,
    });
    if (nextId) {
      autoSelectedForCompany.current = companyId;
      onSelectRef.current(nextId);
    }
  }, [accountId, bankAccounts, bankAccountsQuery.isFetching, companyId]);

  const resolvedFromQuery =
    accountId && companyId && bankAccounts
      ? bankAccounts.find(
          (acct) => acct.id === accountId && acct.companyId === companyId,
        )
      : undefined;
  const label =
    (picked && picked.id === accountId && picked.companyId === companyId
      ? picked.name
      : accountName) ??
    (resolvedFromQuery
      ? `${resolvedFromQuery.code} · ${resolvedFromQuery.name}`
      : undefined) ??
    t("fields.account");

  const open = (): void => {
    if (!companyId) {
      return;
    }
    void (async (): Promise<void> => {
      const { default: definition } =
        await import("@/chart-of-accounts/account/list/definition");
      push(definition.GET, {
        data: {
          companyId,
          postableOnly: true,
          subtypes: [AccountSubtype.BANK],
        },
        renderInModal: true,
        pickerLabelField: "name",
        pickerCallback: (candidate) => {
          const parsed = accountSelection.safeParse(candidate);
          if (
            !parsed.success ||
            parsed.data.companyId !== companyId ||
            parsed.data.subtype !== AccountSubtype.BANK ||
            !parsed.data.isActive
          ) {
            setSelectionRejected(true);
            return;
          }
          setSelectionRejected(false);
          userPickedForCompany.current = {
            companyId,
            id: parsed.data.id,
          };
          autoSelectedForCompany.current = companyId;
          setPicked({
            companyId,
            id: parsed.data.id,
            name: `${parsed.data.code} · ${parsed.data.name}`,
          });
          onSelect(parsed.data.id);
        },
      });
    })();
  };

  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Button
        type="button"
        variant="outline"
        disabled={!companyId}
        aria-label={t("fields.account")}
        onClick={open}
        className="w-fit max-w-full whitespace-normal"
      >
        {label}
      </Button>
      {selectionRejected && (
        <P className="text-sm text-destructive">
          {t("errors.validation.description")}
        </P>
      )}
    </Div>
  );
}
