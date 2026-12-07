import { AccountType } from "../enum";
import { journalAmountUnits } from "../shared/journal-validation";
import type { ClosingAccount, ClosingLedger } from "./ledger";
import {
  type BlockerCode,
  decimalAmount,
  type StageCode,
  type YearEndSnapshot,
} from "./model";
import type { ClosingPair } from "./plan";
import type { DirectYearEndProfile } from "./profile";

const ZERO = BigInt(0);

function isProfileAccount(
  account: ClosingAccount | undefined,
  code: string,
  profile: DirectYearEndProfile,
): account is ClosingAccount {
  return Boolean(
    account?.active &&
    account.postable &&
    account.type === AccountType.EQUITY &&
    account.templateCountry === profile.templateCountry &&
    account.templateCode === code &&
    account.templateType === AccountType.EQUITY,
  );
}

/**
 * Pair debit and credit balances into balanced legs of one compound journal.
 * `debits` and `credits` hold positive amounts; their totals must match.
 */
function pairCompound(
  stage: StageCode,
  debits: Array<{ account: ClosingAccount; units: bigint }>,
  credits: Array<{ account: ClosingAccount; units: bigint }>,
): ClosingPair[] {
  const pairs: ClosingPair[] = [];
  const left = debits.map((leg) => ({ ...leg }));
  const right = credits.map((leg) => ({ ...leg }));
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    const debit = left[i];
    const credit = right[j];
    if (!debit || !credit) {
      break;
    }
    const units = debit.units < credit.units ? debit.units : credit.units;
    if (units > ZERO) {
      pairs.push({
        stage,
        debit: debit.account,
        credit: credit.account,
        units,
      });
    }
    debit.units -= units;
    credit.units -= units;
    if (debit.units === ZERO) {
      i += 1;
    }
    if (credit.units === ZERO) {
      j += 1;
    }
  }
  return pairs;
}

/** Split signed balances (debit positive) into the two sides of a journal. */
function sides(
  balances: Array<{ account: ClosingAccount; units: bigint }>,
  invert: boolean,
): {
  debits: Array<{ account: ClosingAccount; units: bigint }>;
  credits: Array<{ account: ClosingAccount; units: bigint }>;
} {
  const debits: Array<{ account: ClosingAccount; units: bigint }> = [];
  const credits: Array<{ account: ClosingAccount; units: bigint }> = [];
  for (const { account, units } of balances) {
    const signed = invert ? -units : units;
    if (signed > ZERO) {
      debits.push({ account, units: signed });
    } else if (signed < ZERO) {
      credits.push({ account, units: -signed });
    }
  }
  return { debits, credits };
}

/**
 * Plan for charts without technical closing accounts (DE, AT, generic).
 *
 * nominal  (last day): every income and expense account against the result
 *          account, so income and expense end the year at zero.
 * balance  (last day): one compound journal that zeroes every balance account,
 *          the result account included. Reports exclude it, like the Slovak
 *          702 closing; it keeps the next year's opening from counting twice.
 * opening  (first day of the next year): one compound journal that restores
 *          every balance account, with the result moved to the carry-forward
 *          account.
 */
export function buildDirectClosingPlan(
  ledger: ClosingLedger,
  accounts: ClosingAccount[],
  scope: Pick<
    YearEndSnapshot["summary"],
    "from" | "through" | "nextFrom" | "currency"
  >,
  profile: DirectYearEndProfile,
  blockers: Set<BlockerCode>,
): {
  snapshot: YearEndSnapshot;
  pairs: ClosingPair[];
  missingAccounts: string[];
} {
  const { audit, rows } = ledger;
  if (audit?.valuationGap) {
    blockers.add("valuations");
  }
  if (audit?.invalid) {
    blockers.add("integrity");
  }
  const available = !blockers.has("valuations") && !blockers.has("integrity");

  const totals = new Map<
    string,
    { opening: bigint; debit: bigint; credit: bigint; foreign: boolean }
  >();
  for (const row of rows) {
    const total = totals.get(row.accountId) ?? {
      opening: ZERO,
      debit: ZERO,
      credit: ZERO,
      foreign: false,
    };
    total.opening += BigInt(row.opening);
    total.debit += BigInt(row.debit);
    total.credit += BigInt(row.credit);
    total.foreign ||=
      row.currency !== scope.currency && BigInt(row.original) !== ZERO;
    totals.set(row.accountId, total);
  }

  const byCode = new Map(accounts.map((account) => [account.code, account]));
  const candidateResult = byCode.get(profile.resultAccount);
  const candidateCarry = byCode.get(profile.carryForwardAccount);
  const resultAccount = isProfileAccount(
    candidateResult,
    profile.resultAccount,
    profile,
  )
    ? candidateResult
    : undefined;
  const carryAccount = isProfileAccount(
    candidateCarry,
    profile.carryForwardAccount,
    profile,
  )
    ? candidateCarry
    : undefined;
  const missingAccounts = [
    ...new Set([
      ...(resultAccount ? [] : [profile.resultAccount]),
      ...(carryAccount ? [] : [profile.carryForwardAccount]),
    ]),
  ];
  if (missingAccounts.length > 0) {
    blockers.add("mapping");
  }

  const display: YearEndSnapshot["accounts"] = [];
  const nominalPairs: ClosingPair[] = [];
  const postNominal: Array<{ account: ClosingAccount; units: bigint }> = [];
  let debit = ZERO;
  let credit = ZERO;
  let opening = ZERO;
  let result = ZERO;
  let currentTax = ZERO;

  for (const account of accounts) {
    const total = totals.get(account.id);
    if (!total) {
      continue;
    }
    const movement = total.debit - total.credit;
    const balance = total.opening + movement;
    const active =
      total.opening !== ZERO || total.debit !== ZERO || total.credit !== ZERO;
    opening += total.opening;
    debit += total.debit;
    credit += total.credit;
    if (available) {
      display.push({
        code: account.code,
        name: account.name,
        opening: decimalAmount(total.opening),
        debit: decimalAmount(total.debit),
        credit: decimalAmount(total.credit),
        closing: decimalAmount(balance),
      });
    }

    // Reject unmapped active turnover even if the closing net is zero.
    if (
      active &&
      ((account.templateCountry === profile.templateCountry &&
        account.templateType !== null &&
        account.type !== account.templateType) ||
        (balance !== ZERO && (!account.active || !account.postable)))
    ) {
      blockers.add("mapping");
      continue;
    }

    if (
      account.type === AccountType.REVENUE ||
      account.type === AccountType.EXPENSE
    ) {
      if (total.opening !== ZERO) {
        blockers.add("priorNominal");
      }
      result -= movement;
      if (profile.incomeTaxExpenses.includes(account.code)) {
        currentTax += movement;
      }
      if (resultAccount && movement !== ZERO) {
        nominalPairs.push(
          movement > ZERO
            ? {
                stage: "nominal",
                debit: resultAccount,
                credit: account,
                units: movement,
              }
            : {
                stage: "nominal",
                debit: account,
                credit: resultAccount,
                units: -movement,
              },
        );
      }
      continue;
    }

    if (
      account.code === profile.resultAccount &&
      profile.resultAccount !== profile.carryForwardAccount &&
      balance !== ZERO
    ) {
      // The prior year's result has not been carried forward yet.
      blockers.add("priorResult");
    }
    if (total.foreign && balance !== ZERO) {
      blockers.add("foreignOpening");
    }
    postNominal.push({ account, units: balance });
  }

  const pairs: ClosingPair[] = [];
  if (resultAccount && carryAccount) {
    // Fold the closed result into the result account's year-end balance.
    const resultRow = postNominal.find(
      ({ account }) => account.id === resultAccount.id,
    );
    if (resultRow) {
      resultRow.units -= result;
    } else if (result !== ZERO) {
      postNominal.push({ account: resultAccount, units: -result });
    }
    const postNominalTotal = postNominal.reduce(
      (sum, { units }) => sum + units,
      ZERO,
    );

    // Opening balances: everything carried, the result on carry-forward.
    const expected = new Map<
      string,
      { account: ClosingAccount; units: bigint }
    >();
    for (const { account, units } of postNominal) {
      const target = account.id === resultAccount.id ? carryAccount : account;
      const row = expected.get(target.id) ?? { account: target, units: ZERO };
      row.units += units;
      expected.set(target.id, row);
    }

    if (postNominalTotal !== ZERO) {
      blockers.add("unbalanced");
    } else {
      const closing = sides(postNominal, true);
      const reopening = sides([...expected.values()], false);
      pairs.push(
        ...nominalPairs,
        ...pairCompound("balance", closing.debits, closing.credits),
        ...pairCompound("opening", reopening.debits, reopening.credits),
      );

      // Prove the proposal: income, expense and balance accounts end the year
      // at zero and the opening equals the expected carry-forward.
      const afterClose = new Map<string, bigint>();
      const proposedOpening = new Map<string, bigint>();
      for (const account of accounts) {
        const total = totals.get(account.id);
        if (total) {
          afterClose.set(
            account.id,
            total.opening + total.debit - total.credit,
          );
        }
      }
      for (const pairing of pairs) {
        const balances =
          pairing.stage === "opening" ? proposedOpening : afterClose;
        balances.set(
          pairing.debit.id,
          (balances.get(pairing.debit.id) ?? ZERO) + pairing.units,
        );
        balances.set(
          pairing.credit.id,
          (balances.get(pairing.credit.id) ?? ZERO) - pairing.units,
        );
      }
      const ids = new Set([...proposedOpening.keys(), ...expected.keys()]);
      if (
        !blockers.has("mapping") &&
        ([...afterClose.values()].some((units) => units !== ZERO) ||
          [...ids].some(
            (id) =>
              (expected.get(id)?.units ?? ZERO) !==
              (proposedOpening.get(id) ?? ZERO),
          ))
      ) {
        blockers.add("unbalanced");
      }
    }
  }

  if (currentTax < ZERO) {
    blockers.add("taxPosting");
  }
  if (debit !== credit || opening !== ZERO) {
    blockers.add("unbalanced");
  }
  if (audit?.count === "0") {
    blockers.add("empty");
  }
  if (
    pairs.some(
      ({ units }) => journalAmountUnits(Number(units) / 10_000) !== units,
    )
  ) {
    blockers.add("precision");
  }
  const metrics = available && !blockers.has("mapping");
  return {
    snapshot: {
      summary: {
        ...scope,
        profile: profile.id,
        debit: available ? decimalAmount(debit) : null,
        credit: available ? decimalAmount(credit) : null,
        difference: available ? decimalAmount(opening + debit - credit) : null,
        beforeTax: metrics ? decimalAmount(result + currentTax) : null,
        currentTax: metrics ? decimalAmount(currentTax) : null,
        result: metrics ? decimalAmount(result) : null,
        retainedProfit: profile.carryForwardAccount,
        retainedLoss: profile.carryForwardAccount,
      },
      accounts: display,
      plan: metrics
        ? pairs.map((pairing) => ({
            stage: pairing.stage,
            debitCode: pairing.debit.code,
            creditCode: pairing.credit.code,
            amount: decimalAmount(pairing.units),
          }))
        : [],
    },
    pairs,
    missingAccounts,
  };
}
