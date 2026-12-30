import { randomUUID } from "node:crypto";

import { expect, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";

import { messengerAccounts } from "../../accounts/db";
import { MessageChannel, MessengerProvider } from "../../accounts/enum";
import { emails, messengerFolders } from "../../messages/db";
import { MessageType, SpecialFolderType } from "../../messages/enum";
import messagesDefinition from "../../messages/list/definition";
import { EmailsRepository } from "../../messages/repository";
import { listLocalInbox } from "../../providers/local-state-base";
import { scopedTranslation } from "../list/i18n";
import { linkCustomer } from "./repository";

test("a customer link persists and is searchable only by its company's members", async () => {
  const userId = randomUUID();
  const companyId = randomUUID();
  const customerId = randomUUID();
  const accountId = randomUUID();
  const messageId = randomUUID();
  const customerName = "Corner Bookshop";
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const page = { accountId, page: 1, limit: 10 };

  try {
    await db.insert(users).values({
      id: userId,
      email: `${userId}@example.test`,
      password: "fixture-password-hash",
      privateName: "Fixture Owner",
      publicName: "Fixture Owner",
      locale: defaultLocale,
    });
    await db.insert(companies).values({
      id: companyId,
      name: "Fixture Company",
      type: CompanyType.B2B,
      ownerUserId: userId,
    });
    await db.insert(companyMembers).values({
      companyId,
      userId,
      role: CompanyMemberRole.OWNER,
    });
    await db.insert(contactPartners).values({
      id: customerId,
      companyId,
      name: customerName,
      isCustomer: true,
    });
    await db.insert(messengerAccounts).values({
      id: accountId,
      name: accountId,
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
    });
    await db.insert(emails).values({
      id: messageId,
      accountId,
      uid: 1,
      subject: "Pickup",
      recipientEmail: "shop@example.test",
      senderEmail: "buyer@example.test",
      type: MessageType.TRANSACTIONAL,
      metadata: { retained: true },
    });

    const stranger = randomUUID();
    const link = { messageId, customerId };
    expect((await linkCustomer(link, stranger, logger, t)).success).toBe(false);
    expect(await linkCustomer(link, userId, logger, t)).toMatchObject({
      success: true,
      data: { customer: { id: customerId, name: customerName } },
    });

    expect(await listLocalInbox({ ...page, search: customerName, contactUserId: userId })).toMatchObject([
      { messageId, customerId, customerName },
    ]);
    expect(await listLocalInbox({ ...page, search: customerName, contactUserId: stranger })).toEqual([]);
    expect(await listLocalInbox({ ...page, contactUserId: stranger })).toMatchObject([
      { messageId, customerId: null, customerName: null },
    ]);
    expect((await linkCustomer({ messageId, customerId: null }, stranger, logger, t)).success).toBe(false);
    expect((await linkCustomer({ messageId, customerId: null }, userId, logger, t)).success).toBe(true);
    expect(await listLocalInbox({ ...page, search: customerName, contactUserId: userId })).toEqual([]);
    expect(await db.select({ metadata: emails.metadata }).from(emails).where(eq(emails.id, messageId))).toEqual([
      { metadata: { retained: true } },
    ]);
  } finally {
    await db.delete(emails).where(eq(emails.id, messageId));
    await db.delete(messengerAccounts).where(eq(messengerAccounts.id, accountId));
    await db.delete(companies).where(eq(companies.id, companyId));
    await db.delete(users).where(eq(users.id, userId));
  }
});

test("sent search counts the outgoing records and keeps synchronized sent copies", async () => {
  const accountId = randomUUID();
  const folderId = randomUUID();
  const address = `shop-${accountId}@example.test`;
  const messageIds = [randomUUID(), randomUUID(), randomUUID()];
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    await db.insert(messengerAccounts).values({
      id: accountId,
      name: accountId,
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
      smtpFromEmail: address,
    });
    await db.insert(messengerFolders).values({
      id: folderId,
      name: "Sent",
      path: "Sent",
      accountId,
      specialUseType: SpecialFolderType.SENT,
    });
    await db.insert(emails).values([
      {
        id: messageIds[0], accountId, uid: 1, subject: accountId,
        senderEmail: "buyer@example.test", recipientEmail: address, type: MessageType.TRANSACTIONAL,
      },
      {
        id: messageIds[1], accountId, uid: 2, folderId, subject: accountId,
        senderEmail: "sales@example.test", recipientEmail: "buyer@example.test", type: MessageType.TRANSACTIONAL,
      },
      {
        id: messageIds[2], accountId, subject: accountId,
        senderEmail: address, recipientEmail: "buyer@example.test", type: MessageType.TRANSACTIONAL,
      },
    ]);
    const result = await EmailsRepository.getEmails(
      messagesDefinition.GET.requestSchema.parse({ filters: { search: accountId } }),
      { isPublic: false, id: randomUUID(), leadId: randomUUID(), roles: [] },
      logger,
      defaultLocale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pagination?.total).toBe(2);
      expect(result.data.emails?.map((row) => row.emailCore.id).sort()).toEqual(messageIds.slice(1).sort());
    }
  } finally {
    await db.delete(emails).where(inArray(emails.id, messageIds));
    await db.delete(messengerAccounts).where(eq(messengerAccounts.id, accountId));
  }
});
