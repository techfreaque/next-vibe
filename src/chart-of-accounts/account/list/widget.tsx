"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { type JSX, type ReactNode, useEffect, useRef, useState } from "react";

import { useBooksReadOnly } from "@/companies/_shared/workspace-company-context";

import {
  AccountSubtypeOptions,
  AccountType,
  AccountTypeOptions,
} from "../../enum";
import { setCachedAccount } from "../_shared/account-picker-cache";
import type definition from "./definition";
import type { CoaAccountListResponseOutput } from "./definition";
import { orderedAccounts } from "./shared/tree";

type Account = CoaAccountListResponseOutput["accounts"][number];

function AccountFlags({ account }: { account: Account }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <Span className="flex flex-wrap gap-1 @max-2xl/rw:justify-end">
      {!account.isActive && (
        <StatusPill
          status="inactive"
          variant="muted"
          label={t("get.widget.inactive")}
        />
      )}
      {account.isPostable && (
        <StatusPill
          status="postable"
          variant="info"
          label={t("get.response.isPostable")}
        />
      )}
      {account.isSystem && (
        <StatusPill
          status="system"
          variant="muted"
          label={t("get.response.isSystem")}
        />
      )}
    </Span>
  );
}

function AccountClassification({
  account,
  parent,
}: {
  account: Account;
  parent: Account | undefined;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const subtype = AccountSubtypeOptions.find(
    ({ value }) => value === account.subtype,
  );
  return (
    <Span className="flex min-w-0 flex-col gap-1">
      <Span className="flex flex-wrap items-center gap-x-2 gap-y-1 @max-2xl/rw:justify-end">
        <Span>{subtype ? t(subtype.label) : account.subtype}</Span>
        <AccountFlags account={account} />
      </Span>
      {account.officialName && (
        <Span className="text-xs text-muted-foreground">
          {account.officialName}
        </Span>
      )}
      {parent && (
        <Span className="text-xs text-muted-foreground">{parent.name}</Span>
      )}
    </Span>
  );
}

function AccountBalance({ account }: { account: Account }): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const debitNormal =
    account.type === AccountType.ASSET || account.type === AccountType.EXPENSE;
  const balances = account.balances ?? [];
  if (balances.length === 0) {
    return null;
  }
  return (
    <Span className="text-right tabular-nums">
      {balances.map(({ currency, amount }) => (
        <Span key={currency} className="block">
          {formatMoney(String(Math.abs(amount)), currency, locale)}
          {balances.length > 1 && (
            <Span className="ml-1 text-xs text-muted-foreground">
              {currency}
            </Span>
          )}
          {amount !== 0 && (
            <Span className="ml-1 text-xs text-muted-foreground">
              {t(
                amount > 0 === debitNormal
                  ? "get.widget.debitSide"
                  : "get.widget.creditSide",
              )}
            </Span>
          )}
        </Span>
      ))}
    </Span>
  );
}

function flags(account: Account): JSX.Element {
  return <AccountFlags account={account} />;
}

export function CoaAccountListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const companyId = form.watch("companyId");
  const booksReadOnly = useBooksReadOnly(companyId);
  const accounts = new Map(
    (data?.accounts ?? []).map((account) => [account.id, account]),
  );
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, { data: { companyId }, popNavigationOnSuccess: 1 }),
    );
  };
  const setup = (): void => {
    void import("../../setup/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, { data: { companyId }, popNavigationOnSuccess: 1 }),
    );
  };
  return (
    <CollectionButtons
      allowed={Boolean(data) && !booksReadOnly}
      main={{ label: t("get.widget.createButton"), onClick: create }}
      more={
        data?.total === 0
          ? [{ label: t("get.widget.setupButton"), onClick: setup }]
          : []
      }
      groupLabel={(value) => {
        const option = AccountTypeOptions.find(({ value: id }) => id === value);
        return option ? t(option.label) : undefined;
      }}
      renderCell={(...[column, , row]) => {
        const account =
          typeof row.id === "string" ? accounts.get(row.id) : undefined;
        if (!account) {
          return undefined;
        }
        if (column === "subtype") {
          return (
            <AccountClassification
              account={account}
              parent={
                account.parentId ? accounts.get(account.parentId) : undefined
              }
            />
          );
        }
        return column === "balance" ? (
          <AccountBalance account={account} />
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function CoaAccountListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<Account>();
  const pickerLoaded = useRef(false);
  useEffect(() => {
    if (onPick && onSubmit && !pickerLoaded.current) {
      pickerLoaded.current = true;
      onSubmit();
    }
  }, [onPick, onSubmit]);
  const [search, setSearch] = useState("");
  const page = form?.watch("page") ?? 1;
  const pageSize = form?.watch("pageSize") ?? 100;
  const accounts = orderedAccounts(data?.accounts ?? [], search, locale);
  const open = (account: Account): void => {
    if (onPick) {
      setCachedAccount(account);
      onPick(account);
      return;
    }
    void import("../[accountId]/get/definition").then(({ default: endpoint }) =>
      push(endpoint.GET, { urlPathParams: { accountId: account.id } }),
    );
  };
  const goToPage = (next: number): void => {
    form.setValue("page", next, { shouldDirty: true });
    onSubmit?.();
  };
  return (
    <>
      {onPick && (
        <Input
          aria-label={t("get.widget.searchPage")}
          placeholder={t("get.widget.searchPage")}
          value={search}
          onChangeText={setSearch}
        />
      )}
      <CollectionResult
        title={t("get.title")}
        description={t("get.description")}
        empty={t(search ? "get.widget.noMatches" : "get.widget.empty")}
        emptyHint=""
        rows={accounts.map((account) => {
          const subtype = AccountSubtypeOptions.find(
            ({ value }) => value === account.subtype,
          );
          return {
            id: account.id,
            title: account.name,
            facts: [
              account.code,
              account.officialName,
              subtype ? t(subtype.label) : account.subtype,
            ],
            badges: flags(account),
            onClick: interactive ? () => open(account) : undefined,
          };
        })}
      />
      {onPick && data && data.total > pageSize && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            {t("get.widget.previousPage")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page * pageSize >= data.total}
            onClick={() => goToPage(page + 1)}
          >
            {t("get.widget.nextPage")}
          </Button>
        </Div>
      )}
    </>
  );
}
