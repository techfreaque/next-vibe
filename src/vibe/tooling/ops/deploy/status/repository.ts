import "server-only";

import { join } from "node:path";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";

import { imagePushEnv } from "../../../image-push/env";
import { loadHaDeployConfig } from "../../../image-push/ha-config";
import { ImagePushRepository } from "../../../image-push/repository";
import { execOpsCommand } from "../../source-reader";
import { runningNodeSchema, type TestRun } from "../schema";
import { connectGitHub, readTestRun } from "../test-run";
import { readDeployActivity } from "./activity";
import type { DeployStatus } from "./schema";
import { readLegacySmoke, readSavedSmoke } from "./smoke";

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
        await ImagePushRepository.readRunningNode(edge, config.config[edge]),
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

  async function readActivity(): Promise<
    Pick<DeployStatus, "activity" | "testRun">
  > {
    const { testRunId, ...activity } = (await activityPromise) ?? {
      stage: "unavailable" as const,
      target: null,
    };
    let testRun: TestRun | null = null;
    if (root && testRunId) {
      testRun = await readTestRun(connectGitHub(root, signal), testRunId).catch(
        () => {
          logger.warn("Could not read the GitHub test run of the release", {
            testRunId,
          });
          return null;
        },
      );
    }
    return { activity, testRun };
  }

  const [s1, s2, { activity, testRun }] = await Promise.all([
    readNode("s1"),
    readNode("s2"),
    readActivity(),
  ]);
  const nodes = { s1, s2 };
  const directory = root && join(root, ".tmp", "ops-deploy");
  const [s1Smoke, s2Smoke, combined] = await Promise.all([
    directory ? readSavedSmoke(directory, "s1", s1) : null,
    directory ? readSavedSmoke(directory, "s2", s2) : null,
    root ? readLegacySmoke(root, nodes) : null,
  ]);

  return success({
    head,
    nodes,
    activity,
    testRun,
    smoke: { s1: s1Smoke, s2: s2Smoke, combined },
  });
}
