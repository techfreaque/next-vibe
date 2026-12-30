import { expect, test } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import {
  aimlapiSafetyIdentifier,
  withEndUserIdentifier,
} from "./aimlapi-safety-identifier";

test("derives stable, distinct pseudonyms for accounts and guest leads", () => {
  const guest: JwtPayloadType = { isPublic: true, leadId: "fixture-lead", roles: [] };
  const user: JwtPayloadType = {
    isPublic: false,
    id: guest.leadId,
    leadId: guest.leadId,
    roles: [],
  };
  const guestIdentifier = aimlapiSafetyIdentifier(guest);
  const userIdentifier = aimlapiSafetyIdentifier(user);
  expect(guestIdentifier).toMatch(/^[a-f0-9]{64}$/);
  expect(userIdentifier).toMatch(/^[a-f0-9]{64}$/);
  expect(userIdentifier).not.toBe(guestIdentifier);
  expect(aimlapiSafetyIdentifier({ ...user, leadId: "new-guest-session" })).toBe(userIdentifier);
  expect(aimlapiSafetyIdentifier({ ...guest, leadId: "another-lead" })).not.toBe(guestIdentifier);
});

test("counts a customer's end users apart and keeps an identifier already set", () => {
  const customer: JwtPayloadType = { isPublic: true, leadId: "fixture-lead", roles: [] };
  const other: JwtPayloadType = { ...customer, leadId: "other-lead" };
  const bare: { aimlapiSafetyIdentifier?: string } = {};
  const own = withEndUserIdentifier(bare, customer).aimlapiSafetyIdentifier;
  const named = withEndUserIdentifier(bare, customer, "alice").aimlapiSafetyIdentifier;
  expect(own).toBe(aimlapiSafetyIdentifier(customer));
  expect(named).toMatch(/^[a-f0-9]{64}$/);
  expect(named).not.toBe(own);
  expect(withEndUserIdentifier(bare, customer, "bob").aimlapiSafetyIdentifier).not.toBe(named);
  expect(withEndUserIdentifier(bare, other, "alice").aimlapiSafetyIdentifier).not.toBe(named);
  expect(withEndUserIdentifier(bare, customer, "").aimlapiSafetyIdentifier).toBe(own);
  const context = { aimlapiSafetyIdentifier: "set-by-the-turn" };
  expect(withEndUserIdentifier(context, customer)).toBe(context);
});
