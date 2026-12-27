import { expect, it } from "bun:test";
import { and, eq, inArray, sql } from "drizzle-orm";

import { creditWallets } from "../src/credits/db";
import { chatThreads } from "../src/vibe/agent/chat/db";
import type { FileMetadata } from "../src/vibe/agent/chat/storage";
import { storedFileOwners } from "../src/vibe/agent/chat/storage/owner-index/db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
} from "../src/vibe/agent/chat/testing/e2e-seed";
import { DefaultFolderId } from "../src/vibe/core/execution-context";
import { defaultLocale } from "../src/vibe/core/i18n/core/config";
import { db } from "../src/vibe/database";
import { AuthRepository } from "../src/vibe/identity/auth/repository";
import { leads, userLeadLinks } from "../src/vibe/identity/lead/db";
import { UserRole } from "../src/vibe/identity/roles/enum";
import { sessions } from "../src/vibe/identity/session/db";
import { users } from "../src/vibe/identity/user/db";
import { createEndpointLogger } from "../src/vibe/logger/server";
import { Platform } from "../src/vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { rotateExposedLeads } from "./rotate-exposed-leads";

it("moves an exposed lead to a new id and keeps chats, credits and files", async () => {
  const accounts: E2EAccount[] = [];
  const stamp = crypto.randomUUID();
  const fileId = `rotate-${stamp}`;
  try {
    for (const name of ["owner", "intruder"]) {
      accounts.push(
        await createE2EUser(`rotate-${name}-${stamp}@example.invalid`),
      );
    }
    const [owner, intruder] = accounts;
    const oldLead = owner.user.leadId;
    // Two sessions from before the change: the first names the exposed lead,
    // the second one that vanished without a successor.
    const logger = createEndpointLogger(false, defaultLocale);
    const signIn = async (leadId: string): Promise<string> => {
      const token = await AuthRepository.signJwt(
        { ...owner.user, leadId },
        logger,
        defaultLocale,
      );
      if (!token.success) {
        expect.unreachable(token.message);
      }
      await db.insert(sessions).values({
        userId: owner.user.id,
        token: token.data,
        expiresAt: new Date(Date.now() + 3_600_000),
      });
      return token.data;
    };
    const oldSession = await signIn(oldLead);
    const lostSession = await signIn(crypto.randomUUID());
    const email = `rotate-lead-${stamp}@example.invalid`;
    await db.update(leads).set({ email }).where(eq(leads.id, oldLead));
    const threadIds: string[] = [];
    for (const rootFolderId of [
      DefaultFolderId.SHARED,
      DefaultFolderId.PRIVATE,
    ]) {
      threadIds.push(await seedThread(owner, { rootFolderId, title: stamp }));
    }
    await db
      .update(chatThreads)
      .set({ leadId: oldLead })
      .where(inArray(chatThreads.id, threadIds));
    const [wallet] = await db
      .insert(creditWallets)
      .values({ leadId: oldLead, balance: 7, freeCreditsRemaining: 13 })
      .returning();
    // Somebody else took the lead over and was banned for it.
    await db.insert(userLeadLinks).values({
      userId: intruder.user.id,
      leadId: oldLead,
      linkReason: "signup",
    });
    await db
      .update(users)
      .set({ isBanned: true })
      .where(eq(users.id, intruder.user.id));

    let file: FileMetadata = {
      id: fileId,
      threadId: threadIds[1],
      filename: `${fileId}.png`,
      originalFilename: "a.png",
      mimeType: "image/png",
      size: 1,
      uploadedAt: new Date(),
      leadId: oldLead,
    };
    await db.insert(storedFileOwners).values({
      threadId: file.threadId ?? "",
      fileId,
      filename: file.filename,
      leadId: oldLead,
    });
    const storage = {
      getFileMetadata: (id: string): Promise<FileMetadata | null> =>
        Promise.resolve(id === fileId ? file : null),
      writeFileMetadata: (next: FileMetadata): Promise<void> => {
        file = next;
        return Promise.resolve();
      },
    };
    const run = (apply: boolean): ReturnType<typeof rotateExposedLeads> =>
      rotateExposedLeads({
        before: new Date(Date.now() + 60_000),
        apply,
        storage,
        only: [oldLead],
      });

    expect(await run(false)).toEqual({
      rotated: 1,
      guestsLeft: 0,
      busy: 0,
      foreignLinksDropped: 1,
      files: 1,
    });
    // The dry run wrote nothing.
    expect(
      await db.select().from(leads).where(eq(leads.id, oldLead)),
    ).toHaveLength(1);

    // A reply in progress still writes with the old id.
    await db
      .update(chatThreads)
      .set({ streamingRunId: "run" })
      .where(eq(chatThreads.id, threadIds[1]));
    expect(await run(true)).toMatchObject({ rotated: 0, busy: 1 });
    await db
      .update(chatThreads)
      .set({ streamingRunId: null })
      .where(eq(chatThreads.id, threadIds[1]));

    expect(await run(true)).toMatchObject({
      rotated: 1,
      busy: 0,
      foreignLinksDropped: 1,
      files: 1,
    });
    const [link, ...others] = await db
      .select()
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, owner.user.id));
    expect(others).toEqual([]);
    const newLead = link?.leadId ?? "";
    owner.user.leadId = newLead;
    expect(newLead).not.toBe(oldLead);
    expect(
      await db.select().from(leads).where(eq(leads.id, oldLead)),
    ).toEqual([]);
    const [lead] = await db.select().from(leads).where(eq(leads.id, newLead));
    expect(lead?.email).toBe(email);
    const moved = await db
      .select({ leadId: chatThreads.leadId, userId: chatThreads.userId })
      .from(chatThreads)
      .where(inArray(chatThreads.id, threadIds));
    expect(moved).toEqual([
      { leadId: newLead, userId: owner.user.id },
      { leadId: newLead, userId: owner.user.id },
    ]);
    const [credits] = await db
      .select()
      .from(creditWallets)
      .where(eq(creditWallets.id, wallet?.id ?? ""));
    expect(credits).toMatchObject({
      leadId: newLead,
      balance: 7,
      freeCreditsRemaining: 13,
    });
    expect(file.leadId).toBe(newLead);
    const banned = await db
      .select()
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, intruder.user.id));
    expect(banned.map((row) => row.leadId)).toEqual([intruder.user.leadId]);

    // The old session keeps working as the new lead and reports nothing. The
    // account's other lead must not be picked, whatever order the links have.
    await db.insert(userLeadLinks).values({
      userId: owner.user.id,
      leadId: intruder.user.leadId,
      linkReason: "login",
    });
    await db
      .update(userLeadLinks)
      .set({ linkReason: "signup" })
      .where(
        and(
          eq(userLeadLinks.userId, owner.user.id),
          eq(userLeadLinks.leadId, newLead),
        ),
      );
    const authenticate = async (
      token: string,
    ): Promise<{ leadId: string | undefined; warnings: string[] }> => {
      const warnings: string[] = [];
      const user = await AuthRepository.getAuthMinimalUser(
        [UserRole.CUSTOMER],
        {
          platform: Platform.NEXT_API,
          locale: defaultLocale,
          request: new NextRequest("http://localhost/api/en-US/test", {
            headers: { authorization: `Bearer ${token}` },
          }),
        },
        {
          ...logger,
          warn: (message: string) => {
            warnings.push(message);
          },
        },
      );
      return { leadId: user.leadId, warnings };
    };
    expect(await authenticate(oldSession)).toEqual({
      leadId: newLead,
      warnings: [],
    });
    // A lead that is gone without a successor is still reported.
    expect((await authenticate(lostSession)).warnings).toEqual([
      "JWT leadId no longer exists, using the user's live lead",
    ]);

    // A second run finds nothing left to do, for the new id either.
    const again = await rotateExposedLeads({
      before: new Date(Date.now() + 60_000),
      apply: true,
      storage,
      only: [oldLead, newLead],
    });
    expect(again).toMatchObject({ rotated: 0, files: 0 });
  } finally {
    await db.execute(
      sql`DELETE FROM stored_file_owners WHERE file_id = ${fileId}`,
    );
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 120_000);
