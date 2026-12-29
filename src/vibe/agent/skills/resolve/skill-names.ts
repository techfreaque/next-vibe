import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { closestNames } from "next-vibe/execute-tool/repository/closest-names";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { generateSlug } from "../../chat/slugify";
import { DEFAULT_SKILLS } from "../config";
import { customSkills } from "../db";

/** Skills one refusal names. */
const NAMED_SKILLS_LIMIT = 8;
const OWN_SKILLS_LIMIT = 500;

/** Skill ids this user owns, and built-in ones the user's role may run. */
async function runnableSkillIds(
  user: JwtPayloadType,
): Promise<{ own: string[]; builtIn: string[] }> {
  const own = user.isPublic
    ? []
    : (
        await db
          .select({ slug: customSkills.slug })
          .from(customSkills)
          .where(eq(customSkills.userId, user.id))
          .limit(OWN_SKILLS_LIMIT)
      )
        .map(({ slug }) => slug)
        .filter(Boolean);
  const roles = user.isPublic ? [UserPermissionRole.PUBLIC] : user.roles;
  const builtIn = DEFAULT_SKILLS.filter(
    ({ userRole }) =>
      !userRole || roles.some((role) => userRole.some((r) => r === role)),
  ).map(({ id }) => id);
  return { own, builtIn };
}

/**
 * The skill a shown name stands for ("Contract Reviewer" is
 * contract-reviewer). Only the user's own and built-in skills count: a guessed
 * name never reaches somebody else's skill.
 */
export async function skillIdForName(
  name: string,
  user: JwtPayloadType,
): Promise<string | null> {
  const slug = generateSlug(name);
  if (!slug || slug === name) {
    return null;
  }
  const { own, builtIn } = await runnableSkillIds(user);
  return [...own, ...builtIn].includes(slug) ? slug : null;
}

/**
 * Skill ids to name when a requested one does not exist: the closest first,
 * then the user's own, then built-in ones.
 */
export async function skillNamesFor(
  requested: string,
  user: JwtPayloadType,
): Promise<string[]> {
  const { own, builtIn } = await runnableSkillIds(user);
  return [
    ...new Set([
      ...closestNames(requested, [...own, ...builtIn]),
      ...own.slice(0, NAMED_SKILLS_LIMIT / 2),
      ...builtIn,
    ]),
  ].slice(0, NAMED_SKILLS_LIMIT);
}
