import "server-only";

import { join } from "node:path";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { openCollectionSummary } from "next-vibe/dataflow/dashboard/collection-summary";
import {
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";

import { imagePushEnv } from "../../../image-push/env";
import { loadHaDeployConfig } from "../../../image-push/ha-config";
import { readRunningNode } from "../../../image-push/remote";
import { execOpsCommand } from "../../source-reader";
import { runningNodeSchema } from "../schema";
import { readDeployActivity } from "./activity";
import endpoints, {
  DEPLOY_STATUS_ALIAS,
  type DeployStatusRequest,
  type DeployStatusResponse,
} from "./definition";
import type { scopedTranslation } from "./i18n";
import type { DeployStatus } from "./schema";
import { readSavedSmoke } from "./smoke";

export async function readDeployStatus(
  logger: EndpointLogger,
  signal: AbortSignal,
): Promise<ResponseType<DeployStatus>> {
  async function git(args: string[]): Promise<string | null> {
    return execOpsCommand("git", args, { signal })
      .then(({ stdout }) => stdout.trim())
      .catch(() => null);
  }

  const [root, revision] = await Promise.all([
    git(["rev-parse", "--show-toplevel"]),
    git(["rev-parse", "HEAD"]),
  ]);
  const parsed = healthRevisionSchema.safeParse(revision);
  const head = parsed.success ? parsed.data : null;

  const activityPromise = root ? readDeployActivity(root, signal) : null;
  const primaryScript = imagePushEnv.SSH_DEPLOY_SCRIPT;
  const secondaryScript = imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT;
  const config =
    root && primaryScript && secondaryScript
      ? loadHaDeployConfig(root, {
          primaryScript,
          secondaryScript,
          secondaryTag: imagePushEnv.SSH_SERVER2_IMAGE_TAG,
        })
      : null;

  async function readNode(
    edge: "s1" | "s2",
  ): Promise<DeployStatus["nodes"]["s1"]> {
    if (!config?.ok) {
      return null;
    }
    try {
      const result = runningNodeSchema.safeParse(
        await readRunningNode(edge, config.config[edge]),
      );
      if (!result.success) {
        return null;
      }
      const node = result.data;
      const ahead =
        head &&
        (await git(["rev-list", "--count", `${node.revision}..${head}`]));
      return {
        ...node,
        commitsPending: ahead && /^\d+$/u.test(ahead) ? Number(ahead) : null,
      };
    } catch {
      logger.warn("Could not read the running node revision", { edge });
      return null;
    }
  }

  const [s1, s2, activity] = await Promise.all([
    readNode("s1"),
    readNode("s2"),
    activityPromise,
  ]);
  const nodes = { s1, s2 };
  const directory = root && join(root, ".tmp", "ops-deploy");
  const [s1Smoke, s2Smoke] = await Promise.all([
    directory ? readSavedSmoke(directory, "s1", s1) : null,
    directory ? readSavedSmoke(directory, "s2", s2) : null,
  ]);

  return success({
    head,
    nodes,
    activity: activity ?? { stage: "unavailable", target: null },
    smoke: { s1: s1Smoke, s2: s2Smoke },
  });
}

export function openDeployStatus(
  data: DeployStatusRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  signal: AbortSignal,
): Promise<ResponseType<DeployStatusResponse>> {
  return openCollectionSummary({
    read: () => readDeployStatus(logger, signal),
    responseSchema: endpoints.GET.responseSchema,
    request: data,
    alias: DEPLOY_STATUS_ALIAS,
    title: t("title"),
    actor,
    companyId: () => null,
    canShare: true,
    logger,
    result: ({ nodes, smoke }) => ({
      kind: "records",
      columns: [
        textColumn("node", t("nodes")),
        textColumn("revision", t("revision")),
        numberColumn("pending", t("pending")),
        statusColumn("smoke", t("smoke")),
        numberColumn("passed", t("passed")),
        numberColumn("failed", t("failed")),
        textColumn("checked", t("checked")),
      ],
      rows: (["s1", "s2"] as const).map((id) => {
        const node = nodes[id];
        const report = smoke[id];
        return {
          key: id,
          cells: {
            node: t(id),
            revision: node?.revision ?? t("unavailable"),
            pending: node?.commitsPending ?? null,
            smoke: report
              ? t(report.ok ? "passed" : "failed")
              : t("unavailable"),
            passed: report?.passed ?? null,
            failed: report?.failed ?? null,
            checked: report?.checkedAt ?? null,
          },
          tone: report ? (report.ok ? "good" : "critical") : "quiet",
        };
      }),
      filteredTotal: 2,
      nextCursor: null,
    }),
  });
}
