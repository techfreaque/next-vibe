/**
 * A visitor id (lead id) identifies a browser. It is not a login, so nobody
 * may get personal data for it alone. Every endpoint open to guests is found
 * through the generated index and called with somebody else's visitor id.
 *
 * A new guest endpoint fails here until it is either exercised without
 * returning the seeded data, or reviewed and added to a list below.
 */
import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import {
  chatFolders,
  chatMessages,
  chatThreads,
} from "next-vibe/agent/chat/db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedMessage,
  seedThread,
} from "next-vibe/agent/chat/testing/e2e-seed";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { executeTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { endpointsMeta } from "@/generated/endpoints/meta/en";
import { getEndpoint } from "@/generated/endpoints/endpoint";

import { contacts } from "../../contact/db";
import { ContactSubject } from "../../contact/enum";
import { creditTransactions, creditWallets } from "../../credits/db";
import { CreditTransactionType } from "../../credits/enum";
import { newsletterSubscriptions } from "../../newsletter/db";
import { NewsletterSubscriptionStatus } from "../../newsletter/enum";

/**
 * Guest reads this test cannot exercise, reviewed by hand: signed links and
 * tokens, API job ids, catalogs, web searches and a development-only page.
 */
const NEEDS_INPUT: readonly string[] = [
  "GET payment/estimate/[estimateId]/public-view",
  "GET payment/invoice/[invoiceId]/public-view",
  // A picture of one question, 404 outside a dev server.
  "GET refused.png",
  // Says whether a typed name is free, never who holds it.
  "GET user/public/public-name",
  "GET user/public/reset-password/validate",
  "GET v1/media/[threadId]/[filename]",
  "GET v1/models",
  "GET v1/music/[id]",
  "GET v1/music/[id]/content",
  "GET v1/tools",
  "GET v1/videos/[id]",
  "GET v1/videos/[id]/content",
  "GET vibe/agent/fetch-url-content",
  "GET vibe/agent/web-search",
  "GET vibe/agent/web-search/brave",
  "GET vibe/agent/web-search/kagi",
  "GET vibe/agent/web-search/mojeek",
  "GET vibe/agent/web-search/yep",
  "GET vibe/env/installer",
];

/**
 * Guest writes, reviewed by hand: none looks up stored data by visitor id
 * alone. Each needs a record id, token or address the caller already holds.
 */
const REVIEWED_WRITES: readonly string[] = [
  "DELETE vibe/agent/chat/threads/[threadId]",
  "DELETE vibe/agent/chat/threads/[threadId]/messages/[messageId]",
  "DELETE vibe/agent/media-studio/history",
  "DELETE vibe/agent/models/uncensored-consent",
  "PATCH leads/skill",
  "PATCH user/public/signup",
  "PATCH vibe/agent/chat/threads/[threadId]",
  "PATCH vibe/agent/chat/threads/[threadId]/messages/[messageId]",
  "PATCH vibe/agent/chat/threads/rename",
  "PATCH vibe/agent/chat/uploads",
  "POST analytics/web-vitals",
  "POST contact",
  "POST contact/tickets/[ticketId]/reply",
  "POST contact/tickets/[ticketId]/resolve",
  "POST credits/public-cap/funnel",
  "POST lead-magnet/capture",
  "POST leads/events",
  "POST leads/tracking",
  "POST newsletter/confirm",
  "POST newsletter/subscribe",
  "POST newsletter/unsubscribe",
  "POST newsletter/unsubscribe/oneclick/[token]",
  "POST payment/estimate/[estimateId]/public-accept",
  "POST payment/estimate/[estimateId]/public-decline",
  "POST subscription/cancel/answer",
  "POST user/private/me",
  "POST user/public/login",
  "POST user/public/reset-password/confirm",
  "POST user/public/reset-password/request",
  "POST user/public/signup",
  "POST user/public/verify-email",
  "POST v1/audio/speech",
  "POST v1/audio/transcriptions",
  "POST v1/audio/translations",
  "POST v1/chat/completions",
  "POST v1/embeddings",
  "POST v1/images/edits",
  "POST v1/images/generations",
  "POST v1/messages",
  "POST v1/messages/[action]",
  "POST v1/music",
  "POST v1/responses",
  "POST v1/tools",
  "POST v1/videos",
  "POST vibe/agent/ai-stream/cancel",
  "POST vibe/agent/ai-stream/resume",
  "POST vibe/agent/ai-stream/run",
  "POST vibe/agent/ai-stream/stream",
  "POST vibe/agent/audio-concat",
  "POST vibe/agent/audio-trim",
  "POST vibe/agent/chat/threads/[threadId]/messages",
  "POST vibe/agent/chat/threads/[threadId]/report",
  "POST vibe/agent/chat/threads/files/signed-urls",
  "POST vibe/agent/chat/uploads",
  "POST vibe/agent/describe-audio",
  "POST vibe/agent/describe-image",
  "POST vibe/agent/describe-video",
  "POST vibe/agent/image-audio-video",
  "POST vibe/agent/image-concat",
  "POST vibe/agent/image-crop",
  "POST vibe/agent/image-generation",
  "POST vibe/agent/image-upscale",
  "POST vibe/agent/models/uncensored-consent",
  "POST vibe/agent/music-generation",
  "POST vibe/agent/sound-effects",
  "POST vibe/agent/speech-to-text",
  "POST vibe/agent/text-to-speech",
  "POST vibe/agent/video-audio-extract",
  "POST vibe/agent/video-audio-mux",
  "POST vibe/agent/video-concat",
  "POST vibe/agent/video-frame",
  "POST vibe/agent/video-generation",
  "POST vibe/agent/video-trim",
  // Source files use the caller's media permissions and submission reserves credits.
  "POST vibe/agent/video-upscale",
  "POST vibe/agent/view-image",
  "POST vibe/env/installer",
  // Refused after the first start and where settings cannot be written, else
  // only with the one-time code. It looks up nobody.
  "POST vibe/env/settings/setup",
  "POST vibe/execute-tool",
  "POST vibe/logger/error-monitor/client-log",
  "POST vibe/platforms/vibe-frame/mount",
  "POST vibe/realtime/ws-ticket",
  "PUT vibe/agent/chat/uploads",
];

const stamp = crypto.randomUUID();
const accountSecret = `account-secret-${stamp}`;
const guestSecret = `guest-secret-${stamp}`;
const accounts: E2EAccount[] = [];
const guestLead = crypto.randomUUID();
const ids = {
  thread: "",
  message: "",
  folder: "",
  ticket: crypto.randomUUID(),
  guestTicket: crypto.randomUUID(),
};

const guestEndpoints = endpointsMeta
  .filter((meta) => meta.allowedRoles.includes(UserPermissionRole.PUBLIC))
  .map((meta) => ({ ...meta, key: `${meta.method} ${meta.path.join("/")}` }))
  .filter(
    (meta, index, all) =>
      all.findIndex((other) => other.key === meta.key) === index,
  );

beforeAll(async () => {
  const owner = await createE2EUser(`visitor-id-${stamp}@example.invalid`);
  accounts.push(owner);
  const { leadId, id: userId } = owner.user;
  await db
    .update(leads)
    .set({
      email: `lead-${accountSecret}@example.invalid`,
      contactName: accountSecret,
      phone: accountSecret,
      ipAddress: "203.0.113.77",
      convertedUserId: userId,
    })
    .where(eq(leads.id, leadId));
  await db.insert(leads).values({
    id: guestLead,
    email: `lead-${guestSecret}@example.invalid`,
    businessName: guestSecret,
    contactName: guestSecret,
    country: "US",
    language: "en",
    source: LeadSource.WEBSITE,
    status: LeadStatus.WEBSITE_USER,
  });
  for (const [secret, lead, user, ticket] of [
    [accountSecret, leadId, userId, ids.ticket],
    [guestSecret, guestLead, null, ids.guestTicket],
  ] as const) {
    await db.insert(newsletterSubscriptions).values({
      email: `news-${secret}@example.invalid`,
      name: secret,
      status: NewsletterSubscriptionStatus.SUBSCRIBED,
      marketingConsent: true,
      leadId: lead,
      userId: user,
    });
    await db.insert(contacts).values({
      id: ticket,
      name: secret,
      email: `ticket-${secret}@example.invalid`,
      subject: ContactSubject.GENERAL_INQUIRY,
      message: user === null ? "guest question" : secret,
      leadId: lead,
      userId: user,
    });
  }
  for (const rootFolderId of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.BACKGROUND,
    DefaultFolderId.REMOTE,
  ]) {
    const folder = await seedFolder(owner, rootFolderId, accountSecret);
    const thread = await seedThread(owner, {
      rootFolderId,
      title: accountSecret,
    });
    if (rootFolderId === DefaultFolderId.PRIVATE) {
      ids.folder = folder;
      ids.thread = thread;
    }
  }
  await db
    .update(chatThreads)
    .set({ description: accountSecret })
    .where(eq(chatThreads.userId, userId));
  ids.message = await seedMessage(owner, ids.thread, accountSecret);
  await db.insert(studioGenerations).values({
    userId,
    kind: "image",
    model: "test",
    title: accountSecret,
    status: "completed",
  });
  const [wallet] = await db
    .insert(creditWallets)
    .values({ leadId, balance: 0, freeCreditsRemaining: 5 })
    .returning({ id: creditWallets.id });
  await db.insert(creditTransactions).values({
    walletId: wallet?.id ?? "",
    amount: -1,
    balanceAfter: 5,
    type: CreditTransactionType.USAGE,
    messageId: ids.message,
    metadata: {},
  });
}, 60_000);

afterAll(async () => {
  const leadIds = [guestLead, ...accounts.map(({ user }) => user.leadId)];
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.leadId, leadIds));
  await db.delete(contacts).where(inArray(contacts.leadId, leadIds));
  for (const account of accounts) {
    await db
      .delete(chatMessages)
      .where(eq(chatMessages.authorId, account.user.id));
    await db.delete(chatFolders).where(eq(chatFolders.userId, account.user.id));
    await deleteE2EUser(account);
  }
  await db.delete(leads).where(eq(leads.id, guestLead));
}, 60_000);

it("every guest write is reviewed", () => {
  expect(
    guestEndpoints
      .filter(({ method }) => method !== "GET")
      .map(({ key }) => key)
      .toSorted(),
  ).toEqual([...REVIEWED_WRITES]);
});

it("no guest read returns personal data for a visitor id alone", async () => {
  const [owner] = accounts;
  const leaks: string[] = [];
  const needInput = new Set<string>();
  const reads = guestEndpoints.filter(({ method }) => method === "GET");
  expect(reads.length).toBeGreaterThan(40);
  for (const { toolName, key, path } of reads) {
    const endpoint = await getEndpoint(toolName);
    if (!endpoint) {
      // Development only: not part of the served app.
      needInput.add(key);
      continue;
    }
    for (const leadId of [owner.user.leadId, guestLead]) {
      const roots = path.includes("[rootFolderId]")
        ? Object.values(DefaultFolderId)
        : [DefaultFolderId.PRIVATE];
      for (const rootFolderId of roots) {
        const params: Record<string, string> = {
          rootFolderId,
          threadId: ids.thread,
          messageId: ids.message,
          subFolderId: ids.folder,
          ticketId: leadId === guestLead ? ids.guestTicket : ids.ticket,
          userId: owner.user.id,
          filename: "a.png",
        };
        const urlPathParams = Object.fromEntries(
          path
            .filter((part) => part.startsWith("["))
            .map((part) => part.slice(1, -1))
            .map((name) => [name, params[name] ?? crypto.randomUUID()]),
        );
        const call = (
          data: Record<string, string>,
        ): ReturnType<typeof executeTestRequest> =>
          executeTestRequest({
            endpoint,
            data,
            urlPathParams,
            user: {
              isPublic: true,
              leadId,
              roles: [UserPermissionRole.PUBLIC],
            },
            toolExecutionContext: undefined,
          });
        // As the visitor, naming the visitor id in the request itself, and
        // asking for the owner's chat.
        const results = [
          await call({}),
          await call({ leadId }),
          await call({ rootFolderId }),
          await call({ threadId: ids.thread }),
        ];
        if (
          results.every(
            (result) =>
              !result.success &&
              [
                ErrorResponseTypes.VALIDATION_ERROR.errorKey,
                ErrorResponseTypes.BAD_REQUEST.errorKey,
                ErrorResponseTypes.INVALID_REQUEST_ERROR.errorKey,
                ErrorResponseTypes.INTERNAL_ERROR.errorKey,
                ErrorResponseTypes.DATABASE_ERROR.errorKey,
                ErrorResponseTypes.UNKNOWN_ERROR.errorKey,
              ].some((errorKey) => errorKey === result.errorType.errorKey),
          )
        ) {
          needInput.add(key);
        }
        const body = JSON.stringify(results);
        for (const secret of [
          accountSecret,
          guestSecret,
          ids.message,
          "203.0.113.77",
        ]) {
          // The id the caller put into the address may come back.
          if (
            body.includes(secret) &&
            !Object.values(urlPathParams).includes(secret)
          ) {
            leaks.push(`${key} (${rootFolderId}): ${secret.slice(0, 14)}`);
          }
        }
      }
    }
  }
  expect(leaks).toEqual([]);
  expect([...needInput].toSorted()).toEqual([...NEEDS_INPUT]);
}, 300_000);
