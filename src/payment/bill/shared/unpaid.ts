import { BillStatus } from "../../enum";

/** A bill in one of these states still has to be paid. */
export const UNPAID_BILL = [
  BillStatus.RECEIVED,
  BillStatus.APPROVED,
  BillStatus.DISPUTED,
];
