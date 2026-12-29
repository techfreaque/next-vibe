/**
 * Account deletion — erasure coverage + transactionality (real DB).
 */

import "server-only";

import { eq, inArray, sql } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { storagePurgeJobs } from "next-vibe/agent/chat/storage/storage-purge/db";
import { cortexDreamLines } from "next-vibe/agent/cortex/dream/db";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { userAddresses, users } from "next-vibe/identity/user/db";
import { errorLogs } from "next-vibe/logger/error-monitor/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { contacts } from "../../../contact/db";
import { ContactSubject } from "../../../contact/enum";
import { newsletterSubscriptions } from "../../../newsletter/db";
import { paymentInvoices, paymentTransactions } from "../../../payment/db";
import { scopedTranslation } from "./i18n";
import { UserProfileRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const stamp = Date.now();
const email = `erase-${stamp}@example.com`;

let account: TestUser;
let contactId: string;
let threadId: string;
let transactionId: string;
let invoiceId: string;
let studioRowId: string;
const errorFingerprint = `erase-test-${stamp}`;

async function userExists(): Promise<boolean> {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, account.user.id));
  return rows.length > 0;
}

describe("account erasure", () => {
  beforeAll(async () => {
    const created = await createTestUser(email);
    if (!created.success) {
      throw new Error("seed failed");
    }
    account = created.data;
    await db
      .update(leads)
      .set({ email, contactName: "Erase Me", phone: "+4912345", ipAddress: "1.2.3.4" })
      .where(eq(leads.id, account.user.leadId));
    await db.insert(newsletterSubscriptions).values({ email, userId: account.user.id });
    await db.insert(userAddresses).values({
      userId: account.user.id,
      label: "home",
      addressLine1: "Erase St 1",
      city: "Berlin",
      country: "DE",
    });
    await db.insert(cortexDreamLines).values({
      userId: account.user.id,
      runId: crypto.randomUUID(),
      text: "erase line",
      source: "According to a mail",
      target: "/memories/home.md",
    });
    const [c] = await db
      .insert(contacts)
      .values({ name: "Erase Me", email, subject: ContactSubject.HELP_SUPPORT, message: "secret", userId: account.user.id })
      .returning({ id: contacts.id });
    contactId = c?.id ?? "";
    const [thread] = await db
      .insert(chatThreads)
      .values({
        userId: account.user.id,
        title: "erase thread",
        rootFolderId: DefaultFolderId.PRIVATE,
      })
      .returning({ id: chatThreads.id });
    threadId = thread?.id ?? "";
    const [payment] = await db
      .insert(paymentTransactions)
      .values({ userId: account.user.id, amount: "8.00", currency: "USD" })
      .returning({ id: paymentTransactions.id });
    transactionId = payment?.id ?? "";
    const [invoice] = await db
      .insert(paymentInvoices)
      .values({
        userId: account.user.id,
        providerInvoiceId: `in_erase_${stamp}`,
        amount: "8.00",
        currency: "USD",
      })
      .returning({ id: paymentInvoices.id });
    invoiceId = invoice?.id ?? "";
    // Incognito generation: owned by the lead, which survives scrubbed.
    const [studio] = await db
      .insert(studioGenerations)
      .values({
        leadId: account.user.leadId,
        kind: "image",
        model: "test",
        title: "erase me",
        status: "completed",
      })
      .returning({ id: studioGenerations.id });
    studioRowId = studio?.id ?? "";
    await db.insert(errorLogs).values({
      message: `Credit check failed for ${account.user.id}`,
      metadata: [{ userId: account.user.id }],
      fingerprint: errorFingerprint,
    });
  });

  afterAll(async () => {
    await db.execute(sql`DROP TRIGGER IF EXISTS test_block_user_delete ON users`);
    await db.execute(sql`DROP FUNCTION IF EXISTS test_block_user_delete()`);
    if (await userExists()) {
      await deleteTestUser(account.user.id);
    }
    await db.delete(contacts).where(eq(contacts.id, contactId));
    await db.delete(paymentInvoices).where(eq(paymentInvoices.id, invoiceId));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.id, transactionId));
    await db.delete(errorLogs).where(eq(errorLogs.fingerprint, errorFingerprint));
    await db
      .delete(storagePurgeJobs)
      .where(sql`${storagePurgeJobs.threadIds} @> ${JSON.stringify([threadId])}::jsonb`);
  });

  it("rolls everything back when a statement fails mid-transaction", async () => {
    await db.execute(sql`
      CREATE FUNCTION test_block_user_delete() RETURNS trigger AS $$
      BEGIN RAISE EXCEPTION 'blocked'; END; $$ LANGUAGE plpgsql`);
    await db.execute(sql`
      CREATE TRIGGER test_block_user_delete BEFORE DELETE ON users
      FOR EACH ROW EXECUTE FUNCTION test_block_user_delete()`);

    const result = await UserProfileRepository.deleteAccount(
      account.user,
      defaultLocale,
      logger,
      t,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toBe(t("delete.errors.internal.retry"));
      expect(result.message).not.toContain("blocked");
    }
    expect(await userExists()).toBe(true);
    const [lead] = await db.select({ email: leads.email }).from(leads).where(eq(leads.id, account.user.leadId));
    expect(lead?.email).toBe(email);
    const news = await db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.email, email));
    expect(news).toHaveLength(1);

    await db.execute(sql`DROP TRIGGER test_block_user_delete ON users`);
  });

  it("erases or anonymizes all personal data", async () => {
    const result = await UserProfileRepository.deleteAccount(
      account.user,
      defaultLocale,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    expect(await userExists()).toBe(false);

    const [lead] = await db.select().from(leads).where(eq(leads.id, account.user.leadId));
    expect(lead?.email).toBeNull();
    expect(lead?.contactName).toBeNull();
    expect(lead?.phone).toBeNull();
    expect(lead?.ipAddress).toBeNull();
    expect(lead?.convertedUserId).toBeNull();

    expect(await db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.email, email))).toHaveLength(0);
    expect(await db.select().from(userAddresses).where(eq(userAddresses.userId, account.user.id))).toHaveLength(0);

    expect(await db.$count(cortexDreamLines, eq(cortexDreamLines.userId, account.user.id))).toBe(0);

    const [contact] = await db.select().from(contacts).where(eq(contacts.id, contactId));
    expect(contact?.email).toBeNull();
    expect(contact?.message).toBe("");
    expect(contact?.userId).toBeNull();
  });

  it("keeps payment records for the tax retention period, unlinked", async () => {
    const [payment] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, transactionId));
    expect(payment?.amount).toBe("8.00");
    expect(payment?.userId).toBeNull();
    const [invoice] = await db
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId));
    expect(invoice?.providerInvoiceId).toBe(`in_erase_${stamp}`);
    expect(invoice?.userId).toBeNull();
  });

  it("queues the account's stored files for deletion", async () => {
    const jobs = await db
      .select()
      .from(storagePurgeJobs)
      .where(eq(storagePurgeJobs.userId, account.user.id));
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.reason).toBe("accountDeletion");
    expect(jobs[0]?.status).toBe("pending");
    expect(jobs[0]?.threadIds).toEqual([threadId]);
    expect(jobs[0]?.leadIds).toContain(account.user.leadId);
    expect(
      await db
        .select()
        .from(studioGenerations)
        .where(inArray(studioGenerations.id, [studioRowId])),
    ).toHaveLength(0);
  });

  it("pseudonymises the account id in error logs and keeps the row", async () => {
    const [row] = await db
      .select()
      .from(errorLogs)
      .where(eq(errorLogs.fingerprint, errorFingerprint));
    expect(row).toBeDefined();
    const dump = JSON.stringify(row);
    expect(dump).not.toContain(account.user.id);
    expect(row?.message).toMatch(/deleted-[0-9a-f]{12}/);
  });
});
