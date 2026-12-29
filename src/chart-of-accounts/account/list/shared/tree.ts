import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { AccountType } from "../../../enum";
import type { CoaAccountListResponseOutput } from "../definition";

type AccountRow = CoaAccountListResponseOutput["accounts"][number];

const TYPE_ORDER = [
  AccountType.ASSET,
  AccountType.LIABILITY,
  AccountType.EQUITY,
  AccountType.REVENUE,
  AccountType.EXPENSE,
] as const;

function accountTree(
  rows: AccountRow[],
  search: string,
  collator: Intl.Collator,
  locale: CountryLanguage,
): AccountRow[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const included = new Set<string>();
  for (const row of rows) {
    if (
      search &&
      !`${row.code} ${row.name} ${row.officialName ?? ""}`
        .toLocaleLowerCase(locale)
        .includes(search)
    ) {
      continue;
    }
    for (
      let current: AccountRow | undefined = row;
      current && !included.has(current.id);
      current = current.parentId ? byId.get(current.parentId) : undefined
    ) {
      included.add(current.id);
    }
  }

  const filtered = rows.filter((row) => included.has(row.id));
  const sorted = filtered.toSorted(
    (a, b) => a.sortOrder - b.sortOrder || collator.compare(a.code, b.code),
  );
  const children = new Map<string | null, AccountRow[]>();
  for (const row of sorted) {
    const parent =
      row.parentId && included.has(row.parentId) ? row.parentId : null;
    const siblings = children.get(parent) ?? [];
    siblings.push(row);
    children.set(parent, siblings);
  }
  const visited = new Set<string>();
  const ordered: AccountRow[] = [];
  const append = (account: AccountRow): void => {
    if (visited.has(account.id)) {
      return;
    }
    visited.add(account.id);
    ordered.push(account);
    children.get(account.id)?.forEach(append);
  };
  children.get(null)?.forEach(append);
  // Show legacy cycles and orphaned entries once.
  sorted.forEach(append);
  return ordered;
}

export function orderedAccounts(
  accounts: AccountRow[],
  search: string,
  locale: CountryLanguage,
): AccountRow[] {
  const collator = new Intl.Collator(locale, { numeric: true });
  const term = search.trim().toLocaleLowerCase(locale);
  const groups = new Map<string, AccountRow[]>();
  for (const account of accounts) {
    const group = groups.get(account.type) ?? [];
    group.push(account);
    groups.set(account.type, group);
  }
  return [...new Set([...TYPE_ORDER, ...groups.keys()])].flatMap((type) =>
    accountTree(groups.get(type) ?? [], term, collator, locale),
  );
}
