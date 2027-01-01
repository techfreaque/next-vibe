import { describe, expect, it } from "vitest";

import { PaymentProvider } from "@/payment/enum";
import { KEEP_PLAN_ON_PAGE } from "@/subscription/keep-plan";
import { ONE_TIME_INTERVAL } from "@/subscription/one-time-plan";
import { SubscriptionStatus } from "@/subscription/enum";

import { LIFECYCLE_JOURNEYS, LIFECYCLE_RUN_MINUTES } from "./journeys";
import {
  CANDIDATE_PAGE_SIZE,
  collectCandidateEmails,
  enrollmentPart,
  indexLeadsByContact,
  normalizeEmail,
  planState,
} from "./snapshots";

interface CandidateRow {
  id: string;
  email: string;
}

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

it("reads a large cohort in pages and keeps each address once", async () => {
  const rowsOf = (count: number, prefix: string): CandidateRow[] =>
    Array.from({ length: count }, (_, i) => ({
      id: String(i).padStart(6, "0"),
      email: `${prefix}-${i}@example.test`,
    }));
  const pageSizes: number[] = [];
  const readerOf =
    (rows: readonly CandidateRow[]) =>
    async (afterId: string | null, limit: number): Promise<CandidateRow[]> => {
      const page = rows
        .filter(({ id }) => afterId === null || id > afterId)
        .slice(0, limit);
      pageSizes.push(page.length);
      return page;
    };
  const users = rowsOf(CANDIDATE_PAGE_SIZE * 2 + 1, "user");
  // Exactly one full page: the end shows only on the empty page after it.
  const subscribers = [
    { id: "000000", email: "user-0@example.test" },
    ...rowsOf(CANDIDATE_PAGE_SIZE, "subscriber").slice(1),
  ];

  expect(
    await collectCandidateEmails([readerOf(users), readerOf(subscribers)]),
  ).toEqual([
    ...users.map(({ email }) => email),
    ...subscribers.slice(1).map(({ email }) => email),
  ]);
  expect(pageSizes).toEqual([
    CANDIDATE_PAGE_SIZE,
    CANDIDATE_PAGE_SIZE,
    1,
    CANDIDATE_PAGE_SIZE,
    0,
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

describe("planState", () => {
  const now = new Date("2026-12-30T12:00:00Z");
  const day = (n: number): Date => new Date(now.getTime() + n * 86_400_000);
  type PlanRow = Parameters<typeof planState>[0][number];
  const row = (patch: Partial<PlanRow> = {}): PlanRow => ({
    id: "s1",
    status: SubscriptionStatus.ACTIVE,
    createdAt: day(-20),
    provider: PaymentProvider.WHOP,
    interval: "month",
    currentPeriodEnd: day(10),
    cancelAtPeriodEnd: false,
    canceledAt: null,
    endedAt: null,
    providerSubscriptionId: "mem_1",
    cancellationTrigger: null,
    ...patch,
  });
  const cancelled = { cancelAtPeriodEnd: true, canceledAt: day(-1) };

  it("a renewing plan is live and does not end", () => {
    expect(planState([row()], now)).toEqual({
      activeSubSince: day(-20),
      paymentOverdue: false,
      planEnding: null,
      planEnded: null,
    });
  });

  it("a cancelled plan is live until it ends", () => {
    const state = planState([row(cancelled)], now);
    expect(state.activeSubSince).toEqual(day(-20));
    expect(state.planEnding).toEqual({
      subscriptionId: "s1",
      startedAt: day(-20),
      cancelledAt: day(-1),
      endsAt: day(10),
      canStay: KEEP_PLAN_ON_PAGE,
    });
  });

  it("nobody is asked to stay while a second plan renews", () => {
    const state = planState([row(cancelled), row({ id: "s2" })], now);
    expect(state.planEnding).toBeNull();
  });

  it("a plan paid once ends by itself in its last week", () => {
    const once = { interval: ONE_TIME_INTERVAL };
    expect(planState([row(once)], now).planEnding).toBeNull();
    expect(
      planState([row({ ...once, currentPeriodEnd: day(6) })], now).planEnding
    ).toMatchObject({ cancelledAt: null, canStay: true });
  });

  it("a crypto plan cannot be paid again before it has ended", () => {
    const crypto = {
      provider: PaymentProvider.NOWPAYMENTS,
      currentPeriodEnd: day(3),
    };
    expect(planState([row(crypto)], now).planEnding?.canStay).toBe(false);
  });

  it("the leave clock starts when the last plan ended", () => {
    const ended = (id: string, endedAt: Date): PlanRow =>
      row({ id, status: SubscriptionStatus.CANCELED, endedAt });
    const state = planState([ended("s1", day(-40)), ended("s2", day(-5))], now);
    expect(state.activeSubSince).toBeNull();
    expect(state.planEnded?.endsAt).toEqual(day(-5));
    // A new plan ends the leaving.
    expect(
      planState([ended("s1", day(-40)), row({ id: "s2" })], now).planEnded,
    ).toBeNull();
  });

  it("an overdue payment is reported", () => {
    expect(
      planState([row({ status: SubscriptionStatus.PAST_DUE })], now)
        .paymentOverdue,
    ).toBe(true);
  });
});

describe("people per run", () => {
  const emails = Array.from({ length: 400 }, (_, i) => `person${String(i)}@example.com`);
  const MINUTE = 60_000;
  const first = new Date("2027-01-01T09:08:30Z").getTime();

  it("looks at everyone exactly once an hour", () => {
    const runs = [0, 1, 2, 3].map((n) =>
      enrollmentPart(emails, new Date(first + n * LIFECYCLE_RUN_MINUTES * MINUTE)),
    );
    expect(runs.flat().toSorted()).toEqual(emails.toSorted());
    for (const run of runs) {
      expect(run.length).toBeGreaterThan(50);
    }
  });

  it("delays no mail, because none is due within that hour", () => {
    for (const { steps } of Object.values(LIFECYCLE_JOURNEYS)) {
      const fromStart = steps.find(({ from }) => from === "start");
      expect(fromStart?.afterHours ?? 1).toBeGreaterThanOrEqual(1);
    }
  });
});
