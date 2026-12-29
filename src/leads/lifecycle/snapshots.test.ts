import { describe, expect, it } from "vitest";

import {
  collectCandidateEmails,
  indexLeadsByContact,
  normalizeEmail,
} from "./snapshots";

interface Row {
  id: number;
  email: string | null;
  convertedUserId: string | null;
}

function naive(rows: readonly Row[], email: string, userId: string | null): Row[] {
  return rows.filter(
    (l) =>
      (l.email !== null && normalizeEmail(l.email) === email) ||
      (userId !== null && l.convertedUserId === userId),
  );
}

it("yields while collecting a large cohort and preserves source order", async () => {
  const users = Array.from({ length: 1_000 }, (_, i) => ({
    email: `user-${i}@example.test`,
  }));
  const subscriber = { email: "subscriber@example.test" };
  let finished = false;
  const collecting = collectCandidateEmails([
    users,
    [{ email: "user-0@example.test" }, subscriber],
  ]).then((emails) => {
    finished = true;
    return emails;
  });
  await Promise.resolve();
  expect(finished).toBe(false);
  expect(await collecting).toEqual([
    ...users.map(({ email }) => email),
    subscriber.email,
  ]);
});

describe("indexLeadsByContact", () => {
  it("returns the same rows in the same order as filtering every lead", () => {
    const emails = ["a@x.test", " A@x.test ", "b@x.test", "C@X.TEST", null];
    const users = ["u1", "u2", null];
    const rows: Row[] = [];
    let seed = 7;
    const next = (n: number): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % n;
    };
    for (let id = 0; id < 300; id++) {
      rows.push({
        id,
        email: emails[next(emails.length)] ?? null,
        convertedUserId: users[next(users.length)] ?? null,
      });
    }
    const lookup = indexLeadsByContact(rows);
    for (const email of ["a@x.test", "b@x.test", "c@x.test", "d@x.test"]) {
      for (const userId of [...users, "u9"]) {
        expect(lookup(email, userId).map((r) => r.id)).toEqual(
          naive(rows, email, userId).map((r) => r.id),
        );
      }
    }
  });

  it("lists a lead matching both email and user once", () => {
    const rows: Row[] = [
      { id: 1, email: "a@x.test", convertedUserId: "u1" },
      { id: 2, email: null, convertedUserId: "u1" },
    ];
    expect(indexLeadsByContact(rows)("a@x.test", "u1").map((r) => r.id)).toEqual([1, 2]);
  });
});
