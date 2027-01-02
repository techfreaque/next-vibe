import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { projects } from "../db";

/** The project, only if it is this company's: what a quote or order may link. */
export async function companyProject(
  executor: Pick<typeof db, "select">,
  projectId: string,
  companyId: string,
): Promise<{ id: string; name: string } | null> {
  const [project] = await executor
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.companyId, companyId)))
    .limit(1);
  return project ?? null;
}
