import "server-only";

import agentUsage from "next-vibe/agent/ai-providers/usage/definition";
import { tools as agentUsageTools } from "next-vibe/agent/ai-providers/usage/route";
import { QuotaProvider } from "next-vibe/agent/ai-stream/providers/native-agent/quota/schema";
import { AgentStatus } from "next-vibe/agent/ai-stream/run/enum";
import agentList from "next-vibe/agent/ai-stream/run/list/definition";
import { tools as agentListTools } from "next-vibe/agent/ai-stream/run/list/route";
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
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import health from "next-vibe/platforms/web/health/definition";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { z } from "zod";

import { TaskInbox } from "@/projects/enum";
import projectTasks from "@/projects/task/list/definition";

import { imagePushEnv } from "../image-push/env";
import { readHosterNotices } from "../image-push/hoster-gate";
import type { OperationsRequest, OperationsResponse } from "./definition";
import errorCounts from "./errors/definition";
import { opsErrorCountsSchema } from "./errors/schema";
import {
  operationsAgentListSchema,
  type operationsDeploySchema,
  operationsQuotaSchema,
  operationsTaskListSchema,
} from "./schema";
import {
  execOpsCommand,
  parseOpsSource,
  readOpsCommand,
  type SourceResult,
} from "./source-reader";

const healthInput = {
  detailed: false,
  includeDatabase: false,
  includeTasks: false,
  includeSystem: false,
};

const liveHealthSchema = z.object({
  revision: healthRevisionSchema.optional(),
  uptime: z.number().nonnegative(),
  timestamp: z.union([z.string().datetime({ offset: true }), z.date()]),
});

const hourMs = 60 * 60 * 1000;
const heartbeatMs = 3 * hourMs;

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

export function recentAgents(
  value: z.infer<typeof operationsAgentListSchema>,
  now: number,
): z.infer<typeof operationsAgentListSchema> {
  const finishedSince = now - heartbeatMs;
  const agents = value.agents
    .filter(
      ({ status, finishedAt }) =>
        status === AgentStatus.RUNNING ||
        (finishedAt !== undefined && Date.parse(finishedAt) >= finishedSince),
    )
    .toSorted((left, right) => {
      const leftRunning = left.status === AgentStatus.RUNNING;
      const rightRunning = right.status === AgentStatus.RUNNING;
      return (
        Number(rightRunning) - Number(leftRunning) ||
        (right.finishedAt ?? "").localeCompare(left.finishedAt ?? "")
      );
    });
  return { agents };
}

async function git(args: string[], signal: AbortSignal): Promise<string> {
  const { stdout } = await execOpsCommand("git", args, { signal });
  return stdout.trim();
}

async function readDeploy(
  operation: Promise<SourceResult<z.infer<typeof liveHealthSchema>>>,
  signal: AbortSignal,
  logger: EndpointLogger,
): Promise<SourceResult<z.infer<typeof operationsDeploySchema>>> {
  const live = await operation;
  if ("error" in live) {
    return live;
  }
  const deployed = live.data.revision;
  if (!deployed) {
    return { error: "live_revision_missing" };
  }
  try {
    const head = await git(["rev-parse", "HEAD"], signal);
    const startedAt = new Date(
      new Date(live.data.timestamp).getTime() - live.data.uptime,
    ).toISOString();
    let commitsAhead = null;
    try {
      await git(["cat-file", "-e", `${deployed}^{commit}`], signal);
      const count = await git(
        ["rev-list", "--count", `${deployed}..${head}`],
        signal,
      );
      commitsAhead = z.coerce.number().int().nonnegative().parse(count);
    } catch (error) {
      logger.warn("Could not compare the live deployment to HEAD", {
        revision: deployed,
        error: parseError(error),
      });
    }
    return { data: { head, deployed, commitsAhead, startedAt } };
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
  const now = Date.now();
  const configuredInstance = imagePushEnv.VIBE_OPS_SOURCE_INSTANCE;
  const instance = request.sourceInstance ?? configuredInstance ?? null;
  const { logger, toolExecutionContext } = context;
  const { abortSignal } = toolExecutionContext;
  const localInstance = await RemoteConnectionRepository.getLocalInstanceId(
    context.user.id,
  ).catch((error: Error) => {
    logger.warn("Could not resolve the local operations instance", {
      error: parseError(error),
    });
    return null;
  });
  const useConfiguredConnection =
    instance === configuredInstance &&
    !toolExecutionContext.remoteHttpDispatch &&
    !toolExecutionContext.remoteOriginInstanceId &&
    !toolExecutionContext.relayReceiver;
  const hermesCli = useConfiguredConnection
    ? imagePushEnv.VIBE_OPS_HERMES_CLI
    : undefined;
  const errorReader = useConfiguredConnection
    ? imagePushEnv.VIBE_OPS_ERROR_COUNT_READER
    : undefined;
  const taskInput = { inbox: TaskInbox.OPEN, pageSize: 20 };

  async function read<S extends z.ZodType>(
    operation: Promise<ResponseType<z.input<S>>>,
    schema: S,
  ): Promise<SourceResult<z.output<S>>> {
    const result = await operation;
    return result.success
      ? parseOpsSource(result.data, schema, logger)
      : { error: result.errorType.errorKey };
  }

  function throughHermes<S extends z.ZodType>(
    alias: string,
    args: string[],
    schema: S,
  ): Promise<SourceResult<z.output<S>>> {
    if (!hermesCli || !instance) {
      return Promise.resolve({ error: "source_instance_unconfigured" });
    }
    return readOpsCommand(
      hermesCli,
      ["--hermes", `--remote=${instance}`, alias, ...args, "-o", "json"],
      schema,
      logger,
      abortSignal,
      "json",
    );
  }

  function quotaSnapshot(
    refresh: boolean,
  ): Promise<SourceResult<z.infer<typeof operationsQuotaSchema>>> {
    return read(
      runEndpoint({
        ...context,
        definition: agentUsage.POST,
        handler: agentUsageTools.POST,
        input: { refresh },
      }),
      operationsQuotaSchema,
    );
  }

  async function readQuota(): Promise<
    SourceResult<z.infer<typeof operationsQuotaSchema>>
  > {
    const cached = await quotaSnapshot(request.refreshQuota === true);
    if (request.refreshQuota !== undefined || "error" in cached) {
      return cached;
    }
    const staleAntigravity = cached.data.providers.some(
      ({ provider, snapshotAgeHours }) =>
        (provider === QuotaProvider.ANTIGRAVITY_GOOGLE ||
          provider === QuotaProvider.ANTIGRAVITY_CLAUDE) &&
        snapshotAgeHours !== null &&
        snapshotAgeHours >= 2,
    );
    return staleAntigravity ? quotaSnapshot(true) : cached;
  }

  const [tasks, agents, quota, errors, deploy, hoster] = await Promise.all([
    hermesCli
      ? throughHermes(
          "projects-tasks",
          [`--inbox=${taskInput.inbox}`, `--pageSize=${taskInput.pageSize}`],
          operationsTaskListSchema,
        )
      : instance
        ? read(
            runEndpointRemote({
              ...context,
              definition: projectTasks.GET,
              instanceId: instance,
              input: taskInput,
            }),
            operationsTaskListSchema,
          )
        : { error: "source_instance_unconfigured" },
    read(
      runEndpoint({
        ...context,
        definition: agentList.POST,
        handler: agentListTools.POST,
        input: {},
      }),
      operationsAgentListSchema,
    ),
    readQuota(),
    errorReader
      ? readOpsCommand(
          errorReader,
          [
            "SELECT count(*), count(*) FILTER (WHERE last_seen > (now() AT TIME ZONE 'UTC') - interval '1 hour') FROM error_logs WHERE NOT resolved",
          ],
          opsErrorCountsSchema,
          logger,
          abortSignal,
          "counts",
        )
      : hermesCli
        ? throughHermes("ops-error-counts", [], opsErrorCountsSchema)
        : instance
          ? read(
              runEndpointRemote({
                ...context,
                definition: errorCounts.GET,
                input: {},
                instanceId: instance,
              }),
              opsErrorCountsSchema,
            )
          : { error: "source_instance_unconfigured" },
    readDeploy(
      hermesCli
        ? throughHermes(
            "health",
            [
              "--includeDatabase=false",
              "--includeTasks=false",
              "--includeSystem=false",
            ],
            liveHealthSchema,
          )
        : instance
          ? read(
              runEndpointRemote({
                ...context,
                definition: health.GET,
                instanceId: instance,
                input: healthInput,
              }),
              liveHealthSchema,
            )
          : Promise.resolve({ error: "source_instance_unconfigured" }),
      abortSignal,
      logger,
    ),
    readHosterNotices(now),
  ]);

  return success({
    snapshot: {
      capturedAt: new Date(now).toISOString(),
      instance,
      localInstance,
      errorSource: errorReader ? "readOnlyQuery" : "endpoint",
      tasks:
        "data" in tasks ? { data: prioritizeProjectTasks(tasks.data) } : tasks,
      agents:
        "data" in agents ? { data: recentAgents(agents.data, now) } : agents,
      quota,
      errors,
      deploy,
      ...(hoster ? { hoster } : {}),
    },
  });
}
