/**
 * Task activity on a real database: who acted (person or named agent), the
 * activity log, the "New from people" inbox, tags, links, the open filter,
 * per-stage counts, and a comment that moves the task in the same step.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  ProjectsScope,
  ProjectTaskStatus,
  TaskActivityKind,
  TaskInbox,
} from "../enum";
import projectCreate from "../project/create/definition";
import projectList from "../project/list/definition";
import taskComment from "../task/[taskId]/comment/definition";
import taskGet from "../task/[taskId]/get/definition";
import taskMove from "../task/[taskId]/move/definition";
import taskUpdate from "../task/[taskId]/update/definition";
import taskCreate from "../task/create/definition";
import taskList, { type TaskListResponseOutput } from "../task/list/definition";
import { createProjectsCompany, deleteProjectsCompany } from "./fixture";

const TIMEOUT = 60_000;
const AGENT = "Ops agent";

describe("task activity", () => {
  let owner: JwtPrivatePayloadType;
  let companyId = "";
  let projectId = "";
  let personTaskId = "";
  let agentTaskId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const created = await createProjectsCompany({
      ownerUserId: owner.id,
      name: `Task activity ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    companyId = created.companyId;
    cleanups.push(() => deleteProjectsCompany(created.companyId));
    const project = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectCreate.POST,
      data: { companyId, name: "Operations" },
      user: owner,
    });
    expect(project.success).toBe(true);
    projectId = project.success ? project.data.project.id : "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const list = (data: {
    inbox?: (typeof TaskInbox)[keyof typeof TaskInbox];
    tag?: string;
    status?: (typeof ProjectTaskStatus)[keyof typeof ProjectTaskStatus];
    activitySince?: Date;
  }): Promise<ResponseType<TaskListResponseOutput>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: taskList.GET,
      data: {
        companyId,
        scope: ProjectsScope.ALL,
        page: 1,
        pageSize: 50,
        ...data,
      },
      user: owner,
    });

  it(
    "logs who created a task; only people land in New from people",
    async () => {
      const person = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: {
          projectId,
          title: "Check the bank import",
          tags: ["#ERP", "erp", " finance "],
          links: ["Ticket | T-42", "https://example.com/bank", ""],
        },
        user: owner,
      });
      expect(person.success).toBe(true);
      personTaskId = person.success ? person.data.task.id : "";

      const agent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: {
          projectId,
          title: "Rotate the backups",
          status: ProjectTaskStatus.BACKLOG,
          tags: ["infra"],
          agent: AGENT,
        },
        user: owner,
      });
      expect(agent.success).toBe(true);
      agentTaskId = agent.success ? agent.data.task.id : "";

      const inbox = await list({ inbox: TaskInbox.NEW_FROM_PEOPLE });
      expect(inbox.success && inbox.data.tasks.map((task) => task.id)).toEqual([
        personTaskId,
      ]);

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskGet.GET,
        urlPathParams: { taskId: personTaskId },
        user: owner,
      });
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      expect(record.data.tags).toEqual(["ERP", "finance"]);
      expect(record.data.links).toEqual([
        { target: "T-42", label: "Ticket" },
        { target: "https://example.com/bank", label: null },
      ]);
      expect(record.data.newFromPeople).toBe(true);
      expect(record.data.activities.map((entry) => entry.kind)).toEqual([
        TaskActivityKind.CREATED,
      ]);
    },
    TIMEOUT,
  );

  it(
    "an agent comment that moves the task answers the person",
    async () => {
      const since = new Date();
      const comment = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskComment.POST,
        urlPathParams: { taskId: personTaskId },
        data: {
          body: "Imported **12** lines.",
          status: ProjectTaskStatus.WAITING_DECISION,
          agent: AGENT,
        },
        user: owner,
      });
      expect(comment.success).toBe(true);
      expect(comment.success && comment.data.task.status).toBe(
        ProjectTaskStatus.WAITING_DECISION,
      );

      const inbox = await list({ inbox: TaskInbox.NEW_FROM_PEOPLE });
      expect(inbox.success && inbox.data.tasks).toEqual([]);

      const changed = await list({ activitySince: since });
      expect(
        changed.success && changed.data.tasks.map((task) => task.id),
      ).toEqual([personTaskId]);

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskGet.GET,
        urlPathParams: { taskId: personTaskId },
        user: owner,
      });
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      const [latest, move] = record.data.activities;
      expect(latest?.kind).toBe(TaskActivityKind.COMMENT);
      expect(latest?.body).toBe("Imported **12** lines.");
      expect(latest?.authorAgent).toBe(AGENT);
      expect(move?.kind).toBe(TaskActivityKind.STATUS);
      expect(move?.fromStatus).toBe(ProjectTaskStatus.TODO);
      expect(move?.toStatus).toBe(ProjectTaskStatus.WAITING_DECISION);
    },
    TIMEOUT,
  );

  it(
    "a person reply and a person edit put the task back in the inbox",
    async () => {
      const reply = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskComment.POST,
        urlPathParams: { taskId: personTaskId },
        data: { body: "Book the two unclear lines as private." },
        user: owner,
      });
      expect(reply.success).toBe(true);

      const edit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskUpdate.PATCH,
        urlPathParams: { taskId: agentTaskId },
        data: { assigneeLabel: "Backup bot", tags: ["infra", "weekly"] },
        user: owner,
      });
      expect(edit.success).toBe(true);

      const inbox = await list({ inbox: TaskInbox.NEW_FROM_PEOPLE });
      expect(
        inbox.success && inbox.data.tasks.map((task) => task.id).toSorted(),
      ).toEqual([personTaskId, agentTaskId].toSorted());

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskGet.GET,
        urlPathParams: { taskId: agentTaskId },
        user: owner,
      });
      expect(record.success && record.data.assigneeName).toBe("Backup bot");
      expect(
        record.success &&
          record.data.activities.find(
            (entry) => entry.kind === TaskActivityKind.UPDATED,
          )?.changedFields,
      ).toEqual(["assigneeLabel", "tags"]);
    },
    TIMEOUT,
  );

  it(
    "filters by tag and open stages, and counts every stage",
    async () => {
      const done = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskMove.POST,
        urlPathParams: { taskId: agentTaskId },
        data: { status: ProjectTaskStatus.DONE, agent: AGENT },
        user: owner,
      });
      expect(done.success).toBe(true);

      const tagged = await list({ tag: "#erp" });
      expect(
        tagged.success && tagged.data.tasks.map((task) => task.id),
      ).toEqual([personTaskId]);

      const open = await list({ inbox: TaskInbox.OPEN });
      expect(open.success && open.data.tasks.map((task) => task.id)).toEqual([
        personTaskId,
      ]);

      const waiting = await list({
        status: ProjectTaskStatus.WAITING_DECISION,
      });
      expect(waiting.success).toBe(true);
      if (!waiting.success) {
        return;
      }
      expect(waiting.data.total).toBe(1);
      expect(waiting.data.statusCounts).toEqual({
        [ProjectTaskStatus.WAITING_DECISION]: 1,
        [ProjectTaskStatus.DONE]: 1,
      });
    },
    TIMEOUT,
  );

  it(
    "finds only past-due unfinished tasks across projects",
    async () => {
      const tasks = [
        { title: "Late open task", deadline: new Date("2000-01-03"), status: ProjectTaskStatus.TODO },
        { title: "Late task under review", deadline: new Date("2000-01-01"), status: ProjectTaskStatus.REVIEW },
        { title: "Completed task", deadline: new Date("2000-01-01"), status: ProjectTaskStatus.DONE },
        { title: "Cancelled task", deadline: new Date("2000-01-01"), status: ProjectTaskStatus.CANCELLED },
        { title: "Future task", deadline: new Date("2099-01-01"), status: ProjectTaskStatus.TODO },
      ];
      for (const task of tasks) {
        const created = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskCreate.POST,
          data: { projectId, ...task },
          user: owner,
        });
        expect(created.success).toBe(true);
      }
      const pastProject = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: { companyId, name: "Past project", endDate: new Date("2000-01-02") },
        user: owner,
      });
      expect(pastProject.success).toBe(true);
      if (!pastProject.success) {
        return;
      }
      const inherited = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: { projectId: pastProject.data.project.id, title: "Uses project deadline" },
        user: owner,
      });
      expect(inherited.success).toBe(true);
      if (inherited.success) {
        const inheritedDetail = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskGet.GET,
          urlPathParams: { taskId: inherited.data.task.id },
          user: owner,
        });
        expect(inheritedDetail.success && inheritedDetail.data).toMatchObject({
          deadline: null,
          dueDate: "2000-01-02",
          overdue: true,
        });
      }
      const overdueProjects = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectList.GET,
        data: { companyId, onlyOverdue: true, scope: ProjectsScope.ALL, page: 1, pageSize: 50 },
        user: owner,
      });
      expect(overdueProjects.success && overdueProjects.data.projects).toMatchObject([
        { id: pastProject.data.project.id, overdue: true },
      ]);
      const overdue = await list({ inbox: TaskInbox.OVERDUE });
      expect(overdue.success && overdue.data.tasks).toMatchObject([
        { title: "Late task under review", overdue: true },
        { title: "Uses project deadline", deadline: null, dueDate: "2000-01-02", overdue: true },
        { title: "Late open task", overdue: true },
      ]);
    },
    TIMEOUT,
  );

  it(
    "rejects an automation write after a person changes the reviewed task",
    async () => {
      const read = () =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskGet.GET,
          urlPathParams: { taskId: personTaskId },
          user: owner,
        });
      const reviewed = await read();
      expect(reviewed.success).toBe(true);
      if (!reviewed.success) {
        return;
      }

      const person = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskComment.POST,
        urlPathParams: { taskId: personTaskId },
        data: {
          body: "Review before closing.",
          status: ProjectTaskStatus.TODO,
        },
        user: owner,
      });
      expect(person.success).toBe(true);

      const update = (expectedUpdatedAt: string, title: string) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskUpdate.PATCH,
          urlPathParams: { taskId: personTaskId },
          data: { title, expectedUpdatedAt, agent: AGENT },
          user: owner,
        });
      const stale = await update(
        reviewed.data.updatedAt,
        "Old automated title",
      );
      expect(!stale.success && stale.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const current = await read();
      expect(current.success && current.data.status).toBe(
        ProjectTaskStatus.TODO,
      );
      if (!current.success) {
        return;
      }
      expect(current.data.title).toBe(reviewed.data.title);
      expect(current.data.activities[0]?.body).toBe("Review before closing.");

      const concurrent = await Promise.all([
        update(current.data.updatedAt, "First proposal"),
        update(current.data.updatedAt, "Second proposal"),
      ]);
      expect(concurrent.filter((result) => result.success)).toHaveLength(1);
      expect(concurrent.find((result) => !result.success)?.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );
});
