import "server-only";

import { spawnSync } from "node:child_process";
import { constants, mkdtempSync, rmSync } from "node:fs";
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
import { siteConfig } from "next-vibe/core/site/site-config";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import { smokeEdge } from "../../image-push/browser-smoke";
import imagePush from "../../image-push/definition";
import { imagePushEnv } from "../../image-push/env";
import {
  type HaDeployConfig,
  loadHaDeployConfig,
} from "../../image-push/ha-config";
import { scopedTranslation as imagePushTranslation } from "../../image-push/i18n";
import {
  HA_NODES,
  type PairInspection,
  rollStillApplies,
} from "../../image-push/pair-roll";
import { inspectPair, readRunningNode } from "../../image-push/remote";
import { ImagePushRepository } from "../../image-push/repository";
import { migrationsSince, planRollback } from "../../image-push/rollback";
import { tools as imagePushTools } from "../../image-push/route";
import { releaseSideSites } from "../../image-push/side-sites";
import { scopedTranslation } from "../i18n";
import { execOpsCommand } from "../source-reader";
import type { ReleaseRequest, ReleaseResponse } from "./definition";
import {
  markReleaseVerified,
  readOpenRollback,
  type RollbackRecord,
  writeRollbackRecord,
} from "./journal";
import {
  announceRelease,
  rolloutRefusal,
  startRefusal,
  waitForMemory,
} from "./preconditions";
import {
  onlyToolDiffers,
  releaseCodeRoot,
  runWithReleaseCode,
} from "./release-code";
import {
  edgeReportSchema,
  releaseJournalSchema,
  releaseReportSchema,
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

export function servingReleaseMatches(
  revision: string,
  pair: PairInspection,
): boolean {
  return HA_NODES.every((node) => {
    const inspection = pair[node];
    return (
      inspection?.running.revision === revision &&
      inspection.running.state === "running" &&
      !inspection.drained &&
      inspection.zoneDrains.length === 0
    );
  });
}

/** Whether `--mode=resume` means this unfinished rollback. */
export function resumesRollback(
  record: RollbackRecord | null,
  commit: string,
  revision: string,
): record is RollbackRecord {
  return (
    record !== null &&
    (commit === "HEAD" ||
      record.revision === revision ||
      HA_NODES.some((node) => record.nodes[node]?.fromRevision === revision))
  );
}

function rollbackDetails(
  record: RollbackRecord,
): Pick<Report, "rollbackNodes" | "migrations"> {
  return {
    rollbackNodes: HA_NODES.filter((node) => record.nodes[node]),
    migrations: record.migrations,
  };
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

/** Runs the release tool of the commit that ships, whatever is edited here. */
export async function runRelease(
  request: ReleaseRequest,
  context: ReleaseContext,
): Promise<ResponseType<ReleaseResponse>> {
  const { logger, locale, toolExecutionContext } = context;
  // Going back or looking takes the newest tool, not the one of an old release.
  const ships = request.mode !== "rollback" && request.mode !== "verify";
  const { repoRoot } = ImagePushRepository.buildPaths();
  const { t } = scopedTranslation.scopedT(locale);
  const { commit, toolCommit } = request;
  if (ships && toolCommit) {
    if (!onlyToolDiffers(repoRoot, commit, toolCommit)) {
      return fail({
        message: t("release.toolCommitDiffers"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    logger.info("The release ships one commit with the tool of another", {
      commit,
      toolCommit,
    });
  }
  return await runWithReleaseCode(
    {
      alias: "ops-deploy",
      input: request,
      commit: ships ? (toolCommit ?? commit) : "HEAD",
      locale,
      response: z.object({ report: releaseReportSchema }),
      repoRoot,
      noResult: (detail) => {
        logger.error("The release tool ended without a result", { detail });
        return fail({
          message: t("error"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      },
    },
    logger,
    () => release(request, context),
    toolExecutionContext.abortSignal,
  );
}

async function release(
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
    tag?: string,
  ): Promise<ResponseType<ReleaseResponse>> {
    const result = await runEndpoint({
      ...context,
      definition: imagePush.POST,
      handler: imagePushTools.POST,
      input: {
        commit: revision,
        checkOnly,
        browserTests: request.mode === "browserTests",
        takeover: request.takeover,
        duringMaintenance: request.duringMaintenance,
        ...(tag ? { tag } : {}),
      },
    });
    return result.success
      ? success({ report: { revision, status: "checked" } })
      : result;
  }

  /** Starts or continues a rollback up to the point where both nodes serve. */
  async function rollBack(
    config: HaDeployConfig,
    directory: string,
    revision: string,
  ): Promise<{ record: RollbackRecord } | { report: Report }> {
    const requested = request.commit === "HEAD" ? undefined : revision;
    const scripts = mkdtempSync(join(directory, "ha-scripts-"));
    try {
      if (!ImagePushRepository.exportHaScripts("HEAD", scripts)) {
        return {
          report: { revision, status: "blocked", reason: "rollbackFailed" },
        };
      }
      const pair = await inspectPair(config, scripts);
      const unfinished = readOpenRollback(directory);
      let record =
        unfinished &&
        (request.mode === "resume" ||
          ((!requested || requested === unfinished.revision) &&
            rollStillApplies(unfinished.revision, unfinished.nodes, pair)))
          ? unfinished
          : null;
      if (!record) {
        const plan = planRollback(pair, requested);
        if (!plan.ok) {
          return {
            report: { revision, status: "blocked", reason: plan.reason },
          };
        }
        const newer = HA_NODES.flatMap((node) => {
          const from = plan.nodes[node]?.fromRevision;
          return from ? [from] : [];
        });
        const [target, ...later] = [
          ...new Set([plan.revision, ...newer, "HEAD"]),
        ].map((commit) =>
          ImagePushRepository.releaseMigrations(
            commit,
            join(scripts, `release-${commit}`),
          ),
        );
        record = {
          revision: plan.revision,
          startedAt: new Date().toISOString(),
          nodes: plan.nodes,
          migrations: migrationsSince(
            target ?? null,
            later,
            pair.s1?.applied ?? pair.s2?.applied ?? null,
          ),
        };
        writeRollbackRecord(directory, record);
      }
      const details = rollbackDetails(record);
      if (record.migrations === null) {
        logger.warn(t("release.migrationsUnknown"));
      } else if (record.migrations.length > 0) {
        logger.warn(
          t("release.migrationsSince", {
            migrations: record.migrations.join(", "),
          }),
        );
      }
      const { nodes } = record;
      const restored = HA_NODES.every(
        (node) =>
          !nodes[node] || pair[node]?.running.id === nodes[node].toImage,
      );
      if (!record.rolledAt || !restored) {
        const reason = await ImagePushRepository.rollbackPair(
          config,
          scripts,
          record.revision,
          record.nodes,
          logger,
          imagePushTranslation.scopedT(locale).t,
        );
        if (reason) {
          return {
            report: {
              revision: record.revision,
              status: "blocked",
              reason,
              ...details,
            },
          };
        }
        record = { ...record, rolledAt: new Date().toISOString() };
        writeRollbackRecord(directory, record);
      }
      return { record };
    } finally {
      rmSync(scripts, { recursive: true, force: true });
    }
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
    let revision = healthRevisionSchema.parse(stdout.trim());
    if (request.mode === "check" || request.mode === "browserTests") {
      return await push(revision, true);
    }

    const smoke = imagePushEnv.VIBE_OPS_DEPLOY_SMOKE;
    const edgeReport = imagePushEnv.VIBE_OPS_DEPLOY_EDGE_REPORT;
    if (
      !smoke ||
      (request.mode !== "verify" && !edgeReport) ||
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
        readRunningNode("s1", config.s1),
        readRunningNode("s2", config.s2),
      ]);
      return { s1, s2 };
    }

    const stateDir = join(root, ".tmp", "ops-deploy");
    await mkdir(stateDir, { recursive: true, mode: 0o700 });
    const lock = await open(join(stateDir, "release.lock"), "a", 0o600);
    let endAnnouncement: (() => void) | undefined;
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

      if (request.mode !== "verify") {
        endAnnouncement = announceRelease(root);
      }

      let rollback: RollbackRecord | null = null;
      if (
        request.mode === "rollback" ||
        (request.mode === "resume" &&
          resumesRollback(readOpenRollback(stateDir), request.commit, revision))
      ) {
        // Locked before the first read: the plan must describe a pair that no
        // other rollout is changing.
        const locked = await ImagePushRepository.lockRollout(
          ImagePushRepository.haLockTargets(),
          "rollback",
          request.takeover,
          logger,
          imagePushTranslation.scopedT(locale).t,
        );
        if (!locked.success) {
          return locked;
        }
        let result: Awaited<ReturnType<typeof rollBack>>;
        try {
          result = await rollBack(config, stateDir, revision);
        } finally {
          await locked.data();
        }
        if ("report" in result) {
          return blocked({ ...result.report, nodes: await readNodes() });
        }
        rollback = result.record;
        revision = rollback.revision;
      }
      const details = rollback ? rollbackDetails(rollback) : {};

      const path = join(stateDir, `${revision}.json`);
      const rolls =
        !rollback && (request.mode === "roll" || request.mode === "resume");
      let journal =
        rolls || request.mode === "verify" ? await readJournal(path) : null;
      if (rolls && request.mode === "resume" && !journal) {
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
      if (request.mode === "resume" && journal && !journal.rolledAt) {
        const stop = await startRefusal(
          root,
          request.duringMaintenance,
          logger,
          imagePushTranslation.scopedT(locale).t,
        );
        if (stop) {
          return blocked({ revision, status: "blocked", ...stop });
        }
        // Continues an interrupted rollout; the recorded built image is reused.
        const result = await push(revision, false, journal.tag);
        if (!result.success) {
          if (result.errorType === ErrorResponseTypes.CONFLICT) {
            return result;
          }
          logger.error("Release resume failed", {
            errorType: result.errorType.errorKey,
            message: result.message,
          });
          return blocked({
            revision,
            status: "blocked",
            reason: "rollFailed",
            details: [result.message],
            nodes: await readNodes(),
          });
        }
        journal = {
          ...((await readJournal(path)) ?? journal),
          rolledAt: new Date().toISOString(),
        };
        await writeAtomic(path, JSON.stringify(journal));
      }
      if (request.mode === "roll" && !journal) {
        const refusal = await rolloutRefusal(
          { ...request, root, stateDir, config, revision },
          logger,
          imagePushTranslation.scopedT(locale).t,
          abortSignal,
        );
        if (refusal) {
          return blocked({ revision, status: "blocked", ...refusal });
        }
        await waitForMemory(logger, abortSignal);
        const gate = await push(revision, true);
        if (!gate.success) {
          return gate;
        }
        await waitForMemory(logger, abortSignal);
        // The check and its tests take long enough for a hold or the hoster's work to appear.
        const stop = await startRefusal(
          root,
          request.duringMaintenance,
          logger,
          imagePushTranslation.scopedT(locale).t,
        );
        if (stop) {
          return blocked({ revision, status: "blocked", ...stop });
        }
        journal = {
          revision,
          startedAt: new Date().toISOString(),
        };
        await writeAtomic(path, JSON.stringify(journal));
        const result = await push(revision, false);
        if (!result.success) {
          if (result.errorType === ErrorResponseTypes.CONFLICT) {
            return result;
          }
          logger.error("Release rollout failed", {
            errorType: result.errorType.errorKey,
            message: result.message,
          });
          return blocked({
            revision,
            status: "blocked",
            reason: "rollFailed",
            details: [result.message],
            nodes: await readNodes(),
          });
        }
        journal = {
          ...((await readJournal(path)) ?? journal),
          rolledAt: new Date().toISOString(),
        };
        await writeAtomic(path, JSON.stringify(journal));
      }

      const nodes = await readNodes();
      if (!runningReleaseMatches(revision, nodes)) {
        return blocked({
          revision,
          nodes,
          ...details,
          status: "blocked",
          reason:
            journal && !journal.rolledAt ? "interruptedRoll" : "nodeMismatch",
        });
      }

      const directory = join(stateDir, revision, new Date().toISOString());
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const [s1, s2] = await Promise.all([
        smokeEdge(smoke, directory, "s1", revision, logger, abortSignal),
        smokeEdge(smoke, directory, "s2", revision, logger, abortSignal),
      ]);
      const browser = { s1: s1.passed, s2: s2.passed };
      if (s1.passed === 0 || s2.passed === 0) {
        return blocked({
          revision,
          nodes,
          browser,
          ...details,
          status: "blocked",
          reason: "browserFailed",
          details: [s1.problem, s2.problem].filter(
            (problem) => problem !== undefined,
          ),
        });
      }
      // Public smoke alone can pass through a drained edge's peer, even on
      // the desired revision. Inspect both drain views before repairing a journal.
      const verifyingJournal = request.mode === "verify" && journal;
      const serving = verifyingJournal
        ? servingReleaseMatches(revision, await inspectPair(config, root))
        : true;
      const confirmed = await readNodes();
      if (
        !runningReleaseMatches(revision, confirmed) ||
        confirmed.s1?.startedAt !== nodes.s1?.startedAt ||
        confirmed.s2?.startedAt !== nodes.s2?.startedAt ||
        !serving
      ) {
        return blocked({
          revision,
          nodes: confirmed,
          browser,
          ...details,
          status: "blocked",
          reason: "nodeMismatch",
        });
      }

      const verifiedAt = new Date().toISOString();
      if (request.mode === "verify") {
        if (journal) {
          await writeAtomic(
            path,
            JSON.stringify(markReleaseVerified(journal, verifiedAt)),
          );
        }
        return success({
          report: { revision, nodes: confirmed, browser, status: "verified" },
        });
      }

      const startedAt = rollback?.startedAt ?? journal?.startedAt;
      if (!startedAt || !edgeReport) {
        return success({
          report: { revision, nodes, browser, status: "verified" },
        });
      }
      let edge;
      try {
        const { stdout: report } = await execOpsCommand(
          edgeReport,
          [startedAt, verifiedAt, "--json"],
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
          ...details,
          status: "blocked",
          reason: "edgeReportFailed",
        });
      }
      const marker = imagePushEnv.VIBE_OPS_DEPLOY_MARKER;
      if (marker) {
        await writeAtomic(resolve(root, marker), `${revision}\n`);
      }
      if (rollback) {
        ImagePushRepository.recordDeployedSha(
          revision,
          revision.slice(0, 10),
          logger,
          imagePushTranslation.scopedT(locale).t,
        );
        writeRollbackRecord(stateDir, { ...rollback, verifiedAt });
      } else if (journal) {
        await writeAtomic(
          path,
          JSON.stringify(markReleaseVerified(journal, verifiedAt)),
        );
      }

      const sites = rollback
        ? []
        : await releaseSideSites(
            {
              revision,
              repoRoot: root,
              codeRoot: releaseCodeRoot(root),
              pagesOf: (site) => siteConfig(site)?.pages,
            },
            logger,
            abortSignal,
          );

      return success({
        report: {
          revision,
          nodes,
          browser,
          edge,
          ...details,
          ...(sites.length > 0 ? { sites } : {}),
          status: "complete",
        },
      });
    } finally {
      endAnnouncement?.();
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
