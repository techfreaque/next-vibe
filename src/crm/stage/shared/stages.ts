/**
 * Pipeline stages on the server: create the default ones, list the active
 * ones and name them in the viewer's locale.
 */

import "server-only";

import { and, asc, count, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { type CrmStage, crmStages } from "../../db";
import type { CrmT } from "../../i18n";

/** Default pipeline: translation key, probability, won stage. */
export const DEFAULT_STAGES = [
  { nameKey: "stages.new", probability: 10, isWonStage: false },
  { nameKey: "stages.qualified", probability: 25, isWonStage: false },
  { nameKey: "stages.proposal", probability: 50, isWonStage: false },
  { nameKey: "stages.negotiation", probability: 75, isWonStage: false },
  { nameKey: "stages.won", probability: 100, isWonStage: true },
] as const;

type DefaultStageKey = (typeof DEFAULT_STAGES)[number]["nameKey"];

function isDefaultStageKey(key: string): key is DefaultStageKey {
  return DEFAULT_STAGES.some((stage) => stage.nameKey === key);
}

/** Stage name in the viewer's locale: the translated key, else the name. */
export function stageDisplayName(
  stage: Pick<CrmStage, "name" | "nameKey">,
  t: CrmT,
): string {
  if (stage.nameKey && isDefaultStageKey(stage.nameKey)) {
    return t(stage.nameKey);
  }
  return stage.name ?? stage.nameKey ?? "";
}

/**
 * Create the default stages for a company that has never had any. Locks the
 * company row so two first requests create them once.
 */
export async function ensureDefaultStages(companyId: string): Promise<void> {
  const [existing] = await db
    .select({ value: count() })
    .from(crmStages)
    .where(eq(crmStages.companyId, companyId));
  if ((existing?.value ?? 0) > 0) {
    return;
  }
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from companies where id = ${companyId} for update`,
    );
    const [again] = await tx
      .select({ value: count() })
      .from(crmStages)
      .where(eq(crmStages.companyId, companyId));
    if ((again?.value ?? 0) > 0) {
      return;
    }
    await tx.insert(crmStages).values(
      DEFAULT_STAGES.map((stage, index) => ({
        companyId,
        nameKey: stage.nameKey,
        sequence: (index + 1) * 10,
        probability: stage.probability,
        isWonStage: stage.isWonStage,
      })),
    );
  });
}

/** Active stages of a company in pipeline order. */
export async function activeStages(
  client: Pick<typeof db, "select">,
  companyId: string,
): Promise<CrmStage[]> {
  return client
    .select()
    .from(crmStages)
    .where(
      and(eq(crmStages.companyId, companyId), eq(crmStages.isActive, true)),
    )
    .orderBy(asc(crmStages.sequence), asc(crmStages.createdAt));
}

/** An active stage by its id, or by its name as the viewer reads it. */
export async function findStage(
  client: Pick<typeof db, "select">,
  companyId: string,
  idOrName: string,
  t: CrmT,
): Promise<CrmStage | undefined> {
  const stages = await activeStages(client, companyId);
  const wanted = idOrName.toLocaleLowerCase();
  return (
    stages.find((stage) => stage.id === idOrName) ??
    stages.find(
      (stage) => stageDisplayName(stage, t).toLocaleLowerCase() === wanted,
    )
  );
}
