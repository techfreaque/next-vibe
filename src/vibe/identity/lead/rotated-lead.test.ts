/** Requires the dev DB, like the other lead repository tests. */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../../agent/chat/testing/e2e-seed";
import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { signedInLeadId } from "../../platforms/web/middleware/session-lead";
import { AuthRepository } from "../auth/repository";
import { UserRole } from "../roles/enum";
import { sessions } from "../session/db";
import { leads, userLeadLinks } from "./db";
import { ROTATED_FROM_METADATA_KEY } from "./rotated-lead";

/** The id the owner's lead had before the change. It names no row any more. */
const oldLead = crypto.randomUUID();
const oldCookie = `${LEAD_ID_COOKIE_NAME}=${oldLead}`;
const logger = createEndpointLogger(false, defaultLocale);
const accounts: E2EAccount[] = [];
let owner: E2EAccount;
let stranger: E2EAccount;

/** A session signed while the account's lead was `leadId`. */
async function signIn(account: E2EAccount, leadId: string): Promise<string> {
  const token = await AuthRepository.signJwt(
    { ...account.user, leadId },
    logger,
    defaultLocale,
  );
  if (!token.success) {
    expect.unreachable(token.message);
  }
  await db.insert(sessions).values({
    userId: account.user.id,
    token: token.data,
    expiresAt: new Date(Date.now() + 3_600_000),
  });
  return token.data;
}

async function authenticate(
  token: string,
): Promise<{ leadId: string | undefined; warnings: string[] }> {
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
}

const cookieLead = (cookie: string): Promise<string | null> =>
  signedInLeadId(
    new NextRequest("http://localhost/en-US", { headers: { cookie } }),
    defaultLocale,
    logger,
  );

beforeAll(async () => {
  const stamp = crypto.randomUUID();
  for (const name of ["owner", "stranger"]) {
    accounts.push(
      await createE2EUser(`rotated-${name}-${stamp}@example.invalid`),
    );
  }
  [owner, stranger] = accounts;
  await db
    .update(leads)
    .set({ metadata: { [ROTATED_FROM_METADATA_KEY]: oldLead } })
    .where(eq(leads.id, owner.user.leadId));

  // The owner also uses the stranger's lead. Its link is written first and
  // dated later, so only the date says which lead came first.
  const own = and(
    eq(userLeadLinks.userId, owner.user.id),
    eq(userLeadLinks.leadId, owner.user.leadId),
  );
  const [first] = await db.delete(userLeadLinks).where(own).returning();
  if (!first) {
    expect.unreachable("The owner has no lead link");
  }
  await db.insert(userLeadLinks).values({
    userId: owner.user.id,
    leadId: stranger.user.leadId,
    linkReason: "login",
  });
  await db.insert(userLeadLinks).values(first);
});

afterAll(async () => {
  for (const account of accounts) {
    await deleteE2EUser(account);
  }
});

describe("a lead that was given a new id", () => {
  it("keeps an old session on the successor without a warning", async () => {
    const token = await signIn(owner, oldLead);
    expect(await authenticate(token)).toEqual({
      leadId: owner.user.leadId,
      warnings: [],
    });
    expect(
      await cookieLead(`${oldCookie}; ${AUTH_TOKEN_COOKIE_NAME}=${token}`),
    ).toBe(owner.user.leadId);
  });

  it("opens nothing with the old id alone or a session that is not stored", async () => {
    expect(await cookieLead(oldCookie)).toBeNull();
    const unknown = await AuthRepository.signJwt(
      { ...owner.user, leadId: oldLead },
      logger,
      defaultLocale,
    );
    if (!unknown.success) {
      expect.unreachable(unknown.message);
    }
    expect(
      await cookieLead(
        `${oldCookie}; ${AUTH_TOKEN_COOKIE_NAME}=${unknown.data}`,
      ),
    ).toBeNull();
  });

  it("leaves another account on its own lead", async () => {
    const token = await signIn(stranger, oldLead);
    expect(
      await cookieLead(`${oldCookie}; ${AUTH_TOKEN_COOKIE_NAME}=${token}`),
    ).toBe(stranger.user.leadId);
    expect((await authenticate(token)).leadId).toBe(stranger.user.leadId);
  });

  it("falls back to the lead linked first and reports a lead without successor", async () => {
    const token = await signIn(owner, crypto.randomUUID());
    expect(await authenticate(token)).toEqual({
      leadId: owner.user.leadId,
      warnings: ["JWT leadId no longer exists, using the user's live lead"],
    });
  });
});
