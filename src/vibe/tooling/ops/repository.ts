import "server-only";

import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

import { AgentStatus } from "next-vibe/agent/coding-agent/enum";
import agentList from "next-vibe/agent/coding-agent/list/definition";
import { tools as agentListTools } from "next-vibe/agent/coding-agent/list/route";
import agentUsage from "next-vibe/agent/coding-agent/usage/definition";
import { tools as agentUsageTools } from "next-vibe/agent/coding-agent/usage/route";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import { runEndpointRemote } from "next-vibe/execute-tool/repository/run-endpoint-remote";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { TaskInbox } from "@/projects/enum";
import projectTasks from "@/projects/task/list/definition";
import { tools as projectTaskTools } from "@/projects/task/list/route";

import { imagePushEnv } from "../image-push/env";
import type { OperationsRequest, OperationsResponse } from "./definition";
import errorCounts from "./errors/definition";
import { tools as errorCountTools } from "./errors/route";
import { opsErrorCountsSchema } from "./errors/schema";
import type { operationsDeploySchema } from "./schema";
import {
  operationsAgentListSchema,
  operationsQuotaSchema,
  operationsTaskListSchema,
} from "./schema";

const execGit = promisify(execFile);
const commitSha = z.string().regex(/^(?:[a-f0-9]{7,40}|[a-f0-9]{64})$/u);
const countSchema = z.number().int().nonnegative();

export function prioritizeProjectTasks(
  value: z.infer<typeof operationsTaskListSchema>,
): z.infer<typeof operationsTaskListSchema> {
  return {
    ...value,
    tasks: value.tasks.toSorted(
      (left, right) =>
        Number(right.newFromPeople) - Number(left.newFromPeople) ||
        right.lastActivityAt.localeCompare(left.lastActivityAt) ||
        left.id.localeCompare(right.id),
    ),
  };
}

async function git(args: string[], signal: AbortSignal): Promise<string> {
  const { stdout } = await execGit("git", args, { signal });
  return stdout.trim();
}

async function readDeploy(
  signal: AbortSignal,
  logger: EndpointLogger,
): Promise<
  { data: z.infer<typeof operationsDeploySchema> } | { error: string }
> {
  try {
    const head = await git(["rev-parse", "HEAD"], signal);
    const marker = imagePushEnv.VIBE_OPS_DEPLOY_MARKER;
    if (!marker) {
      return { data: { head, deployed: null, commitsAhead: null } };
    }
    const candidate = commitSha.safeParse(
      (await readFile(marker, { encoding: "utf8", signal })).trim(),
    );
    if (!candidate.success) {
      return { error: "invalid_deploy_marker" };
    }
    const deployed = await git(
      ["rev-parse", "--verify", `${candidate.data}^{commit}`],
      signal,
    );
    await git(["merge-base", "--is-ancestor", deployed, head], signal);
    const commitsAhead = countSchema.parse(
      Number(
        await git(["rev-list", "--count", `${deployed}..${head}`], signal),
      ),
    );
    return { data: { head, deployed, commitsAhead } };
  } catch (error) {
    logger.warn("Could not read operations deployment state", {
      error: parseError(error),
    });
    return { error: "deploy_state_unavailable" };
  }
}

type Context = {
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  platform: Platform;
  toolExecutionContext: ToolExecutionContext;
};

export async function readOperationsSnapshot(
  request: OperationsRequest,
  context: Context,
): Promise<ResponseType<OperationsResponse>> {
  const capturedAt = new Date().toISOString();
  const instance = request.sourceInstance ?? null;
  const taskInput = { inbox: TaskInbox.OPEN, pageSize: 20 };

  async function read<S extends z.ZodType>(
    operation: Promise<ResponseType<z.input<S>>>,
    schema: S,
  ): Promise<{ data: z.output<S> } | { error: string }> {
    const result = await operation;
    if (!result.success) {
      return { error: result.errorType.errorKey };
    }
    const parsed = schema.safeParse(result.data);
    if (!parsed.success) {
      context.logger.warn("Operations source returned an invalid response", {
        issues: parsed.error.issues.map(({ path, code }) => ({
          path: path.map(String),
          code,
        })),
      });
      return { error: "invalid_source_response" };
    }
    return { data: parsed.data };
  }

  const [tasks, agents, quota, errors, deploy] = await Promise.all([
    read(
      instance
        ? runEndpointRemote({
            ...context,
            definition: projectTasks.GET,
            instanceId: instance,
            input: taskInput,
          })
        : runEndpoint({
            ...context,
            definition: projectTasks.GET,
            handler: projectTaskTools.GET,
            input: taskInput,
          }),
      operationsTaskListSchema,
    ),
    read(
      runEndpoint({
        ...context,
        definition: agentList.POST,
        handler: agentListTools.POST,
        input: {},
      }),
      operationsAgentListSchema,
    ),
    read(
      runEndpoint({
        ...context,
        definition: agentUsage.POST,
        handler: agentUsageTools.POST,
        input: { refresh: request.refreshQuota },
      }),
      operationsQuotaSchema,
    ),
    read(
      instance
        ? runEndpointRemote({
            ...context,
            definition: errorCounts.GET,
            instanceId: instance,
          })
        : runEndpoint({
            ...context,
            definition: errorCounts.GET,
            handler: errorCountTools.GET,
          }),
      opsErrorCountsSchema,
    ),
    readDeploy(context.toolExecutionContext.abortSignal, context.logger),
  ]);

  return success({
    snapshot: {
      capturedAt,
      instance,
      tasks:
        "data" in tasks ? { data: prioritizeProjectTasks(tasks.data) } : tasks,
      agents:
        "data" in agents
          ? {
              data: {
                agents: agents.data.agents.filter(
                  ({ status }) => status === AgentStatus.RUNNING,
                ),
              },
            }
          : agents,
      quota,
      errors,
      deploy,
    },
  });
}
