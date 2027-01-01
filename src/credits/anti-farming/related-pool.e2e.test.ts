import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect } from "vitest";

import { signupMailAttempts } from "@/user/public/signup/db";

import { FreeCreditsStatus } from "../enum";
import { scopedTranslation } from "../i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const e2e = useE2E("credits/related-pool");

e2e.it(
  "says that two accounts on one inbox share their free credits",
  async ({ page, goto, loginAs, uniqueEmail, cleanup }) => {
    const [name, domain] = uniqueEmail("related-pool").split("@");
    for (const tag of ["first", "second"]) {
      const created = await createTestUser(`${name}+${tag}@${domain}`);
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      cleanup(() => deleteTestUser(user.id));
      await loginAs(user);
      // The second code of an inbox would wait a minute.
      await db
        .delete(signupMailAttempts)
        .where(eq(signupMailAttempts.scope, `email:${name}@${domain}`));
    }
    await goto("/subscription/history", defaultLocale);
    const note = page.getByTestId("free-credits-status");
    await note
      .getByText(t(FreeCreditsStatus.SUBNET_LIMIT), { exact: true })
      .waitFor();
    await note
      .getByText(t("get.freeStatus.subnetLimit"), { exact: true })
      .waitFor();
  },
);
