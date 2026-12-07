import { BANK_STATEMENT_CSV_LIMIT, BANK_STATEMENT_ROW_LIMIT } from "./csv";
import { nextStatementDay, statementBalanceCheck } from "./statement-balances";
import {
  statementAmount,
  type StatementBalances,
  statementCurrency,
  statementDate,
  type StatementRows,
  type StatementSourceRow,
} from "./statement-format";

function balanceField(
  line: string,
): { date: string; currency: string; amount: string } | undefined {
  const [, sign, inputDate, code, inputAmount] =
    /^:6[02][FM]:([CD])(\d{6})([A-Z]{3})(\d{1,10},\d{0,4})$/u.exec(line) ?? [];
  const date = inputDate && dated(inputDate);
  const currency = statementCurrency(code);
  const amount =
    inputAmount &&
    statementAmount(
      `${sign === "D" ? "-" : ""}${inputAmount.replace(/,$/u, "")}`,
      ",",
      true,
    );
  return date && currency && amount ? { date, currency, amount } : undefined;
}

function dated(value: string): string | undefined {
  const year = Number(value.slice(0, 2));
  return statementDate(
    `${year < 70 ? 2000 + year : 1900 + year}-${value.slice(2, 4)}-${value.slice(4, 6)}`,
  );
}

function bookedFromValueDate(
  valueDate: string,
  monthDay: string | undefined,
): string | undefined {
  if (!monthDay) {
    return valueDate;
  }
  const year = Number(valueDate.slice(0, 4));
  const adjust =
    valueDate.slice(5, 7) === "12" && monthDay.startsWith("01")
      ? 1
      : valueDate.slice(5, 7) === "01" && monthDay.startsWith("12")
        ? -1
        : 0;
  return statementDate(
    `${year + adjust}-${monthDay.slice(0, 2)}-${monthDay.slice(2, 4)}`,
  );
}

export function parseMt940(raw: string): StatementRows {
  if (new TextEncoder().encode(raw).length > BANK_STATEMENT_CSV_LIMIT) {
    return { success: false, error: "size" };
  }
  const rows: StatementSourceRow[] = [];
  const periods: StatementBalances[] = [];
  let opening: ReturnType<typeof balanceField>;
  let interim: ReturnType<typeof balanceField>;
  let first = 0;
  let incomplete = false;
  let bankAccount: string | undefined;
  let currency: string | undefined;
  let open: StatementSourceRow | undefined;
  for (const [index, line] of raw
    .replace(/^\uFEFF/u, "")
    .split(/\r?\n/u)
    .entries()) {
    if (line.startsWith(":25:")) {
      const current = line.slice(4).trim();
      if (bankAccount && current !== bankAccount) {
        return { success: false, error: "header" };
      }
      bankAccount = current;
    } else if (line.startsWith(":60F:")) {
      incomplete ||= Boolean(opening);
      opening = balanceField(line);
      if (!opening) {
        return { success: false, error: "balanceDetails" };
      }
      first = rows.length;
      interim = undefined;
      currency = opening.currency;
      open = undefined;
    } else if (line.startsWith(":60M:")) {
      const page = balanceField(line);
      if (
        !page ||
        (interim &&
          (page.date !== interim.date ||
            page.currency !== interim.currency ||
            page.amount !== interim.amount))
      ) {
        return { success: false, error: "balanceDetails" };
      }
      if (!interim) {
        incomplete = true;
      }
      interim = undefined;
      currency = page.currency;
      open = undefined;
    } else if (line.startsWith(":62M:")) {
      interim = balanceField(line);
      if (!interim || currency !== interim.currency) {
        return { success: false, error: "balanceDetails" };
      }
      open = undefined;
    } else if (line.startsWith(":62F:")) {
      const closing = balanceField(line);
      if (!closing || closing.currency !== currency) {
        return { success: false, error: "balanceDetails" };
      }
      if (opening && !interim) {
        const period = {
          startDate: nextStatementDay(opening.date),
          endDate: closing.date,
          openingBalance: opening.amount,
          closingBalance: closing.amount,
          currency: opening.currency,
        };
        const error = statementBalanceCheck(period, rows.slice(first));
        if (error) {
          return { success: false, error };
        }
        periods.push(period);
      } else {
        incomplete = true;
      }
      opening = undefined;
      interim = undefined;
      currency = undefined;
      open = undefined;
    } else if (line.startsWith(":61:")) {
      const match =
        /^:61:(\d{6})(\d{4})?(RC|RD|C|D)[A-Z]?(\d{1,10},\d{0,4})[A-Z][A-Z0-9]{3}([^\r\n]*)$/u.exec(
          line,
        );
      const [, valueInput, bookingInput, sign, rawAmount, references = ""] =
        match ?? [];
      const valueDate = valueInput && dated(valueInput);
      const bookedDate =
        valueDate && bookedFromValueDate(valueDate, bookingInput);
      const amount =
        rawAmount &&
        statementAmount(
          `${sign === "D" || sign === "RC" ? "-" : ""}${rawAmount.replace(/,$/u, "")}`,
          ",",
        );
      const bankReference = references.split("//")[1]?.trim();
      if (!bookedDate || !valueDate || !amount || !currency) {
        return { success: false, error: "row", row: index + 1 };
      }
      open = {
        transactionId:
          bankReference && !/^(NONREF|NOTPROVIDED)$/iu.test(bankReference)
            ? bankReference
            : undefined,
        bookedDate,
        valueDate,
        amount,
        currency,
      };
      rows.push(open);
      if (rows.length > BANK_STATEMENT_ROW_LIMIT) {
        return { success: false, error: "size" };
      }
    } else if (line.startsWith(":86:") && open) {
      open.description = line.slice(4).trim();
    } else if (line && !line.startsWith(":") && open?.description) {
      open.description += ` ${line.trim()}`;
    }
  }
  const statements =
    !opening && !incomplete && periods.length ? periods : undefined;
  return rows.length || statements
    ? { success: true, rows, statements }
    : { success: false, error: "empty" };
}
