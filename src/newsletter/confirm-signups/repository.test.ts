import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import definitions, { type ConfirmSignupsInput, type ConfirmSignupsOutput } from "./definition";
import { confirmSignups } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const SIGNED_UP = new Date("2026-12-10T10:00:00Z");
const tag = crypto.randomUUID().slice(0, 8);
const address = (name: string): string => `${name}-${tag}@example-test.invalid`;

interface Person {
  name: string;
  verified?: boolean;
  ticked?: boolean;
  banned?: boolean;
  status?: (typeof NewsletterSubscriptionStatus)[keyof typeof NewsletterSubscriptionStatus];
  subscribedAt?: Date;
  subscribedAs?: string;
}

const PEOPLE: Person[] = [
  { name: "waiting" },
  { name: "waiting-too" },
  { name: "unconfirmed-address", verified: false },
  { name: "not-ticked", ticked: false },
  { name: "in-app", subscribedAt: new Date("2026-12-12T10:00:00Z") },
  { name: "banned", banned: true },
  { name: "left", status: NewsletterSubscriptionStatus.UNSUBSCRIBED },
  { name: "complained", status: NewsletterSubscriptionStatus.COMPLAINED },
  { name: "other", subscribedAs: "somewhere-else" },
];
const emails = [...PEOPLE.map(({ name }) => address(name)), address("somewhere-else")];

async function run(input: Partial<ConfirmSignupsInput>): Promise<ConfirmSignupsOutput> {
  const result = await confirmSignups(
    definitions.POST.requestSchema.parse(input),
    defaultLocale,
    logger,
  );
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
}

async function confirmed(): Promise<string[]> {
  const rows = await db
    .select()
    .from(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.email, emails));
  return rows.flatMap((row) => (row.confirmedAt ? [row.email] : [])).toSorted();
}

beforeAll(async () => {
  for (const person of PEOPLE) {
    const [user] = await db
      .insert(users)
      .values({
        email: address(person.name),
        password: "x",
        privateName: person.name,
        publicName: person.name,
        locale: defaultLocale,
        emailVerified: person.verified ?? true,
        marketingConsent: person.ticked ?? true,
        isBanned: person.banned ?? false,
        createdAt: SIGNED_UP,
      })
      .returning({ id: users.id });
    await db.insert(newsletterSubscriptions).values({
      email: address(person.subscribedAs ?? person.name),
      userId: user.id,
      status: person.status ?? NewsletterSubscriptionStatus.SUBSCRIBED,
      subscriptionDate: person.subscribedAt ?? SIGNED_UP,
      createdAt: person.subscribedAt ?? SIGNED_UP,
    });
  }
});

afterAll(async () => {
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.email, emails));
  await db.delete(users).where(inArray(users.email, emails));
});

it("previews, confirms, repeats without effect and undoes a run, without a mail", async () => {
  const send = vi.spyOn(EmailSendingRepository, "sendEmail");
  const both = [address("waiting"), address("waiting-too")].toSorted();
  try {
    expect(await run({})).toMatchObject({
      preview: true,
      run: null,
      found: 2,
      changed: 0,
      heldBanned: 1,
      heldOtherAddress: 1,
    });
    expect(await confirmed()).toEqual([]);

    const first = await run({ dryRun: false, limit: 1 });
    expect(first).toMatchObject({ preview: false, found: 2, changed: 1 });
    expect(await confirmed()).toEqual([expect.stringContaining("waiting")]);
    expect(await run({ dryRun: false })).toMatchObject({ found: 1, changed: 1 });
    expect(await confirmed()).toEqual(both);
    expect(await run({ dryRun: false })).toMatchObject({ found: 0, changed: 0 });

    // The row keeps when the box was ticked and names the run as its source.
    const [row] = await db
      .select()
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.source, first.run ?? ""));
    expect(row?.subscriptionDate).toEqual(SIGNED_UP);
    expect(row?.confirmedAt?.getTime()).toBeGreaterThan(SIGNED_UP.getTime());

    const undo = { undoRun: first.run ?? "" };
    expect(await run(undo)).toMatchObject({ preview: true, found: 1, changed: 0 });
    expect(await confirmed()).toEqual(both);
    expect(await run({ ...undo, dryRun: false })).toMatchObject({ changed: 1 });
    expect(await confirmed()).toHaveLength(1);
    expect(await run({ ...undo, dryRun: false })).toMatchObject({ found: 0, changed: 0 });
    expect(send).not.toHaveBeenCalled();
  } finally {
    send.mockRestore();
  }
}, 60_000);
