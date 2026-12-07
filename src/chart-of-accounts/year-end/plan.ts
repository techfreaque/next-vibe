import { AccountType } from "../enum";
import { journalAmountUnits } from "../shared/journal-validation";
import type { ClosingAccount, ClosingLedger } from "./ledger";
import { isTechnicalAccount } from "./ledger";
import {
  type BlockerCode,
  decimalAmount,
  type StageCode,
  type YearEndSnapshot,
} from "./model";
import { buildDirectClosingPlan } from "./plan-direct";
import {
  classifyAccount,
  syntheticAccount,
  type YearEndProfile,
} from "./profile";

export interface ClosingPair {
  stage: StageCode;
  debit: ClosingAccount;
  credit: ClosingAccount;
  units: bigint;
}

function availableOrdinary(
  account: ClosingAccount | undefined,
  type: ClosingAccount["type"],
): account is ClosingAccount {
  return Boolean(account?.active && account.postable && account.type === type);
}

export function buildClosingPlan(
  ledger: ClosingLedger,
  accounts: ClosingAccount[],
  scope: Pick<
    YearEndSnapshot["summary"],
    "from" | "through" | "nextFrom" | "currency"
  >,
  profile: YearEndProfile | undefined,
  blockers: Set<BlockerCode>,
): {
  snapshot: YearEndSnapshot;
  pairs: ClosingPair[];
  missingAccounts: string[];
} {
  if (profile?.style === "direct") {
    return buildDirectClosingPlan(ledger, accounts, scope, profile, blockers);
  }
  const { audit, rows } = ledger;
  if (audit?.valuationGap) {
    blockers.add("valuations");
  }
  if (audit?.invalid) {
    blockers.add("integrity");
  }
  if (audit?.taxMismatch) {
    blockers.add("taxPosting");
  }

  const available = !blockers.has("valuations") && !blockers.has("integrity");
  const totals = new Map<
    string,
    { opening: bigint; debit: bigint; credit: bigint; foreign: boolean }
  >();
  for (const row of rows) {
    const total = totals.get(row.accountId) ?? {
      opening: BigInt(0),
      debit: BigInt(0),
      credit: BigInt(0),
      foreign: false,
    };
    total.opening += BigInt(row.opening);
    total.debit += BigInt(row.debit);
    total.credit += BigInt(row.credit);
    total.foreign ||=
      row.currency !== scope.currency && BigInt(row.original) !== BigInt(0);
    totals.set(row.accountId, total);
  }

  const byCode = new Map(accounts.map((account) => [account.code, account]));
  const openingAccount = profile && byCode.get(profile.technical.opening);
  const closingAccount = profile && byCode.get(profile.technical.closing);
  const nominalAccount = profile && byCode.get(profile.technical.profitLoss);
  const resultAccount = profile && byCode.get(profile.resultPending);
  const taxExpense = profile && byCode.get(profile.currentTaxExpense);
  const taxPayable = profile && byCode.get(profile.currentTaxPayable);
  if (
    profile &&
    (!openingAccount ||
      !isTechnicalAccount(
        openingAccount,
        profile.technical.opening,
        profile.templateCountry,
      ) ||
      !closingAccount ||
      !isTechnicalAccount(
        closingAccount,
        profile.technical.closing,
        profile.templateCountry,
      ) ||
      !nominalAccount ||
      !isTechnicalAccount(
        nominalAccount,
        profile.technical.profitLoss,
        profile.templateCountry,
      ) ||
      !availableOrdinary(resultAccount, AccountType.EQUITY) ||
      !availableOrdinary(taxExpense, AccountType.EXPENSE) ||
      !availableOrdinary(taxPayable, AccountType.LIABILITY))
  ) {
    blockers.add("mapping");
  }

  const pairs: ClosingPair[] = [];
  const preClose = new Map<string, bigint>();
  const expectedOpening = new Map<string, bigint>();
  const pair = (
    stage: StageCode,
    first: ClosingAccount,
    second: ClosingAccount,
    debit: bigint,
  ): void => {
    if (debit !== BigInt(0)) {
      pairs.push(
        debit > 0
          ? { stage, debit: first, credit: second, units: debit }
          : { stage, debit: second, credit: first, units: -debit },
      );
    }
  };
  const display: YearEndSnapshot["accounts"] = [];
  let debit = BigInt(0);
  let credit = BigInt(0);
  let opening = BigInt(0);
  let result = BigInt(0);
  let beforeTax = BigInt(0);
  let currentTax = BigInt(0);

  for (const account of accounts) {
    const total = totals.get(account.id);
    if (!total) {
      continue;
    }
    const movement = total.debit - total.credit;
    const balance = total.opening + movement;
    const synthetic = syntheticAccount(account.code);
    const kind =
      profile && classifyAccount(profile, account.code, account.type);

    if (kind === "technical") {
      // The immediately preceding workflow's matched opening journal has zero
      // technical balance and is excluded from turnover. Any other use is unsafe.
      if (
        total.opening !== BigInt(0) ||
        total.debit !== BigInt(0) ||
        total.credit !== BigInt(0)
      ) {
        blockers.add("existingClose");
      }
      continue;
    }

    preClose.set(account.id, balance);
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
    if (!profile) {
      if (
        account.type === AccountType.EXPENSE ||
        account.type === AccountType.REVENUE
      ) {
        result -= movement;
      }
      continue;
    }

    // Reject unmapped active turnover even if the closing net is zero.
    if (
      !kind ||
      (account.templateCountry === profile.templateCountry &&
        (account.type !== account.templateType ||
          synthetic !== syntheticAccount(account.templateCode ?? ""))) ||
      (balance !== BigInt(0) && (!account.active || !account.postable))
    ) {
      if (
        total.opening !== BigInt(0) ||
        total.debit !== BigInt(0) ||
        total.credit !== BigInt(0)
      ) {
        blockers.add("mapping");
      }
      continue;
    }

    if (kind === "nominal") {
      if (total.opening !== BigInt(0)) {
        blockers.add("priorNominal");
      }
      result -= movement;
      if (!profile.incomeTaxExpenses.some((code) => code === synthetic)) {
        beforeTax -= movement;
      }
      if (synthetic === profile.currentTaxExpense) {
        currentTax += movement;
      }
      if (nominalAccount) {
        pair("nominal", nominalAccount, account, movement);
      }
    } else {
      expectedOpening.set(account.id, balance);
      if (synthetic === profile.resultPending && balance !== BigInt(0)) {
        blockers.add("priorResult");
      }
      if (total.foreign) {
        blockers.add("foreignOpening");
      }
      if (closingAccount && openingAccount) {
        pair("balance", closingAccount, account, balance);
        pair("opening", account, openingAccount, balance);
      }
    }
  }

  if (closingAccount && openingAccount && nominalAccount && resultAccount) {
    pair("result", nominalAccount, closingAccount, result);
    pair("opening", openingAccount, resultAccount, result);
    expectedOpening.set(
      resultAccount.id,
      (expectedOpening.get(resultAccount.id) ?? BigInt(0)) - result,
    );

    if (
      available &&
      !blockers.has("mapping") &&
      !blockers.has("existingClose") &&
      !blockers.has("priorNominal")
    ) {
      const proposedOpening = new Map<string, bigint>();
      for (const pairing of pairs) {
        const balances =
          pairing.stage === "opening" ? proposedOpening : preClose;
        balances.set(
          pairing.debit.id,
          (balances.get(pairing.debit.id) ?? BigInt(0)) + pairing.units,
        );
        balances.set(
          pairing.credit.id,
          (balances.get(pairing.credit.id) ?? BigInt(0)) - pairing.units,
        );
      }
      const accountIds = new Set([
        ...proposedOpening.keys(),
        ...expectedOpening.keys(),
      ]);
      if (
        [...preClose.values()].some((balance) => balance !== BigInt(0)) ||
        [...accountIds].some(
          (id) =>
            (expectedOpening.get(id) ?? BigInt(0)) !==
            (proposedOpening.get(id) ?? BigInt(0)),
        )
      ) {
        blockers.add("unbalanced");
      }
    }
  }

  if (currentTax < 0) {
    blockers.add("taxPosting");
  }
  if (debit !== credit || opening !== BigInt(0)) {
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
  const metrics = available && profile && !blockers.has("mapping");
  return {
    snapshot: {
      summary: {
        ...scope,
        profile: profile?.id ?? null,
        debit: available ? decimalAmount(debit) : null,
        credit: available ? decimalAmount(credit) : null,
        difference: available ? decimalAmount(opening + debit - credit) : null,
        beforeTax: metrics ? decimalAmount(beforeTax) : null,
        currentTax: metrics ? decimalAmount(currentTax) : null,
        result:
          available && (!profile || metrics) ? decimalAmount(result) : null,
        retainedProfit: profile?.retainedProfit ?? null,
        retainedLoss: profile?.retainedLoss ?? null,
      },
      accounts: display,
      plan:
        available && profile && !blockers.has("mapping")
          ? pairs.map((pairing) => ({
              stage: pairing.stage,
              debitCode: pairing.debit.code,
              creditCode: pairing.credit.code,
              amount: decimalAmount(pairing.units),
            }))
          : [],
    },
    pairs,
    missingAccounts: [],
  };
}
