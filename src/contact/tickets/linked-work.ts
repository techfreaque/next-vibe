import "server-only";

import { and, sql } from "drizzle-orm";

import { projectTasks } from "@/projects/db";
import { ProjectTaskStatus } from "@/projects/enum";

import { contacts } from "../db";

/** A missing or still-open task cannot prove that the linked work shipped. */
export const linkedTicketWorkDone = and(
  sql`cardinality(${contacts.feedbackTaskIds}) > 0`,
  sql`NOT EXISTS (
    SELECT 1 FROM unnest(${contacts.feedbackTaskIds}) AS linked(task_id)
    LEFT JOIN ${projectTasks} ON ${projectTasks.id} = linked.task_id
    WHERE ${projectTasks.status} IS DISTINCT FROM ${ProjectTaskStatus.DONE}
  )`,
);
