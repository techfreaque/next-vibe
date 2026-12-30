import { expect, test } from "bun:test";

import { accountingRecordsPage } from "./records-page";

test("accounting records expose every row across the Sense table limit", () => {
  const first = accountingRecordsPage(1001, 1);
  expect([first.start, first.end, first.rowCount]).toEqual([0, 1000, 1000]);

  const last = accountingRecordsPage(1001, 2);
  expect([last.start, last.end, last.rowCount]).toEqual([1000, 1001, 1]);
  expect(accountingRecordsPage(1001, 3)).toEqual(last);
  expect(accountingRecordsPage(0, 2).rowCount).toBe(0);
});
