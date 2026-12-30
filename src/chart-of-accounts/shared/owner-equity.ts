import { AccountSubtype, AccountType } from "../enum";

export interface OwnerEquityAccountCandidate {
  id: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
}

const DRAWING_NAME_PATTERN =
  /privatentnahme|drawing|withdraw|entnahme|prelev|prelievi|retiros|wypłat|výber|prive/iu;

const CONTRIBUTION_NAME_PATTERN =
  /privateinlage|einlage|deposit|contribution|einzahl|vklad|wpłat|apport|apporto|aportaci/iu;

const GENERIC_PRIVATE_PATTERN = /privat|owner|inhaber|proprietor|podnikateľ/iu;

/** Funds a law or the articles prescribe: never private money of the owner. */
const RESERVE_FUND_PATTERN = /rezervn|reserve|rücklage|rezerwow/iu;

const FOUNDING_CAPITAL_NAME =
  /^(?:share capital|stammkapital|základné imanie|kapitał zakładowy)$/iu;

const CAPITAL_RESERVE_NAME =
  /^(?:(?:sonstige )?kapitalrücklagen|ostatné kapitálové fondy|pozostałe kapitały)$/iu;

/** The broad share-capital subtype can include both subscribed capital and reserves. */
export function ownerFundingKind(account: {
  name: string;
  officialName?: string | null;
  subtype: string;
}): "foundingMoney" | "additionalMoney" | "ownerFunds" {
  const name = (account.officialName ?? account.name).trim();
  if (
    account.subtype === AccountSubtype.SHARE_CAPITAL &&
    FOUNDING_CAPITAL_NAME.test(name)
  ) {
    return "foundingMoney";
  }
  if (CAPITAL_RESERVE_NAME.test(name) || CONTRIBUTION_NAME_PATTERN.test(name)) {
    return "additionalMoney";
  }
  return "ownerFunds";
}

function plainEquityAccounts<T extends OwnerEquityAccountCandidate>(
  accounts: readonly T[],
): T[] {
  return accounts.filter(
    (row) =>
      row.type === AccountType.EQUITY &&
      row.subtype !== AccountSubtype.SHARE_CAPITAL &&
      row.subtype !== AccountSubtype.RETAINED_EARNINGS &&
      !RESERVE_FUND_PATTERN.test(row.name),
  );
}

/**
 * Pick the equity account used for owner drawings / private withdrawals
 * (e.g. SKR04 1800 Privatentnahmen, or equivalent in any country profile).
 */
export function pickOwnerDrawingAccount<T extends OwnerEquityAccountCandidate>(
  accounts: readonly T[],
): T | undefined {
  const equity = plainEquityAccounts(accounts);
  const byDrawingName = equity.filter(({ name }) =>
    DRAWING_NAME_PATTERN.test(name),
  );
  if (byDrawingName.length === 1) {
    return byDrawingName[0];
  }
  const byStandardCode = equity.find(({ code }) => code === "1800");
  if (byStandardCode) {
    return byStandardCode;
  }
  const byGenericPrivate = equity.filter(({ name }) =>
    GENERIC_PRIVATE_PATTERN.test(name),
  );
  if (byGenericPrivate.length === 1) {
    return byGenericPrivate[0];
  }
  return equity.length === 1 ? equity[0] : undefined;
}

/**
 * Pick the equity account used for owner contributions / private deposits
 * (e.g. SKR04 1890 Privateinlagen). Falls back to the single owner equity /
 * drawings account when a chart of accounts combines drawings and deposits.
 */
export function pickOwnerContributionAccount<
  T extends OwnerEquityAccountCandidate,
>(accounts: readonly T[]): T | undefined {
  const equity = plainEquityAccounts(accounts);
  const byContributionName = equity.filter(({ name }) =>
    CONTRIBUTION_NAME_PATTERN.test(name),
  );
  if (byContributionName.length === 1) {
    return byContributionName[0];
  }
  const byStandardCode = equity.find(({ code }) => code === "1890");
  if (byStandardCode) {
    return byStandardCode;
  }
  return pickOwnerDrawingAccount(accounts);
}
