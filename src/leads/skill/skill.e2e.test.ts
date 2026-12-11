/**
 * E2E: lead skill attribution (first touch).
 *  - Real trigger: a visitor adds a skill on a creator profile.
 *  - A second add keeps the first attribution.
 *  - The server rejects a call without a skill.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { customSkills } from "next-vibe/agent/skills/db";
import {
  SkillCategory,
  SkillOwnershipType,
  SkillStatus,
} from "next-vibe/agent/skills/enum";
import { scopedTranslation as skillsScopedTranslation } from "next-vibe/agent/skills/i18n";
import { leads } from "next-vibe/identity/lead/db";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_LOCALE,
} from "next-vibe/tooling/testing/e2e/config";
import type { E2ESubmitSent } from "next-vibe/tooling/testing/e2e/endpoint-form";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { visitorRequest } from "next-vibe/tooling/testing/e2e/visitor-request";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";
import { z } from "zod";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { db } from "../../vibe/database";
import leadSkillEndpoints from "./definition";

const endpoint = leadSkillEndpoints.PATCH;

async function createSkill(
  cleanup: E2EFixtures["cleanup"],
): Promise<{ skillId: string; slug: string; creatorId: string; name: string }> {
  const admin = await resolveTestAdminUser();
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  // Unique name: the creator page lists every skill the admin owns
  const name = `E2E Attribution Skill ${suffix}`;
  const skillId = crypto.randomUUID();
  const slug = `e2e-lead-skill-${suffix}`;
  cleanup(async () => {
    await db.delete(customSkills).where(eq(customSkills.id, skillId));
  });
  await db
    .insert(customSkills)
    .values({
      id: skillId,
      userId: admin.id,
      slug,
      name,
      description: "Skill used by the lead attribution E2E suite",
      tagline: "E2E attribution",
      icon: "sparkles",
      systemPrompt: "You are a test skill.",
      category: SkillCategory.ASSISTANT,
      ownershipType: SkillOwnershipType.PUBLIC,
      status: SkillStatus.PUBLISHED,
    });
  return { skillId, slug, creatorId: admin.id, name };
}

/** The visitor's lead, from the cookie the middleware issued to this browser. */
async function visitorLeadSkill(
  context: E2EFixtures["context"],
): Promise<string | null | undefined> {
  const cookie = (await context.cookies()).find(
    (c) => c.name === LEAD_ID_COOKIE_NAME,
  );
  expect(cookie, "visitor has no lead cookie").toBeTruthy();
  if (!cookie) return undefined;
  const [lead] = await db
    .select({ skillId: leads.skillId })
    .from(leads)
    .where(eq(leads.id, cookie.value));
  return lead?.skillId;
}

function escapeRegex(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/**
 * Add `name` to the visitor's skills from the creator profile, the way a
 * visitor does, and return the attribution call it fires.
 */
async function addSkill(
  { page, capture }: Pick<E2EFixtures, "page" | "capture">,
  name: string,
  locale: CountryLanguage,
): Promise<E2ESubmitSent<typeof endpoint>> {
  const { t } = skillsScopedTranslation.scopedT(locale);
  const addLabel = t("get.card.actions.add");
  // The profile shows two rows of skills before "Show N more"
  const [showBefore, showAfter] = t("get.section.showMore", { count: 999 }).split("999");
  const showMore = page.getByRole("button", {
    name: new RegExp(`^${escapeRegex(showBefore ?? "")}\\d+${escapeRegex(showAfter ?? "")}$`),
  });
  const card = page
    .locator("div")
    .filter({ has: page.getByText(name, { exact: true }) })
    .filter({ has: page.getByRole("button", { name: addLabel, exact: true }) })
    .last();
  // The real <button>: AddToFavoritesButton wraps it in a role="button" div
  const button = card.locator("button", {
    hasText: new RegExp(`^${escapeRegex(addLabel)}$`),
  });
  await page
    .getByText(name, { exact: true })
    .or(showMore)
    .first()
    .waitFor({ state: "attached", timeout: E2E_HYDRATION_TIMEOUT_MS });
  // The cards are hand-built (no [data-hydrated] marker), so they render
  // before React owns them: wait until a button carries React's props.
  const hydrated = await (
    (await button.count()) > 0 ? button : showMore
  ).evaluate(
    (el, timeoutMs) =>
      new Promise<boolean>((resolve) => {
        const deadline = Date.now() + timeoutMs;
        const check = (): void => {
          if (Object.keys(el).some((k) => k.startsWith("__reactProps"))) {
            resolve(true);
          } else if (Date.now() > deadline) {
            resolve(false);
          } else {
            setTimeout(check, 250);
          }
        };
        check();
      }),
    E2E_HYDRATION_TIMEOUT_MS,
  );
  expect(hydrated, "creator page never hydrated").toBe(true);
  if ((await button.count()) === 0) {
    await showMore.click();
  }
  await button.scrollIntoViewIfNeeded();
  return await capture(endpoint, async () => {
    await button.click();
  });
}

describe("E2E: lead skill attribution", () => {
  const e2e = useE2E("leads/skill");

  e2e.it("adding a skill on a creator profile attributes it to the visitor", async ({ goto, page, context, capture, cleanup }) => {
    const { skillId, creatorId, name } = await createSkill(cleanup);

    await goto(`/creator/${creatorId}`);
    const call = await addSkill({ page, capture }, name, E2E_LOCALE);
    expect(call.requestBody).toEqual({ skillId });
    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
    if (!call.response.success) return;
    expect(call.response.data.success).toBe(true);
    expect(await visitorLeadSkill(context)).toBe(skillId);
  });

  // The endpoint serves guests only and no page hosts its form (signed-out
  // visitors get a sign-in hub at /tools), so first touch is proven where a
  // visitor makes the call: two adds on the creator profile.
  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(`keeps the first added skill as the visitor's attribution in ${locale}`, async ({ goto, page, context, capture, cleanup }) => {
      const first = await createSkill(cleanup);
      const second = await createSkill(cleanup);

      await goto(`/creator/${first.creatorId}`, locale);
      const attributed = await addSkill({ page, capture }, first.name, locale);
      expect(attributed.requestBody).toEqual({ skillId: first.skillId });
      expect(attributed.response).toMatchObject({ success: true, data: { success: true } });

      const skipped = await addSkill({ page, capture }, second.name, locale);
      expect(skipped.requestBody).toEqual({ skillId: second.skillId });
      expect(skipped.response).toMatchObject({ success: true, data: { success: false } });
      expect(await visitorLeadSkill(context)).toBe(first.skillId);
    });
  }

  e2e.it("rejects an attribution without a skill on the server", async ({ page, baseUrl }) => {
    const rejected = await visitorRequest(page, baseUrl, endpoint, {}, "/user/signup");
    expect(rejected.status, JSON.stringify(rejected.body)).toBe(400);
    expect(z.object({ success: z.literal(false) }).parse(rejected.body)).toEqual({
      success: false,
    });
  });
});
