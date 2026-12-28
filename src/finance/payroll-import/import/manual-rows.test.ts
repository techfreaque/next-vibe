import { expect, test } from "bun:test";

import { parsePayrollImportPayload } from "../parser";
import { manualNet, manualRowsText } from "./manual-rows";

const row = {
  id: 1,
  employeeRef: "Tina",
  costCentreCode: "",
  gross: 3000.5,
  incomeTax: 400.1,
  employeeSocial: 300.2,
  employeeHealth: 150,
  employerSocial: 600,
};

test("net follows the deductions and the import accepts the typed rows", () => {
  expect(manualNet(row)).toBe(2150.2);
  const read = parsePayrollImportPayload({
    sourceFormat: "MANUAL_SUMMARY",
    manualLines: manualRowsText([
      row,
      { id: 2, employeeRef: "", costCentreCode: "" },
    ]),
  });
  expect(read.ok && read.data.totals.isBalanced).toBe(true);
  expect(read.ok && read.data.totals.employeeCount).toBe(1);
  expect(read.ok && read.data.totals.totalNetPayableCents).toBe(215020);
});

test("a net amount typed from the payslip is kept, so a difference shows", () => {
  const read = parsePayrollImportPayload({
    sourceFormat: "MANUAL_SUMMARY",
    manualLines: manualRowsText([{ ...row, netPayable: 2100 }]),
  });
  expect(read.ok && read.data.totals.isBalanced).toBe(false);
});

test("nothing typed is nothing to import", () => {
  expect(
    manualRowsText([{ id: 1, employeeRef: " ", costCentreCode: "" }]),
  ).toBe("");
});
