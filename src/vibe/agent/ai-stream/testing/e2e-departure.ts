import { eq } from "drizzle-orm";
import { FIXTURE_SCOPE_HEADER } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { expect } from "vitest";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  signInAs,
} from "../../chat/testing/e2e-seed";
import { seedFixtureThread } from "./fixture-seed";
import { fixtures } from "./fixtures.db";

export async function replayAfterDeparture(
  fixture: E2EFixtures,
  prefix: string,
): Promise<E2EAccount> {
  const { cleanup, context, uniqueEmail } = fixture;
  const scope = `e2e:departure-replay:${crypto.randomUUID()}`;
  cleanup(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, scope));
  });
  await seedFixtureThread(scope, prefix, false);
  await context.setExtraHTTPHeaders({ [FIXTURE_SCOPE_HEADER]: scope });

  const account = await createE2EUser(uniqueEmail("departure"));
  cleanup(() => deleteE2EUser(account));
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = creditsScopedTranslation.scopedT(defaultLocale);
  const funded = await CreditRepository.addUserCredits(
    account.user.id,
    200,
    "permanent",
    logger,
    t,
  );
  expect(funded.success).toBe(true);
  await signInAs(fixture, account);
  return account;
}
