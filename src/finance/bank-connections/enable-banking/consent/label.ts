import type { AccountDescriptor } from "./client";

export interface LabelledConsentAccount {
  id: string;
  consentId: string;
  bank: string;
  ordinal: number;
  currency: string | null;
  descriptor: AccountDescriptor;
}

export interface ConsentAccountWords {
  /** Readable name of an ISO 20022 cash account type, if we translate it. */
  accountType: (code: string) => string | undefined;
  /** "Account 2": the last resort when the bank tells two accounts apart by nothing else. */
  accountNumber: (ordinal: number) => string;
}

const maxKindLength = 60;

function accountKind(
  descriptor: AccountDescriptor,
  words: ConsentAccountWords,
): string | undefined {
  const kind =
    descriptor.product ??
    descriptor.name ??
    (descriptor.cashAccountType
      ? words.accountType(descriptor.cashAccountType)
      : undefined);
  return kind && kind.length > maxKindLength
    ? `${kind.slice(0, maxKindLength - 1)}…`
    : kind;
}

/**
 * "C24 · Smartkonto · •• 1234". Accounts of one consent that still share a label are told apart
 * by currency when that differs, otherwise by their position in the bank's list.
 */
export function consentAccountLabels(
  accounts: readonly LabelledConsentAccount[],
  words: ConsentAccountWords,
): Map<string, string> {
  const base = new Map<string, string>();
  for (const account of accounts) {
    const kind = accountKind(account.descriptor, words);
    const tail = account.descriptor.ibanTail;
    base.set(
      account.id,
      [account.bank, kind, tail ? `•• ${tail}` : undefined]
        .filter(Boolean)
        .join(" · "),
    );
  }
  const groups = new Map<string, LabelledConsentAccount[]>();
  for (const account of accounts) {
    const key = `${account.consentId}\n${base.get(account.id)}`;
    groups.set(key, [...(groups.get(key) ?? []), account]);
  }
  const labels = new Map<string, string>();
  for (const group of groups.values()) {
    const currencies = new Set(group.map(({ currency }) => currency));
    const byCurrency =
      currencies.size === group.length && !currencies.has(null);
    for (const account of group) {
      const label = base.get(account.id) ?? account.bank;
      labels.set(
        account.id,
        group.length === 1
          ? label
          : `${label} · ${
              byCurrency && account.currency
                ? account.currency
                : words.accountNumber(account.ordinal)
            }`,
      );
    }
  }
  return labels;
}
