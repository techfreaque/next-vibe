import "server-only";

import { and, gte, inArray, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { publicCapEvents } from "./db";

/** People the plan rule answered or stopped between two times, each once. */
export interface PlanPeople {
  /** Started a guaranteed first answer. */
  newAnswered: number;
  /** New, stopped by the hourly brake, the evening share or an empty day, and never answered. */
  newWithoutAnswer: number;
  /** Came back and waited for the day to have room again. */
  returningWaited: number;
  /** Signed up after a pause and started the answer that comes with it. */
  signupAnswered: number;
}

export async function readPlanPeople(
  from: Date,
  until: Date,
): Promise<PlanPeople> {
  const people = db
    .select({
      answered:
        sql<boolean>`bool_or(${publicCapEvents.kind} = 'new-person')`.as(
          "answered",
        ),
      stopped:
        sql<boolean>`bool_or(${inArray(publicCapEvents.kind, ["plan-new-hour", "plan-evening", "global-cap", "single-request"])})`.as(
          "stopped",
        ),
      waited: sql<boolean>`bool_or(${publicCapEvents.kind} = 'plan-room')`.as(
        "waited",
      ),
      signup:
        sql<boolean>`bool_or(${publicCapEvents.kind} = 'signup-answer')`.as(
          "signup",
        ),
    })
    .from(publicCapEvents)
    .where(
      and(
        inArray(publicCapEvents.kind, [
          "new-person",
          "signup-answer",
          "plan-new-hour",
          "plan-evening",
          "plan-room",
          "global-cap",
          "single-request",
        ]),
        gte(publicCapEvents.createdAt, from),
        lt(publicCapEvents.createdAt, until),
      ),
    )
    .groupBy(
      sql`coalesce(${publicCapEvents.leadId}, ${publicCapEvents.ipHash}, ${publicCapEvents.id}::text)`,
    )
    .as("people");
  const [row] = await db
    .select({
      newAnswered: sql<number>`count(*) FILTER (WHERE ${people.answered})::int`,
      newWithoutAnswer: sql<number>`count(*) FILTER (WHERE ${people.stopped} AND NOT ${people.answered})::int`,
      returningWaited: sql<number>`count(*) FILTER (WHERE ${people.waited})::int`,
      signupAnswered: sql<number>`count(*) FILTER (WHERE ${people.signup})::int`,
    })
    .from(people);
  return (
    row ?? {
      newAnswered: 0,
      newWithoutAnswer: 0,
      returningWaited: 0,
      signupAnswered: 0,
    }
  );
}
