import { AccountSubtype } from "@/chart-of-accounts/enum";

export interface BankAccountCandidate {
  id: string;
  companyId: string;
  isActive: boolean;
  subtype: string;
}

export interface AutoSelectBankState {
  companyId?: string;
  accountId?: string;
  bankAccounts?: readonly BankAccountCandidate[];
  userPickedCompanyId?: string | null;
  autoSelectedCompanyId?: string | null;
}

/**
 * Resolves the default bank account ID to auto-select once per company.
 * - Requires candidates to belong to the exact requested companyId so stale
 *   placeholderData from a preceding company can never be selected on switch.
 * - Auto-selects only when there is a single unambiguous active postable BANK
 *   account for that company; multi-bank companies require explicit selection.
 * - Returns undefined whenever an account is already chosen, the user has
 *   explicitly picked one for this company, or auto-select already ran.
 */
export function resolveAutoBankAccountId(
  state: AutoSelectBankState,
): string | undefined {
  const {
    companyId,
    accountId,
    bankAccounts,
    userPickedCompanyId,
    autoSelectedCompanyId,
  } = state;
  if (!companyId || !bankAccounts || bankAccounts.length === 0) {
    return undefined;
  }
  if (accountId) {
    return undefined;
  }
  if (
    userPickedCompanyId === companyId ||
    autoSelectedCompanyId === companyId
  ) {
    return undefined;
  }
  const matching = bankAccounts.filter(
    (acct) =>
      acct.companyId === companyId &&
      acct.isActive &&
      acct.subtype === AccountSubtype.BANK,
  );
  if (matching.length !== 1) {
    return undefined;
  }
  return matching[0]?.id;
}
