import "server-only";

/** Used only by cortex-pin-backfill, which is being removed (T-243). No writer pins by name. */
import { and, eq, sql } from "drizzle-orm";

import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";

/** Live, unarchived files whose frontmatter does not say pinned or not. */
export const needsDefaultPin = and(
  eq(cortexNodes.nodeType, CortexNodeType.FILE),
  eq(cortexNodes.isDeleted, false),
  sql`NOT jsonb_exists(${cortexNodes.frontmatter}, 'pinned')`,
  sql`NOT (${cortexNodes.frontmatter} @> '{"archived":true}'::jsonb OR ${cortexNodes.frontmatter} @> '{"isArchived":true}'::jsonb)`,
);

export const PINNED_FRONTMATTER = sql`${cortexNodes.frontmatter} || '{"pinned":true}'::jsonb`;

export const STANDING_RULES_PATH_PATTERN =
  "^/memories/(context/)?(preferences|constraints|([a-z0-9]+[-_])*rules?)[.]md$";
