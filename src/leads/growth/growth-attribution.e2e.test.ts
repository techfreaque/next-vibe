/** Tagged browser visits must stay outside the signup journey. */
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { submitAndConfirmSignup } from "next-vibe/tooling/testing/e2e/signup";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import signupEndpoints from "@/user/public/signup/definition";
import userDeleteDefinitions from "@/users/user/[id]/definition";

import { growthJourneys, growthVisits } from "./db";
import { SignupFlow } from "./enum";

const PASSWORD = "E2eSecurePass123";

async function findUserId(email: string): Promise<string | null> {
  const logger = createEndpointLogger(false, defaultLocale);
  const found = await UserRepository.getUserByEmail(
    email,
    UserDetailLevel.STANDARD,
    defaultLocale,
    logger,
  );
  return found.success && found.data ? found.data.id : null;
}

async function deleteUserAndJourney(email: string): Promise<void> {
  const userId = await findUserId(email);
  if (!userId) {
    return;
  }
  await db.delete(growthJourneys).where(eq(growthJourneys.userId, userId));
  await sendTestRequest({
    endpoint: userDeleteDefinitions.DELETE,
    urlPathParams: { id: userId },
    user: await resolveTestAdminUser(),
    toolExecutionContext: undefined,
  });
}

describe("E2E: growth attribution", () => {
  const e2e = useE2E("leads/growth/attribution");

  e2e.it(
    "does not join campaign tags to a guest or to their new account",
    async ({ goto, open, page, uniqueEmail, cleanup }) => {
      const email = uniqueEmail("growth");
      cleanup(() => deleteUserAndJourney(email));
      // A dot keeps the run id a campaign label: one 24+ char token with
      // digits is dropped as an opaque id by sanitizeAttributionValue.
      const run = email.split("@")[0] ?? "run";

      // First touch: lands from a Reddit campaign
      await goto(
        `/story?utm_source=E2E-Reddit&utm_medium=social&utm_campaign=growth.${run}&utm_content=top&secret=drop-me`,
      );
      // Later visit through a second tagged link: moves only the last touch
      await goto(`/story?utm_source=e2e-youtube&utm_campaign=second.${run}`);

      const form = await open(signupEndpoints.POST, { path: "/user/signup" });
      await form.fill({
        privateName: "E2E Growth",
        publicName: "E2EGrowth",
        email,
        password: PASSWORD,
        confirmPassword: PASSWORD,
        subscribeToNewsletter: false,
        acceptTerms: true,
      });
      await submitAndConfirmSignup(page, form.submitButton);

      const userId = await findUserId(email);
      expect(userId).not.toBe(null);
      if (!userId) return;

      const [journey] = await db
        .select()
        .from(growthJourneys)
        .where(eq(growthJourneys.userId, userId))
        .limit(1);
      expect(journey, "user inherits a growth journey").toBeDefined();
      if (!journey) return;

      expect(journey.firstCampaign).toBeNull();
      expect(journey.lastCampaign).toBeNull();
      expect(journey.firstReferrerHost).toBeNull();
      expect(journey.signupFlow).toBe(SignupFlow.SIGNUP_PAGE);

      const visits = await db
        .select({ id: growthVisits.id })
        .from(growthVisits)
        .where(inArray(growthVisits.campaign, [`growth.${run}`, `second.${run}`]));
      expect(visits).toHaveLength(0);

      // Funnel: signup stamped on the journey
      expect(journey.signedUpAt).not.toBe(null);
      expect(journey.firstPaidAt).toBe(null);
    },
  );
});
