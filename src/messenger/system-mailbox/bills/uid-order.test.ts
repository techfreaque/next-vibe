import { expect, test } from "bun:test";

import { pickBillMailboxUids } from "./uid-order";

test("new mail is read before billed mail that only needs its flag again", () => {
  // Mails 1-25 already became bills but the server refused the processed
  // flag: a limit of 25 must still reach the new mails 26 and 27.
  const billed = new Set(Array.from({ length: 25 }, (_, index) => index + 1));
  const matches = [
    Array.from({ length: 20 }, (_, index) => index + 1),
    [21, 22, 23, 24, 25, 27, 26],
  ];
  const picked = pickBillMailboxUids(
    matches,
    { pending: new Set(), billed },
    25,
  );
  expect(picked.slice(0, 2)).toEqual([26, 27]);
  expect(picked).toHaveLength(25);
  expect(picked.slice(2)).toEqual(
    Array.from({ length: 23 }, (_, index) => index + 1),
  );
});

test("mail waiting for review is never read again; duplicates and bad uids drop", () => {
  expect(
    pickBillMailboxUids(
      [
        [3, 1, 2, 2, 0, -4],
        [5, 4],
      ],
      { pending: new Set([2]), billed: new Set([1]) },
      10,
    ),
  ).toEqual([3, 4, 5, 1]);
  expect(pickBillMailboxUids([[9, 8]], undefined, 1)).toEqual([8]);
});
