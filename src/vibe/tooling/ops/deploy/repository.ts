import "server-only";

import { spawnSync } from "node:child_process";
import { constants } from "node:fs";
import {
  access,
  mkdir,
  open,
  readFile,
  rename,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import imagePush from "../../image-push/definition";
import { imagePushEnv } from "../../image-push/env";
import { loadHaDeployConfig } from "../../image-push/ha-config";
import { ImagePushRepository } from "../../image-push/repository";
import { tools as imagePushTools } from "../../image-push/route";
import { scopedTranslation } from "../i18n";
import { execOpsCommand } from "../source-reader";
import type { ReleaseRequest, ReleaseResponse } from "./definition";
import {
  edgeReportSchema,
  releaseJournalSchema,
  smokeResultSchema,
} from "./schema";

type ReleaseContext = {
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  platform: Platform;
  toolExecutionContext: ToolExecutionContext;
};

type Journal = z.infer<typeof releaseJournalSchema>;
type Report = ReleaseResponse["report"];
type Nodes = NonNullable<Report["nodes"]>;

function blocked(report: Report): ResponseType<ReleaseResponse> {
  return success({ report }, { isErrorResponse: true });
}

export function runningReleaseMatches(revision: string, nodes: Nodes): boolean {
  return nodes.s1?.revision === revision && nodes.s2?.revision === revision;
}

async function writeAtomic(path: string, value: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const pending = `${path}.${process.pid}.pending`;
  await writeFile(pending, value, { mode: 0o600 });
  await rename(pending, path);
}

async function readJournal(path: string): Promise<Journal | null> {
  const raw = await readFile(path, "utf8").catch((error: Error) => {
    if ("code" in error && error.code === "ENOENT") {
      return null;
    }
    return Promise.reject(error);
  });
  return raw === null ? null : releaseJournalSchema.parse(JSON.parse(raw));
}

async function smokeEdge(
  executable: string,
  directory: string,
  edge: "s1" | "s2",
  revision: string,
  signal: AbortSignal,
  logger: EndpointLogger,
): Promise<number> {
  const output = join(directory, `${edge}.json`);
  try {
    await execOpsCommand(
      executable,
      [
        "--edge",
        edge,
        "--out",
        join(directory, edge),
        "--json",
        output,
        "--quiet",
      ],
      { signal, env: { ...process.env, VIBE_OPS_SMOKE_REVISION: revision } },
    );
    const parsed = smokeResultSchema.parse(
      JSON.parse(await readFile(output, "utf8")),
    );
    const locales = new Set(
      parsed.results.map(({ path }) => path.split("/")[1]),
    );
    if (
      parsed.ok &&
      parsed.results.every(({ ok }) => ok) &&
      locales.size >= 2
    ) {
      return parsed.results.length;
    }
  } catch {
    // The smoke runner saves page diagnostics and screenshots to the run directory.
    logger.warn("Release browser verification failed", {
      edge,
      report: output,
    });
  }
  return 0;
}

export async function runRelease(
  request: ReleaseRequest,
  context: ReleaseContext,
): Promise<ResponseType<ReleaseResponse>> {
  const {
    logger,
    locale,
    toolExecutionContext: { abortSignal },
  } = context;
  const { t } = scopedTranslation.scopedT(locale);

  async function push(
    revision: string,
    checkOnly: boolean,
  ): Promise<ResponseType<ReleaseResponse>> {
    const result = await runEndpoint({
      ...context,
      definition: imagePush.POST,
      handler: imagePushTools.POST,
      input: { commit: revision, checkOnly },
    });
    return result.success
      ? success({ report: { revision, status: "checked" } })
      : result;
  }

  try {
    const { stdout } = await execOpsCommand(
      "git",
      [
        "rev-parse",
        "--verify",
        "--end-of-options",
        `${request.commit}^{commit}`,
      ],
      { signal: abortSignal },
    );
    const revision = healthRevisionSchema.parse(stdout.trim());
    if (request.mode === "check") {
      return await push(revision, true);
    }

    const smoke = imagePushEnv.VIBE_OPS_DEPLOY_SMOKE;
    const edgeReport = imagePushEnv.VIBE_OPS_DEPLOY_EDGE_REPORT;
    if (
      !smoke ||
      ((request.mode === "roll" || request.mode === "resume") && !edgeReport) ||
      !imagePushEnv.SSH_SERVER ||
      !imagePushEnv.SSH_SERVER2 ||
      !imagePushEnv.SSH_DEPLOY_SCRIPT ||
      !imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT
    ) {
      return fail({
        message: t("release.configMissing"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const preflight = await Promise.allSettled([
      access(smoke, constants.X_OK),
      ...(edgeReport && request.mode !== "verify"
        ? [access(edgeReport, constants.X_OK)]
        : []),
    ]);
    if (preflight.some(({ status }) => status === "rejected")) {
      return fail({
        message: t("release.configMissing"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const root = (
      await execOpsCommand("git", ["rev-parse", "--show-toplevel"], {
        signal: abortSignal,
      })
    ).stdout.trim();
    const settings = loadHaDeployConfig(root, {
      primaryScript: imagePushEnv.SSH_DEPLOY_SCRIPT,
      secondaryScript: imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
      secondaryTag: imagePushEnv.SSH_SERVER2_IMAGE_TAG,
    });
    if (!settings.ok) {
      logger.error("Could not read release node settings", {
        error: settings.error,
      });
      return fail({
        message: t("release.configMissing"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const { config } = settings;

    async function readNodes(): Promise<Nodes> {
      const [s1, s2] = await Promise.all([
        ImagePushRepository.readRunningNode("s1", config.s1),
        ImagePushRepository.readRunningNode("s2", config.s2),
      ]);
      return { s1, s2 };
    }

    const stateDir = join(root, ".tmp", "ops-deploy");
    await mkdir(stateDir, { recursive: true, mode: 0o700 });
    const lock = await open(join(stateDir, "release.lock"), "a", 0o600);
    try {
      // flock owns the inherited open file description until this process closes it.
      const acquired = spawnSync("flock", ["--nonblock", "3"], {
        stdio: ["ignore", "ignore", "ignore", lock.fd],
      });
      if (acquired.status !== 0) {
        return fail({
          message: t(
            acquired.error ? "release.configMissing" : "release.locked",
          ),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const path = join(stateDir, `${revision}.json`);
      const rolls = request.mode === "roll" || request.mode === "resume";
      let journal = rolls ? await readJournal(path) : null;
      if (request.mode === "resume" && !journal) {
        return fail({
          message: t("release.noCheckpoint"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (journal && journal.revision !== revision) {
        return fail({
          message: t("error"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (request.mode === "roll" && !journal) {
        const gate = await push(revision, true);
        if (!gate.success) {
          return gate;
        }
        journal = { revision, startedAt: new Date().toISOString() };
        await writeAtomic(path, JSON.stringify(journal));
        const result = await push(revision, false);
        if (!result.success) {
          logger.error("Release rollout failed", {
            errorType: result.errorType.errorKey,
          });
          return blocked({
            revision,
            status: "blocked",
            reason: "rollFailed",
            nodes: await readNodes(),
          });
        }
        journal.rolledAt = new Date().toISOString();
        await writeAtomic(path, JSON.stringify(journal));
      }

      const nodes = await readNodes();
      if (!runningReleaseMatches(revision, nodes)) {
        return blocked({
          revision,
          nodes,
          status: "blocked",
          reason:
            journal && !journal.rolledAt ? "interruptedRoll" : "nodeMismatch",
        });
      }

      const directory = join(stateDir, revision, new Date().toISOString());
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const [s1, s2] = await Promise.all([
        smokeEdge(smoke, directory, "s1", revision, abortSignal, logger),
        smokeEdge(smoke, directory, "s2", revision, abortSignal, logger),
      ]);
      const browser = { s1, s2 };
      if (s1 === 0 || s2 === 0) {
        return blocked({
          revision,
          nodes,
          browser,
          status: "blocked",
          reason: "browserFailed",
        });
      }
      const confirmed = await readNodes();
      if (
        !runningReleaseMatches(revision, confirmed) ||
        confirmed.s1?.startedAt !== nodes.s1?.startedAt ||
        confirmed.s2?.startedAt !== nodes.s2?.startedAt
      ) {
        return blocked({
          revision,
          nodes: confirmed,
          browser,
          status: "blocked",
          reason: "nodeMismatch",
        });
      }

      if (!journal || !edgeReport) {
        return success({
          report: { revision, nodes, browser, status: "verified" },
        });
      }
      const verifiedAt = new Date().toISOString();
      let edge;
      try {
        const { stdout: report } = await execOpsCommand(
          edgeReport,
          [journal.startedAt, verifiedAt, "--json"],
          { signal: abortSignal },
        );
        edge = edgeReportSchema.parse(JSON.parse(report));
      } catch {
        logger.warn(
          "Could not read the deployed revision's edge failure report",
          { revision },
        );
        return blocked({
          revision,
          nodes,
          browser,
          status: "blocked",
          reason: "edgeReportFailed",
        });
      }
      const marker = imagePushEnv.VIBE_OPS_DEPLOY_MARKER;
      if (marker) {
        await writeAtomic(resolve(root, marker), `${revision}\n`);
      }
      await writeAtomic(path, JSON.stringify({ ...journal, verifiedAt }));

      return success({
        report: { revision, nodes, browser, edge, status: "complete" },
      });
    } finally {
      await lock.close();
    }
  } catch (error) {
    logger.error("Could not run release workflow", {
      cause: z
        .object({ code: z.union([z.number(), z.string()]) })
        .safeParse(error).data?.code,
    });
    return fail({
      message: t("error"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
