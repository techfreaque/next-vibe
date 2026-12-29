/** An admin counts the platform, everybody else only their own subscriptions. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { subscriptions } from "../db";
import { SubscriptionFocus } from "../admin/list/enum";
import { BillingInterval, SubscriptionStatus } from "../enum";

const pg = new PGlite();
const testDb = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db: testDb }));

const PERSON = crypto.randomUUID();
const OTHER = crypto.randomUUID();

function viewer(id: string, admin: boolean): JwtPrivatePayloadType {
  return {
    id,
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [admin ? UserPermissionRole.ADMIN : UserPermissionRole.CUSTOMER],
  };
}

function value(result: SenseResult | undefined): number | string | null {
  return result?.kind === "scalar" ? result.current.value : null;
}

beforeAll(async () => {
  await pg.exec(looseTable(subscriptions));
  const { MONTHLY, YEARLY } = BillingInterval;
  for (const [userId, status, canceling, interval] of [
    [PERSON, SubscriptionStatus.ACTIVE, true, YEARLY],
    [OTHER, SubscriptionStatus.ACTIVE, false, MONTHLY],
    [OTHER, SubscriptionStatus.PAST_DUE, false, MONTHLY],
    [OTHER, SubscriptionStatus.TRIALING, false, MONTHLY],
    // Ended: the flag is still set, but nothing is left to cancel.
    [OTHER, SubscriptionStatus.CANCELED, true, YEARLY],
  ] as const) {
    await pg.query(
      "INSERT INTO subscriptions (id, user_id, status, cancel_at_period_end, billing_interval) VALUES ($1, $2, $3, $4, $5)",
      [crypto.randomUUID(), userId, status, canceling, interval],
    );
  }
});
afterAll(async () => {
  await pg.close();
});

describe("subscription figures", () => {
  it("counts the platform for an admin and links the filtered list", async () => {
    const { SubscriptionFiguresRepository } = await import("./repository");
    const answer = await SubscriptionFiguresRepository.read(
      viewer(PERSON, true),
      {},
      createEndpointLogger(false, "en-US"),
      "en-US",
    );
    expect(answer.success).toBe(true);
    if (!answer.success) {
      return;
    }
    const { active, canceling, trial, total, byStatus, byInterval } =
      answer.data;
    expect([active, canceling, trial, total].map(value)).toEqual([2, 1, 1, 5]);
    expect(canceling?.link?.data).toEqual({
      searchFilters: { focus: SubscriptionFocus.ENDING },
    });
    expect(active?.link?.tool).toBe("subscription-admin-list");
    expect(byStatus?.rows[0]?.cells["count"]).toBe(2);
    expect(byStatus?.rows).toHaveLength(4);
    // The ended yearly plan does not run any more.
    expect(byInterval?.rows.map(({ cells }) => cells["count"])).toEqual([3, 1]);
  });

  it("counts only the own subscriptions of a customer", async () => {
    const { SubscriptionFiguresRepository } = await import("./repository");
    const answer = await SubscriptionFiguresRepository.read(
      viewer(PERSON, false),
      { figures: ["active", "total"] },
      createEndpointLogger(false, "en-US"),
      "en-US",
    );
    expect(answer.success).toBe(true);
    if (!answer.success) {
      return;
    }
    expect(value(answer.data.active)).toBe(1);
    expect(value(answer.data.total)).toBe(1);
    expect(answer.data.active?.link).toBeUndefined();
    expect(answer.data.trial).toBeUndefined();
  });
});
