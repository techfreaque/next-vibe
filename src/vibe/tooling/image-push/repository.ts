/**
 * Build & Push Image Repository
 * Builds the production Docker image via buildx and either pushes it to a
 * registry or transfers it directly to a server over SSH (docker save | ssh
 * | docker load) - no registry, no credentials beyond the operator's own SSH
 * access. Meant to run on a machine with real RAM headroom (a dev machine or
 * CI) - never on the deploy server itself, which is why it exists.
 */

import "server-only";

import { spawn, spawnSync } from "node:child_process";
import {
  accessSync,
  closeSync,
  constants,
  createReadStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { createGzip } from "node:zlib";

import type {
  ErrorResponseType,
  ResponseType,
} from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { readJournaledMigrations } from "../../database/migrate/journal";
import type { JournaledMigration } from "../../database/migrate/match";
import { getRawEnv } from "../../env/env-source";
import type { EndpointLogger } from "../../logger/types";
import { ServerFramework } from "../../platforms/web/enum";
import {
  beginReleaseJournal,
  markReleaseRolled,
  recordReleaseStep,
  releaseJournalPath,
  retireRollback,
} from "../ops/deploy/journal";
import { smokeCandidate, smokeEdge, verifyBrowserRoll } from "./browser-smoke";
import { dockerBuildArgs, productionImageTags } from "./build-args";
import { ImagePushCleanup } from "./cleanup";
import type { RemoteNode } from "./cleanup-selection";
import { IMAGE_BUILD_BUILDER } from "./constants";
import type {
  ImagePushRequestOutput,
  ImagePushResponseOutput,
} from "./definition";
import {
  checkedMarkerPath,
  gateDirtyMarkerPath,
  runDeployGate,
} from "./deploy-gate";
import { edgeManifestSyncFile, writeEdgeManifest } from "./edge-manifest";
import { imagePushEnv } from "./env";
import {
  type HaDeployConfig,
  haScriptCommand,
  loadHaDeployConfig,
} from "./ha-config";
import { HOST_TOOLS_INSTALL, readHostTools } from "./host-tools";
import type { ImagePushT } from "./i18n";
import {
  type HaNode,
  type PairInspection,
  type PairRollSteps,
  planRelease,
  type RollNodes,
  runPairRoll,
} from "./pair-roll";
import {
  ImagePushRemoteRetention,
  type RetentionBox,
} from "./remote-retention";
import {
  parseNodeInspection,
  ROLLBACK_FAILURES,
  type RollbackFailure,
} from "./rollback";
import { type RemoteSpawn, RolloutLock } from "./rollout-lock";
import {
  planSecondaryRejoin,
  type PrimaryRejoinState,
} from "./secondary-rejoin";
import {
  buildPrimaryLoadCmd,
  buildRemoteTransferProbeCmd,
  buildSaveProducerPipeline,
  buildSecondaryLoadCmd,
  buildSecondaryRelayCmd,
  buildSenderInspectCmd,
  buildSnapshotBashArgs,
  chooseCompression,
  parseRemoteTransferProbe,
  parseSenderInspect,
  parseSourceImageInspect,
  resolveImageBuildScriptPath,
  selectReusableLayerBlobs,
  shellQuote,
  type TransferTool,
} from "./transfer";

/** Node-local drain helper, shipped from the commit to both HA boxes. */
const DRAIN_SCRIPT = "scripts/ha-node-drain.sh";
const STAGE_ASSETS_SCRIPT = "scripts/ha-stage-next-assets.py";
const EDGE_CANARY_SCRIPT = "scripts/ha-edge-canary.sh";
const ROLLBACK_SCRIPT = "scripts/ha-rollback-app.sh";
/** Decision helper app-wait pipes the app's drain status through. */
const DRAIN_POLICY_SCRIPT = "scripts/ha-drain-policy.py";
const HA_RELEASE_SCRIPTS = [
  STAGE_ASSETS_SCRIPT,
  EDGE_CANARY_SCRIPT,
  DRAIN_POLICY_SCRIPT,
  DRAIN_SCRIPT,
  ROLLBACK_SCRIPT,
].map((path) => ({ from: path, to: path }));
/** The scripts plus the generated list of the release's edge files. */
function haReleaseFiles(dir: string): { from: string; to: string }[] {
  const manifest = edgeManifestSyncFile(dir);
  return manifest ? [...HA_RELEASE_SCRIPTS, manifest] : HA_RELEASE_SCRIPTS;
}

const serverLabel = (node: HaNode): string =>
  node === "s1" ? "Server 1" : "Server 2";

/** Passed to the nodes over SSH, always from this checkout. */
const ROLLOUT_LOCK_SCRIPT = "scripts/ha-rollout-lock.sh";

/** Read-only check that prod-postgres and its compose image are real postgres. */
const PG_GUARD_SCRIPT = "scripts/pg-image-guard.sh";

/** A node whose rollout lock is needed. */
interface RolloutTarget {
  target: string;
  password: string | undefined;
  /** May be unreachable (the other node of a single-node roll). */
  optional: boolean;
}

/** One HA box as the drain orchestration reaches it. */
interface DrainBox {
  settings: string | undefined;
  node: "s1" | "s2";
  target: string;
  password: string | undefined;
  /** Where the deploy scripts live (`<projectDir>/scripts/...`). */
  projectDir: string;
}

/** A drain-based rolling deploy across both boxes. */
interface DrainPlan {
  /**
   * Seconds an in-flight item may go without progress before the node's
   * drain fails as stuck (leak). Progressing work is waited for.
   */
  stall: number;
  /** Hard ceiling (seconds) of one node's drain, the safety net. */
  maxWait: number;
  s1: DrainBox;
  s2: DrainBox;
}

export class ImagePushRepository {
  /** Node locks this process holds, by SSH target. */
  private static readonly rolloutLocks = new Map<string, RolloutLock>();

  /** The person stopped the rollout: no further node is drained. */
  private static rolloutStopped = false;

  /**
   * Takes the node lock on every target before the first node step, in a fixed
   * order. `optional` targets may be down; a target that answers must be free.
   * Returns the release of exactly the locks it took.
   */
  static async lockRollout(
    targets: RolloutTarget[],
    tag: string,
    takeover: boolean,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<() => Promise<void>>> {
    const taken: string[] = [];
    // A dead client leaves its running node step behind. A first signal ends
    // that step and lets the rollout put the node back, a second one ends this
    // process at once.
    const stop = (): void => {
      ImagePushRepository.rolloutStopped = true;
      logger.warn(t("post.repository.messages.rolloutStopped"));
      for (const target of taken) {
        void ImagePushRepository.rolloutLocks.get(target)?.stop();
      }
    };
    const release = async (): Promise<void> => {
      process.off("SIGINT", stop);
      process.off("SIGTERM", stop);
      await Promise.all(
        taken.splice(0).map(async (target) => {
          const lock = ImagePushRepository.rolloutLocks.get(target);
          ImagePushRepository.rolloutLocks.delete(target);
          await lock?.release();
        }),
      );
    };
    const script = readFileSync(
      join(ImagePushRepository.buildPaths().repoRoot, ROLLOUT_LOCK_SCRIPT),
      "utf8",
    );
    for (const { target, password, optional } of targets) {
      const lock = new RolloutLock(
        script,
        tag,
        ImagePushRepository.sessionSpawner(target, password),
      );
      const result = ImagePushRepository.rolloutLocks.has(target)
        ? { ok: false as const, reason: "held" as const, holder: tag }
        : await lock.acquire(takeover);
      if (result.ok) {
        ImagePushRepository.rolloutLocks.set(target, lock);
        taken.push(target);
        continue;
      }
      if (result.reason === "unreachable" && optional) {
        logger.warn(
          t("post.repository.messages.rolloutLockUnreachable", { target }),
        );
        continue;
      }
      await release();
      const { holder } = result;
      const message =
        result.reason === "unreachable"
          ? t("post.repository.messages.rolloutLockUnreachable", { target })
          : result.reason === "alive"
            ? t("post.repository.messages.rolloutLockAlive", { target, holder })
            : result.reason === "step"
              ? t("post.repository.messages.rolloutLockStep", {
                  target,
                  holder,
                })
              : t("post.repository.messages.rolloutLockHeld", {
                  target,
                  holder,
                });
      logger.error("Rollout refused by the node lock", {
        target,
        reason: result.reason,
        holder,
      });
      return fail({ message, errorType: ErrorResponseTypes.CONFLICT });
    }
    ImagePushRepository.rolloutStopped = false;
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
    return success(release);
  }

  /** Both HA nodes, for a rollout that needs the pair. */
  static haLockTargets(): [RolloutTarget, RolloutTarget] {
    return [
      {
        target: imagePushEnv.SSH_SERVER ?? "",
        password: imagePushEnv.SSH_SERVER_PWD,
        optional: false,
      },
      {
        target: imagePushEnv.SSH_SERVER2 ?? "",
        password: imagePushEnv.SSH_SERVER2_PWD,
        optional: false,
      },
    ];
  }

  /** SSH session that notices a dead link within two minutes. */
  private static sessionSpawner(
    sshTarget: string,
    password: string | undefined,
  ): RemoteSpawn {
    const { username, host, port } =
      ImagePushRepository.parseSshTarget(sshTarget);
    return (command) => {
      const args = [
        "-oServerAliveInterval=30",
        "-oServerAliveCountMax=4",
        "-oStrictHostKeyChecking=no",
        ...ImagePushRepository.sshKeyArgs(),
        `-oPort=${String(port)}`,
        `${username}@${host}`,
        command,
      ];
      const stdio: ["pipe", "pipe", "inherit"] = ["pipe", "pipe", "inherit"];
      return password
        ? spawn("sshpass", ["-e", "ssh", ...args], {
            stdio,
            env: { ...process.env, SSHPASS: password },
          })
        : spawn("ssh", args, { stdio });
    };
  }

  /** True when the local docker store holds `ref` built from `sha`. */
  static builtImageMatches(ref: string, sha: string): boolean {
    if (!ref) {
      return false;
    }
    const result = spawnSync(
      "docker",
      [
        "image",
        "inspect",
        "--format",
        '{{ index .Config.Labels "org.opencontainers.image.revision" }}',
        ref,
      ],
      { encoding: "utf8" },
    );
    return result.status === 0 && result.stdout.trim() === sha;
  }

  /** Gives every ref the local image of `sha`, when one of them holds it. */
  private static reuseBuiltImage(refs: string[], sha: string): boolean {
    const built = refs.find((ref) =>
      ImagePushRepository.builtImageMatches(ref, sha),
    );
    return (
      built !== undefined &&
      refs.every((ref) => spawnSync("docker", ["tag", built, ref]).status === 0)
    );
  }

  private static async snapshotApp(box: DrainBox): Promise<string> {
    const result = await ImagePushRepository.runRemote(
      box.target,
      haScriptCommand(
        box.node,
        box.settings,
        `docker inspect -f '{{if .State.Running}}{{.Image}}{{end}}' "$HA_APP_CONTAINER"`,
      ),
      undefined,
      box.password,
      true,
    );
    return result.exitCode === 0 ? result.stdout.trim() : "";
  }

  private static async verifyHaBrowsers(
    revision: string,
    prior: { box: DrainBox; image: string }[],
    edges: ("s1" | "s2")[],
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const executable = imagePushEnv.VIBE_OPS_DEPLOY_SMOKE;
    const root = join(
      ImagePushRepository.buildPaths().repoRoot,
      ".tmp",
      "ops-deploy",
      revision,
      new Date().toISOString(),
    );
    let writeReports = false;
    try {
      mkdirSync(root, { recursive: true, mode: 0o700 });
      writeReports = true;
    } catch {
      logger.error("Could not save post-deploy browser evidence", { root });
    }
    const current = await Promise.all(
      prior.map(async ({ box, image }) => ({
        box,
        image,
        candidate: await ImagePushRepository.snapshotApp(box),
      })),
    );
    const outcome = await verifyBrowserRoll(
      edges.map(
        (edge): (() => Promise<number>) =>
          (): Promise<number> =>
            executable && writeReports
              ? smokeEdge(executable, root, edge, revision, logger)
              : Promise.resolve(0),
      ),
      current
        .filter(({ image, candidate }) => !image || image !== candidate)
        .map(({ box, image, candidate }) => async (): Promise<boolean> => {
          const restored = await ImagePushRepository.drainStep(
            box,
            `rollback ${shellQuote(revision)} ${shellQuote(candidate)} ${shellQuote(image)}`,
            t,
          );
          if (!restored.success) {
            logger.error("Post-deploy browser failure rollback failed", {
              node: box.node,
            });
          }
          return restored.success;
        }),
    );
    if (outcome === "passed") {
      logger.info("Post-deploy browser verification passed", {
        revision,
        edges,
        report: root,
      });
      return success(undefined);
    }
    return fail({
      message: t("post.repository.messages.drainStepFailed", {
        step: "browser smoke",
        target: edges.join(", "),
        error:
          outcome === "rolledBack"
            ? "Previous app images restored"
            : "App rollback failed",
      }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  /** Browser check, release record and host tools once the new image serves. */
  private static async finishHaRelease(
    sha: string,
    shortSha: string,
    prior: { box: DrainBox; image: string }[],
    edges: HaNode[],
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const verified = await ImagePushRepository.verifyHaBrowsers(
      sha,
      prior,
      edges,
      logger,
      t,
    );
    if (verified.success) {
      ImagePushRepository.recordDeployedSha(sha, shortSha, logger, t);
      await ImagePushRepository.installHostTools(
        prior.map(({ box }) => box),
        sha,
        logger,
      );
    }
    return verified;
  }

  /**
   * Brings the collectors of `revision` onto its nodes. The app serves without
   * them, so a failure only warns; the installer keeps the previous files and
   * the node's own file check keeps reporting the difference.
   */
  private static async installHostTools(
    boxes: DrainBox[],
    revision: string,
    logger: EndpointLogger,
  ): Promise<void> {
    const tools = readHostTools(
      ImagePushRepository.buildPaths().repoRoot,
      revision,
    );
    for (const box of boxes) {
      const result = tools
        ? await ImagePushRepository.runRemote(
            box.target,
            haScriptCommand(box.node, box.settings, HOST_TOOLS_INSTALL),
            Readable.from([tools]),
            box.password,
          )
        : { exitCode: -1, error: "The release has no host tools" };
      if (result.exitCode === 0 && !result.error) {
        logger.info("Host tools match the release", {
          node: box.node,
          revision,
        });
      } else {
        logger.warn("Could not install the release's host tools", {
          node: box.node,
          revision,
          exitCode: result.exitCode,
          error: result.error,
        });
      }
    }
  }

  static async readRunningNode(
    node: "s1" | "s2",
    settings: string,
  ): Promise<{ revision: string; startedAt: string } | null> {
    const target =
      node === "s1" ? imagePushEnv.SSH_SERVER : imagePushEnv.SSH_SERVER2;
    if (!target) {
      return null;
    }
    const password =
      node === "s1"
        ? imagePushEnv.SSH_SERVER_PWD
        : imagePushEnv.SSH_SERVER2_PWD;
    const result = await ImagePushRepository.runRemote(
      target,
      haScriptCommand(
        node,
        settings,
        `docker inspect --format '{{.State.Running}} {{index .Config.Labels "org.opencontainers.image.revision"}} {{.State.StartedAt}}' "$HA_APP_CONTAINER"`,
      ),
      undefined,
      password,
      true,
    );
    const match = /^true ([a-f0-9]{40}|[a-f0-9]{64}) (\S+)$/u.exec(
      result.stdout.trim(),
    );
    const revision = match?.[1];
    const started = Date.parse(match?.[2] ?? "");
    return result.exitCode === 0 &&
      !result.error &&
      revision &&
      Number.isFinite(started)
      ? { revision, startedAt: new Date(started).toISOString() }
      : null;
  }

  /**
   * Reads both nodes with HEAD's `ha-rollback-app.sh --inspect`, piped over
   * SSH: nothing is copied to or changed on a box.
   */
  static async inspectPair(
    config: HaDeployConfig,
    scriptsDir: string,
  ): Promise<PairInspection> {
    const inspect = async (
      node: HaNode,
      target: string | undefined,
      password: string | undefined,
    ): Promise<PairInspection[HaNode]> => {
      if (!target) {
        return null;
      }
      const result = await ImagePushRepository.runRemote(
        target,
        haScriptCommand(
          node,
          config[node],
          `script=$(cat); bash -c "$script" ${ROLLBACK_SCRIPT} --inspect < /dev/null`,
        ),
        createReadStream(join(scriptsDir, ROLLBACK_SCRIPT)),
        password,
        true,
      );
      return result.exitCode === 0 && !result.error
        ? parseNodeInspection(result.stdout)
        : null;
    };
    const [s1, s2] = await Promise.all([
      inspect("s1", imagePushEnv.SSH_SERVER, imagePushEnv.SSH_SERVER_PWD),
      inspect("s2", imagePushEnv.SSH_SERVER2, imagePushEnv.SSH_SERVER2_PWD),
    ]);
    return { s1, s2 };
  }

  /** The committed HA scripts of `revision` in a fresh directory. */
  static exportHaScripts(revision: string, dir: string): boolean {
    return ImagePushRepository.exportPaths(
      revision,
      dir,
      HA_RELEASE_SCRIPTS.map(({ from }) => from),
    );
  }

  /** The migrations committed in `revision`, or null when unreadable. */
  static releaseMigrations(
    revision: string,
    dir: string,
  ): JournaledMigration[] | null {
    if (!ImagePushRepository.exportPaths(revision, dir, ["drizzle"])) {
      return null;
    }
    try {
      return readJournaledMigrations(join(dir, "drizzle"));
    } catch {
      return null;
    }
  }

  private static exportPaths(
    revision: string,
    dir: string,
    paths: string[],
  ): boolean {
    mkdirSync(dir, { recursive: true });
    const result = spawnSync(
      "bash",
      [
        "-o",
        "pipefail",
        "-c",
        'rev=$1 dir=$2; shift 2; command -p git archive --format=tar "$rev" -- "$@" | tar -x -C "$dir"',
        "release-export",
        revision,
        dir,
        ...paths,
      ],
      {
        stdio: ["ignore", "ignore", "inherit"],
        cwd: ImagePushRepository.buildPaths().repoRoot,
      },
    );
    return result.status === 0;
  }

  /**
   * Restores the planned images one node at a time with the drain, swap and
   * rejoin steps of the rolling deploy (rollback.ts decides the order).
   */
  static async rollbackPair(
    config: HaDeployConfig,
    scriptsDir: string,
    revision: string,
    nodes: RollNodes,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<RollbackFailure | null> {
    const plan: DrainPlan = {
      stall: 900,
      maxWait: 7200,
      s1: {
        node: "s1",
        settings: config.s1,
        target: imagePushEnv.SSH_SERVER ?? "",
        password: imagePushEnv.SSH_SERVER_PWD,
        projectDir: ImagePushRepository.projectDirOf(
          imagePushEnv.SSH_DEPLOY_SCRIPT,
        ),
      },
      s2: {
        node: "s2",
        settings: config.s2,
        target: imagePushEnv.SSH_SERVER2 ?? "",
        password: imagePushEnv.SSH_SERVER2_PWD,
        projectDir: ImagePushRepository.projectDirOf(
          imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
        ),
      },
    };
    const passed = (step: ResponseType<void>): boolean => {
      if (!step.success) {
        logger.error("Release rollback step failed", { error: step.message });
      }
      return step.success;
    };
    // The scripts are the checkout's, the edge list is the restored release's.
    if (
      !writeEdgeManifest(
        ImagePushRepository.buildPaths().repoRoot,
        revision,
        scriptsDir,
      )
    ) {
      logger.error("Could not generate the rollback edge manifest", {
        revision,
      });
      return "rollbackFailed";
    }
    for (const box of [plan.s1, plan.s2]) {
      const synced = await ImagePushRepository.syncHaFiles(
        box.target,
        box.projectDir,
        scriptsDir,
        haReleaseFiles(scriptsDir),
        box.password,
        t,
      );
      if (!passed(synced)) {
        return "rollbackFailed";
      }
    }
    const failure = await runPairRoll(revision, nodes, {
      ...ImagePushRepository.trafficSteps(
        plan,
        // Each box resolves its own copy of the image.
        (node) => {
          const step = nodes[node];
          return step
            ? `stage-assets ${shellQuote(step.toImage)}`
            : "stage-running-assets";
        },
        passed,
        logger,
        t,
      ),
      read: () => ImagePushRepository.inspectPair(config, scriptsDir),
      restore: async (node, step) =>
        passed(
          await ImagePushRepository.drainStep(
            plan[node],
            `rollback ${shellQuote(step.fromRevision)} ${shellQuote(step.fromImage)} ${shellQuote(step.toImage)}`,
            t,
            "HA_HANDOFF_WAIT=1",
          ),
        ),
    });
    if (failure) {
      return ROLLBACK_FAILURES[failure];
    }
    await ImagePushRepository.installHostTools(
      [plan.s1, plan.s2],
      revision,
      logger,
    );
    return null;
  }

  /** How a pair roll moves traffic, the same for a release and a rollback. */
  private static trafficSteps(
    plan: DrainPlan,
    stageVerb: (node: HaNode) => string | null,
    passed: (step: ResponseType<void>) => boolean,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Omit<PairRollSteps, "read" | "restore"> {
    let staged = false;
    // Both edges must hold the target's assets before either serves it.
    const stage = async (): Promise<boolean> => {
      for (const box of staged ? [] : [plan.s1, plan.s2]) {
        const verb = stageVerb(box.node);
        if (
          verb &&
          !passed(await ImagePushRepository.drainStep(box, verb, t))
        ) {
          return false;
        }
      }
      staged = true;
      return true;
    };
    return {
      drain: async (node, alreadyDrained) =>
        passed(await ImagePushRepository.drainPreflight(plan, node, t)) &&
        (await stage()) &&
        passed(
          await ImagePushRepository.drainNode(
            plan,
            node,
            logger,
            t,
            alreadyDrained,
          ),
        ),
      swap: async (from) =>
        (await stage()) &&
        passed(await ImagePushRepository.drainSwap(plan, logger, t, from)),
      recover: async (node) => {
        if (
          passed(await ImagePushRepository.undrainNode(plan, plan[node], t))
        ) {
          await ImagePushRepository.drainStep(plan[node], "soft-undrain", t);
          logger.warn(t("post.repository.messages.drainUndrained", { node }));
        }
      },
      undrain: async (node) =>
        passed(await ImagePushRepository.undrainNode(plan, plan[node], t)),
    };
  }

  static async execute(
    data: ImagePushRequestOutput,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<ImagePushResponseOutput>> {
    const startTime = Date.now();
    // Build-only runs never push to a registry or transfer to an SSH target.
    const transferTarget = data.push
      ? (data.sshTarget ?? imagePushEnv.SSH_SERVER)
      : undefined;
    if (
      data.framework === ServerFramework.TANSTACK &&
      data.push &&
      !data.checkOnly &&
      (transferTarget || !data.primary)
    ) {
      return fail({
        message: t("post.repository.messages.tanstackRollingDeployUnavailable"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    let ha: HaDeployConfig | undefined;
    const deployPrimary =
      data.primary &&
      transferTarget &&
      !data.sshTarget &&
      imagePushEnv.SSH_DEPLOY_SCRIPT;
    const deploySecondary =
      (!data.primary ||
        (data.secondary && transferTarget && !data.sshTarget)) &&
      imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT;
    if (
      data.push &&
      !data.checkOnly &&
      imagePushEnv.SSH_SERVER2 &&
      (deployPrimary || deploySecondary)
    ) {
      const raw = getRawEnv();
      const loaded = loadHaDeployConfig(
        ImagePushRepository.buildPaths().repoRoot,
        {
          primaryScript: imagePushEnv.SSH_DEPLOY_SCRIPT,
          secondaryScript: imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
          secondaryTag: raw.SSH_SERVER2_IMAGE_TAG,
          candidateTag:
            !deploySecondary && data.tag === "latest" ? undefined : data.tag,
          copyPrimaryEnv: Boolean(data.primary && deploySecondary),
          primaryEnvPath: raw.SSH_SERVER_ENV_PATH,
        },
      );
      if (!loaded.ok) {
        return fail({
          message: t("post.repository.messages.drainPreflightFailed", {
            target: "HA",
            error: loaded.error,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      ha = loaded.config;
    }
    const commitResult = ImagePushRepository.resolveCommit(
      data.commit,
      logger,
      t,
    );
    if (!commitResult.success) {
      return commitResult;
    }
    const { buildRoot } = ImagePushRepository.buildPaths();
    let lane: number | undefined;
    try {
      mkdirSync(buildRoot, { recursive: true });
      lane = openSync(join(buildRoot, "context.lock"), "a");
      const locked = spawnSync("flock", ["-n", "3"], {
        stdio: ["ignore", "ignore", "inherit", lane],
      });
      if (locked.status !== 0) {
        closeSync(lane);
        return fail({
          message: t("post.repository.messages.exportFailed", {
            sha: commitResult.data.shortSha,
            error: locked.error?.message ?? "The release export lane is busy",
          }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
    } catch (error) {
      if (lane !== undefined) {
        closeSync(lane);
      }
      return fail({
        message: t("post.repository.messages.exportFailed", {
          sha: commitResult.data.shortSha,
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    try {
      return await ImagePushRepository.runWithExportLane(
        data,
        commitResult.data,
        transferTarget,
        startTime,
        ha,
        logger,
        t,
      );
    } finally {
      closeSync(lane);
    }
  }

  private static async runWithExportLane(
    data: ImagePushRequestOutput,
    commit: { sha: string; shortSha: string },
    transferTarget: string | undefined,
    startTime: number,
    ha: HaDeployConfig | undefined,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<ImagePushResponseOutput>> {
    const { sha, shortSha } = commit;
    // Every real rollout leaves a release record, so `ops-deploy --mode=resume`
    // can continue it after a stop without rebuilding.
    const journalPath =
      data.push && !data.checkOnly
        ? releaseJournalPath(ImagePushRepository.buildPaths().repoRoot, sha)
        : undefined;
    if (journalPath) {
      beginReleaseJournal(journalPath, sha, data.tag);
    }
    const [primaryNode, secondaryNode] = ImagePushRepository.haLockTargets();
    const lockTargets: RolloutTarget[] =
      !data.push || data.checkOnly
        ? []
        : data.sshTarget
          ? [
              {
                target: data.sshTarget,
                password: imagePushEnv.SSH_SERVER_PWD,
                optional: false,
              },
            ]
          : [
              { ...primaryNode, optional: !data.primary },
              { ...secondaryNode, optional: data.primary && !data.secondary },
            ].filter(
              ({ target }) => target && (transferTarget || !data.primary),
            );
    const build: Parameters<typeof ImagePushRepository.buildAndDeploy>[1] = {
      sha,
      shortSha,
      transferTarget,
      startTime,
      ha,
      journalPath,
      lockTargets,
    };
    let result: ResponseType<ImagePushResponseOutput>;
    try {
      result = await ImagePushRepository.buildAndDeploy(data, build, logger, t);
    } finally {
      await build.unlock?.();
    }
    if (
      journalPath &&
      result.success &&
      data.primary &&
      data.secondary &&
      !data.sshTarget
    ) {
      markReleaseRolled(journalPath);
    }
    // A registry-only push leaves no new image in the local Docker store.
    // Use the resolved commit for cleanup even if the input ref has moved.
    if (result.success && data.push && data.cleanup && !data.checkOnly) {
      const { buildRoot, repoRoot } = ImagePushRepository.buildPaths();
      ImagePushCleanup.afterPush(
        {
          image: result.data.resolvedImage,
          currentTag: transferTarget ? shortSha : undefined,
          buildRoot,
          repoRoot,
          currentSha: sha,
        },
        logger,
        t,
      );
    }
    return result;
  }

  private static async buildAndDeploy(
    data: ImagePushRequestOutput,
    build: {
      sha: string;
      shortSha: string;
      transferTarget: string | undefined;
      ha: HaDeployConfig | undefined;
      startTime: number;
      journalPath: string | undefined;
      lockTargets: RolloutTarget[];
      /** Set once the node locks are held. */
      unlock?: () => Promise<void>;
    },
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<ImagePushResponseOutput>> {
    const {
      sha,
      shortSha,
      transferTarget,
      startTime,
      ha,
      journalPath,
      lockTargets,
    } = build;
    const image = data.image ?? imagePushEnv.DOCKER_IMAGE_NAME;

    // Build a COMMIT, never the working tree: resolve the ref, export that
    // commit's tree with `git archive` into .tmp/image-build/context/ and use it
    // as the docker build context. The working tree is only read, never
    // touched (no stash/checkout/reset), and nothing uncommitted or ignored
    // (.env, data.db, .vibe.session, local WIP) can reach the image.
    ImagePushRepository.warnIfDirty(shortSha, logger, t);

    const exportResult = ImagePushRepository.exportCommit(
      sha,
      shortSha,
      logger,
      t,
    );
    if (!exportResult.success) {
      return exportResult;
    }
    const contextDir = exportResult.data;

    // Mandatory pre-build safety gate: verify generated files are fresh and
    // repo-wide `vibe check` passes inside the exported commit tree before
    // spending RAM/time on the Docker build or touching any server.
    const { buildRoot, repoRoot } = ImagePushRepository.buildPaths();
    const gateResult = await runDeployGate(
      {
        sha,
        shortSha,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: data.skipCheck,
      },
      logger,
      t,
    );
    if (!gateResult.success) {
      return gateResult;
    }

    // The first ref is the transfer tag. Keep candidate tags separate from
    // the production Next tags even when both are built from the same commit.
    const tags = productionImageTags(data.framework, shortSha, data.tag);

    if (data.checkOnly) {
      return success({
        success: true,
        output: t("post.repository.messages.checkOnlySuccess", {
          status: gateResult.data.status,
          sha: shortSha,
        }),
        resolvedImage: image,
        tags,
        duration: Date.now() - startTime,
      });
    }

    if (ha) {
      try {
        accessSync(imagePushEnv.VIBE_OPS_DEPLOY_SMOKE ?? "", constants.X_OK);
        for (const { from } of HA_RELEASE_SCRIPTS) {
          accessSync(join(contextDir, from), constants.R_OK);
        }
        if (!writeEdgeManifest(repoRoot, sha, contextDir)) {
          return fail({
            message: t("post.repository.messages.drainPreflightFailed", {
              target: "HA",
              error: "Could not generate the deploy commit's edge manifest",
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      } catch {
        return fail({
          message: t("post.repository.messages.drainPreflightFailed", {
            target: "HA",
            error:
              "The deploy commit needs the HA release scripts and VIBE_OPS_DEPLOY_SMOKE needs an executable",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
    }

    // Older release archives also contain the old deploy drivers. Installing
    // those on an HA node would silently remove its automatic edge rollback.
    if (data.push && !existsSync(join(contextDir, EDGE_CANARY_SCRIPT))) {
      const targets: { host: string; password?: string }[] = [];
      if (data.primary && transferTarget && imagePushEnv.SSH_DEPLOY_SCRIPT) {
        targets.push({
          host: transferTarget,
          password: imagePushEnv.SSH_SERVER_PWD,
        });
      }
      if (
        (!data.primary ||
          (transferTarget && data.secondary && !data.sshTarget)) &&
        imagePushEnv.SSH_SERVER2 &&
        imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT
      ) {
        targets.push({
          host: imagePushEnv.SSH_SERVER2,
          password: imagePushEnv.SSH_SERVER2_PWD,
        });
      }
      for (const target of targets) {
        const preflight = await ImagePushRepository.runRemote(
          target.host,
          "test ! -f /etc/ha-failover/ha.env",
          undefined,
          target.password,
        );
        if (preflight.exitCode !== 0 || preflight.error !== undefined) {
          return fail({
            message: t("post.repository.messages.drainPreflightFailed", {
              target: target.host,
              error:
                preflight.error ??
                (preflight.exitCode === 1
                  ? t("post.repository.messages.scriptMissing", {
                      path: EDGE_CANARY_SCRIPT,
                      sha: shortSha,
                    })
                  : t("post.repository.messages.scriptRemoteExit", {
                      code: preflight.exitCode,
                    })),
            }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
      }
    }

    // Refuse before the ~40 min build when Server 1's database or its compose
    // service image is not a real, matching postgres image (incident
    // 2026-11-28: an app image tagged as unbottled-postgres took the DB down).
    if (
      data.push &&
      data.primary &&
      transferTarget &&
      imagePushEnv.SSH_DEPLOY_SCRIPT
    ) {
      const guard = await ImagePushRepository.runPgGuard(
        transferTarget,
        imagePushEnv.SSH_DEPLOY_SCRIPT,
        imagePushEnv.SSH_SERVER_PWD,
        "s1",
        ha?.s1,
        logger,
        t,
      );
      if (!guard.success) {
        return guard;
      }
    }

    // A full disk mid-build also kills the local dev databases: free space
    // first when the docker root runs low.
    ImagePushCleanup.ensureFreeSpace(
      { image, cleanup: data.cleanup },
      logger,
      t,
    );

    const refs = tags.map((tagName) => `${image}:${tagName}`);
    logger.info(
      t("post.repository.messages.buildStart", {
        image,
        tag: tags[0] ?? shortSha,
      }),
    );

    // ssh transfer needs the image loaded into this machine's local docker
    // (to `docker save` it), same as a build-only run - only a registry push
    // uses buildx's own --push.
    const args = [
      resolveImageBuildScriptPath(contextDir),
      IMAGE_BUILD_BUILDER,
      String(imagePushEnv.DOCKER_BUILD_MEMORY_GB),
      ...dockerBuildArgs({
        contextDir,
        platform: data.platform,
        framework: data.framework,
        refs,
        retentionScope:
          !data.sshTarget && (imagePushEnv.SSH_SERVER || !data.primary)
            ? imagePushEnv.SSH_SERVER2_IMAGE_TAG
            : undefined,
        pushToRegistry: data.push && data.primary && !transferTarget,
        revision: sha,
        created: new Date(),
      }),
    ];

    // The image that was built and tested for this commit is the one that ships.
    const reuseBuilt =
      journalPath !== undefined &&
      (!data.primary || transferTarget !== undefined) &&
      ImagePushRepository.reuseBuiltImage(refs, sha);
    if (reuseBuilt) {
      logger.info("Shipping the image already built for this commit", {
        ref: refs[0],
      });
    }

    const [scriptPath = "", ...scriptArgs] = args;
    const snapshotArgs = buildSnapshotBashArgs(scriptPath, scriptArgs);
    if (!snapshotArgs.ok) {
      logger.error("Failed to read image-build script", {
        scriptPath,
        error: snapshotArgs.error,
      });
      return fail({
        message: t("post.repository.messages.dockerBuildFailed", {
          error: snapshotArgs.error,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const buildResult = reuseBuilt
      ? { status: 0, error: undefined, signal: null }
      : spawnSync("bash", snapshotArgs.args, {
          stdio: "inherit",
          cwd: contextDir,
        });

    if (buildResult.error) {
      logger.error("Docker buildx invocation failed", {
        error: buildResult.error.message,
      });
      return fail({
        message: t("post.repository.messages.dockerBuildFailed", {
          error: buildResult.error.message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    if (buildResult.status === 42) {
      return fail({
        message: t("post.repository.messages.buildMemoryExceeded", {
          gb: imagePushEnv.DOCKER_BUILD_MEMORY_GB,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    if (buildResult.status !== 0) {
      const detail =
        buildResult.signal !== null
          ? t("post.repository.messages.buildKilled", {
              signal: buildResult.signal,
            })
          : t("post.repository.messages.buildExitCode", {
              code: buildResult.status ?? -1,
            });
      logger.error("Docker image build failed", {
        exitCode: buildResult.status,
        signal: buildResult.signal,
      });
      return fail({
        message: t("post.repository.messages.dockerBuildFailed", {
          error: detail,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    if (journalPath) {
      recordReleaseStep(journalPath, "built");
    }

    if (
      data.push &&
      (ha || (transferTarget && imagePushEnv.SSH_DEPLOY_SCRIPT))
    ) {
      const [revisionTag] = productionImageTags(data.framework, shortSha);
      const candidate = `${image}:${revisionTag}`;
      const report = join(
        repoRoot,
        ".tmp",
        "ops-deploy",
        sha,
        new Date().toISOString(),
        "candidate",
      );
      if (
        !(await smokeCandidate(
          candidate,
          sha,
          contextDir,
          report,
          logger,
          data.framework,
        ))
      ) {
        return fail({
          message: t("post.repository.messages.drainStepFailed", {
            step: "candidate browser smoke",
            target: candidate,
            error: report,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Candidate browser verification passed", { report });
    }

    // Building runs beside another rollout. From here on the nodes change.
    if (lockTargets.length > 0) {
      const locked = await ImagePushRepository.lockRollout(
        lockTargets,
        `${data.tag} ${shortSha}`,
        data.takeover,
        logger,
        t,
      );
      if (!locked.success) {
        return locked;
      }
      build.unlock = locked.data;
      if (journalPath) {
        retireRollback(journalPath);
      }
    }

    // Server 1 down (or fenced after a failover): --primary=false ships the
    // image straight from this machine to Server 2 and rolls only that node.
    if (data.push && !data.primary) {
      return ImagePushRepository.deploySecondaryOnly(
        {
          refs,
          image,
          tags,
          sha,
          shortSha,
          contextDir,
          startTime,
          remoteCleanup: data.remoteCleanup,
          ha,
        },
        logger,
        t,
      );
    }

    if (transferTarget) {
      // Prod retention only on the configured HA boxes: an explicit
      // --sshTarget is a one-off box whose images are not ours to manage.
      const s1Box = data.sshTarget
        ? undefined
        : ImagePushRepository.retentionBox(
            "s1",
            transferTarget,
            imagePushEnv.SSH_SERVER_PWD,
          );
      if (s1Box) {
        await ImagePushRemoteRetention.beforeLoad(
          s1Box,
          ImagePushRepository.retentionParams(image, data.remoteCleanup),
          logger,
          t,
        );
      }
      const transferResult = await ImagePushRepository.transferViaSsh(
        refs,
        transferTarget,
        logger,
        t,
        imagePushEnv.SSH_SERVER_PWD,
      );
      if (!transferResult.success) {
        return transferResult;
      }

      // Second HA node: only with the default target (an explicit --sshTarget
      // is a one-off single-box push). The image is shipped BEFORE Server 1
      // deploys so the version-skew window between the boxes is just the two
      // recreates, but its tags only move in the node's own deploy script.
      const secondaryTarget =
        data.secondary && !data.sshTarget
          ? imagePushEnv.SSH_SERVER2
          : undefined;
      const s2Box = secondaryTarget
        ? ImagePushRepository.retentionBox(
            "s2",
            secondaryTarget,
            imagePushEnv.SSH_SERVER2_PWD,
          )
        : undefined;
      if (s2Box) {
        await ImagePushRemoteRetention.beforeLoad(
          s2Box,
          ImagePushRepository.retentionParams(image, data.remoteCleanup),
          logger,
          t,
        );
      }
      const secondaryTransfer = secondaryTarget
        ? imagePushEnv.SSH_SERVER2_RELAY_ADDR
          ? await ImagePushRepository.relayToSecondary(
              refs[0] ?? "",
              transferTarget,
              secondaryTarget,
              imagePushEnv.SSH_SERVER2_RELAY_ADDR,
              logger,
              t,
            )
          : await ImagePushRepository.transferViaSsh(
              refs,
              secondaryTarget,
              logger,
              t,
              imagePushEnv.SSH_SERVER2_PWD,
              "secondary",
            )
        : undefined;

      // Drain-based rolling deploy (both HA nodes): each node leaves rotation,
      // finishes its in-flight AI work, is recreated, and only then serves
      // again. See scripts/ha-node-drain.sh and ha/README.md "Deploys".
      const drain =
        data.drain && secondaryTarget
          ? await ImagePushRepository.prepareDrain(
              transferTarget,
              secondaryTarget,
              secondaryTransfer,
              contextDir,
              shortSha,
              { stall: data.drainStall, maxWait: data.drainMaxWait },
              ha,
              logger,
              t,
            )
          : success(undefined);
      if (!drain.success) {
        return drain;
      }
      const drainPlan = drain.data;

      const prior: { box: DrainBox; image: string }[] = [];
      if (ha) {
        const lanes: DrainBox[] = [
          {
            node: "s1",
            settings: ha.s1,
            target: transferTarget,
            password: imagePushEnv.SSH_SERVER_PWD,
            projectDir: ImagePushRepository.projectDirOf(
              imagePushEnv.SSH_DEPLOY_SCRIPT,
            ),
          },
        ];
        if (secondaryTarget && imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT) {
          lanes.push({
            node: "s2",
            settings: ha.s2,
            target: secondaryTarget,
            password: imagePushEnv.SSH_SERVER2_PWD,
            projectDir: ImagePushRepository.projectDirOf(
              imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
            ),
          });
        }
        for (const box of lanes) {
          prior.push({
            box,
            image: await ImagePushRepository.snapshotApp(box),
          });
        }
      }

      const deployPrimary = (
        waitEnv: string,
      ): ReturnType<typeof ImagePushRepository.runDeployScript> =>
        ImagePushRepository.runDeployScript(
          transferTarget,
          contextDir,
          shortSha,
          logger,
          t,
          {
            node: "s1",
            settings: ha?.s1,
            script: imagePushEnv.SSH_DEPLOY_SCRIPT,
            password: imagePushEnv.SSH_SERVER_PWD,
            envPrefix: [
              "NO_GIT_RESET=1",
              `HA_NEW_IMAGE_REF=${shellQuote(refs[0] ?? "")}`,
              !data.sshTarget && imagePushEnv.SSH_SERVER2
                ? "HA_EDGE_CANARY_REQUIRED=1"
                : "",
              waitEnv,
            ]
              .filter(Boolean)
              .join(" "),
          },
        );
      const deployed = (node: HaNode): void => {
        if (journalPath) {
          recordReleaseStep(
            journalPath,
            node === "s1" ? "s1Deployed" : "s2Deployed",
          );
        }
      };
      if (drainPlan && ha) {
        const rolled = await ImagePushRepository.rollPair(
          {
            plan: drainPlan,
            config: ha,
            ref: refs[0] ?? "",
            sha,
            shortSha,
            contextDir,
            deployPrimary,
            deployed,
          },
          logger,
          t,
        );
        if (!rolled.success) {
          return rolled;
        }
      } else {
        const deployResult = await deployPrimary("");
        if (!deployResult.success) {
          return deployResult;
        }
        deployed("s1");
      }
      // A standalone box records readiness here. HA records the revision
      // after its browser checks and any required rejoin.
      if (imagePushEnv.SSH_DEPLOY_SCRIPT && !ha) {
        ImagePushRepository.recordDeployedSha(sha, shortSha, logger, t);
      }
      // Server 1 is healthy on the new image (install-docker.sh health-checked
      // it). Its retention runs after the whole roll, so it never lengthens
      // the window in which one node carries all traffic.
      const retainS1 = async (): Promise<void> => {
        if (s1Box && imagePushEnv.SSH_DEPLOY_SCRIPT && data.remoteCleanup) {
          await ImagePushRemoteRetention.afterDeploy(
            s1Box,
            {
              ...ImagePushRepository.retentionParams(image, true),
              currentTags: tags,
            },
            logger,
            t,
          );
        }
      };

      if (secondaryTarget && secondaryTransfer) {
        if (!drainPlan) {
          const secondaryResult = await ImagePushRepository.rollSecondary(
            transferTarget,
            secondaryTarget,
            secondaryTransfer,
            refs[0] ?? "",
            contextDir,
            shortSha,
            logger,
            t,
            ha?.s2,
          );
          if (!secondaryResult.success) {
            return secondaryResult;
          }
          deployed("s2");
        }
        if (prior.length > 0) {
          const finished = await ImagePushRepository.finishHaRelease(
            sha,
            shortSha,
            prior,
            prior.map(({ box }) => box.node),
            logger,
            t,
          );
          if (!finished.success) {
            return finished;
          }
        }
        await retainS1();
        // Server 2 deployed + health-checked (deploy-ha-node.sh exit 0).
        if (
          s2Box &&
          imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT &&
          data.remoteCleanup
        ) {
          await ImagePushRemoteRetention.afterDeploy(
            s2Box,
            {
              ...ImagePushRepository.retentionParams(image, true),
              currentTags: tags.slice(0, 1),
            },
            logger,
            t,
          );
        }
        return success({
          success: true,
          output: t("post.repository.messages.secondarySuccess", {
            refs: refs.join(", "),
            target: transferTarget,
            secondary: secondaryTarget,
          }),
          resolvedImage: image,
          tags,
          duration: Date.now() - startTime,
        });
      }

      if (prior.length > 0) {
        const finished = await ImagePushRepository.finishHaRelease(
          sha,
          shortSha,
          prior,
          ["s1"],
          logger,
          t,
        );
        if (!finished.success) {
          return finished;
        }
      }
      await retainS1();
      return success({
        success: true,
        output: t("post.repository.messages.sshTransferSuccess", {
          refs: refs.join(", "),
          target: transferTarget,
        }),
        resolvedImage: image,
        tags,
        duration: Date.now() - startTime,
      });
    }

    const output = data.push
      ? t("post.repository.messages.pushSuccess", { refs: refs.join(", ") })
      : t("post.repository.messages.buildSuccess", { refs: refs.join(", ") });

    return success({
      success: true,
      output,
      resolvedImage: image,
      tags,
      duration: Date.now() - startTime,
    });
  }

  /**
   * Transfers the already-built (docker --load'ed) image directly to a
   * server over SSH: `docker save <ref> | gzip | ssh <target> "docker load"`.
   *
   * When a password is set AND the `sshpass` + `gzip` binaries are available,
   * the whole thing runs as ONE shell pipeline via system binaries. This is the
   * only form that survives a multi-GB upload unattended: both ssh2 and a
   * plain-`ssh` child fed by Node's zlib stream stall ~5 min in on a multi-GB
   * push ("unexpected EOF" at the remote `gunzip`), because Node's stream
   * back-pressure over the child stdin pipe starves the upload. A pure
   * shell pipeline (`docker save | gzip -1 | sshpass -e ssh ... "gunzip |
   * docker load"`) keeps the bytes flowing through OS pipes end to end and
   * transfers reliably (proven by the manual deploy command).
   *
   * Falls back to the in-process pipe (Node zlib + streams via `runRemote`)
   * when `sshpass`/`gzip` are unavailable (e.g. Windows / no-sshpass hosts),
   * so those environments still work.
   */
  private static async transferViaSsh(
    refs: string[],
    sshTarget: string,
    logger: EndpointLogger,
    t: ImagePushT,
    password: string | undefined,
    targetMode: "primary" | "secondary" = "primary",
  ): Promise<ResponseType<void>> {
    logger.info(
      t("post.repository.messages.sshTransferStart", {
        refs: refs.join(", "),
        target: sshTarget,
      }),
    );

    // Save only the SHA-tagged ref - docker save with multiple tags of the same
    // image produces one archive but the tag metadata can get lost on load.
    // We retag as :latest explicitly after load so docker compose picks it up.
    const shaRef = refs[0] ?? "";
    const buildLoadCmd = (decompressCmd: string): string =>
      targetMode === "secondary"
        ? buildSecondaryLoadCmd(decompressCmd)
        : buildPrimaryLoadCmd({ shaRef, refs, decompressCmd });

    // Only the shell pipeline survives a large unattended upload (see doc above).
    // It needs a key (SSH_SERVER_KEY) or a password (for `sshpass -e`, which
    // then also needs the `sshpass` binary) plus `gzip`; otherwise fall back
    // to the in-process pipe.
    if (
      (password || ImagePushRepository.sshKeyPath()) &&
      ImagePushRepository.shellPipelineAvailable(password)
    ) {
      return ImagePushRepository.transferViaShellPipeline(
        shaRef,
        refs,
        sshTarget,
        password,
        buildLoadCmd,
        logger,
        t,
      );
    }

    const remoteCmd = buildLoadCmd("gunzip");

    const save = spawn("docker", ["save", shaRef], {
      stdio: ["ignore", "pipe", "inherit"],
      cwd: process.cwd(),
    });
    const saveExit = new Promise<number>((resolve) => {
      save.on("error", () => resolve(-1));
      save.on("close", (code) => resolve(code ?? -1));
    });
    // gzip cuts ~5 GB to ~2 GB in flight; concurrent save|gzip|ssh|gunzip|load
    // is faster than sequential save-then-copy.
    const gzipped = save.stdout.pipe(createGzip({ level: 1 }));

    const remoteResult = await ImagePushRepository.runRemote(
      sshTarget,
      remoteCmd,
      gzipped,
      password,
    );
    const saveCode = await saveExit;

    let error = remoteResult.error;
    if (error === undefined && saveCode !== 0) {
      error = t("post.repository.messages.buildExitCode", { code: saveCode });
    }
    if (error === undefined && remoteResult.exitCode !== 0) {
      error = t("post.repository.messages.buildExitCode", {
        code: remoteResult.exitCode,
      });
    }

    if (error !== undefined) {
      logger.error("SSH image transfer failed", {
        saveExitCode: saveCode,
        remoteExitCode: remoteResult.exitCode,
      });
      return fail({
        message: t("post.repository.messages.sshTransferFailed", {
          target: sshTarget,
          error,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    return success(undefined);
  }

  /**
   * True when `gzip` is callable, plus `sshpass` when a password is in play
   * (key-only auth runs plain `ssh`).
   */
  private static shellPipelineAvailable(password: string | undefined): boolean {
    const hasSshpass =
      !password ||
      spawnSync("sshpass", ["-V"], { stdio: "ignore" }).status === 0;
    const hasGzip =
      spawnSync("gzip", ["--version"], { stdio: "ignore" }).status === 0;
    return hasSshpass && hasGzip;
  }

  /** Probes which optional transfer binaries exist on this workstation. */
  private static localTransferTools(): ReadonlySet<TransferTool> {
    const found = new Set<TransferTool>();
    const checks: Array<{ tool: TransferTool; args: string[] }> = [
      { tool: "zstd", args: ["--version"] },
      { tool: "pigz", args: ["--version"] },
      { tool: "gunzip", args: ["--version"] },
      { tool: "python3", args: ["--version"] },
    ];
    for (const check of checks) {
      if (spawnSync(check.tool, check.args, { stdio: "ignore" }).status === 0) {
        found.add(check.tool);
      }
    }
    return found;
  }

  /**
   * SSH_SERVER_KEY with a leading `~` expanded, when that file exists.
   * Undefined = the ssh client's default identities/agent.
   */
  private static sshKeyPath(): string | undefined {
    const raw = imagePushEnv.SSH_SERVER_KEY;
    if (!raw) {
      return undefined;
    }
    const path =
      raw === "~" || raw.startsWith("~/") ? join(homedir(), raw.slice(1)) : raw;
    return existsSync(path) ? path : undefined;
  }

  /**
   * ssh options that offer SSH_SERVER_KEY first. Publickey runs before
   * password in ssh's default order, so wrapping the same call in
   * `sshpass -e` keeps the password as the fallback when the key is refused.
   */
  private static sshKeyArgs(): string[] {
    const key = ImagePushRepository.sshKeyPath();
    return key ? [`-oIdentityFile=${key}`, "-oIdentitiesOnly=yes"] : [];
  }

  /** Single-quotes a value for safe embedding in a POSIX `sh -c` string. */
  /**
   * Runs the transfer as one OS-level shell pipeline with layer reuse and the
   * fastest mutually supported compression (`zstd` -> `pigz` -> `gzip`):
   *   docker save <sha> [| python3 <filter> <reused...>] | <compress> | ssh ... "<decompress> | docker load"
   * The password is handed to `sshpass` through the SSHPASS env var only -
   * never in argv and never logged. If a layer-reusing delta transfer fails,
   * automatically retries once with the full `docker save` stream.
   */
  private static async transferViaShellPipeline(
    shaRef: string,
    refs: string[],
    sshTarget: string,
    password: string | undefined,
    buildLoadCmd: (decompressCmd: string) => string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const transferStarted = Date.now();
    const { username, host, port } =
      ImagePushRepository.parseSshTarget(sshTarget);
    const q = shellQuote;

    const sshOpts = [
      "-oStrictHostKeyChecking=no",
      "-oServerAliveInterval=30",
      "-oServerAliveCountMax=10000",
      "-oTCPKeepAlive=yes",
      `-oPort=${q(String(port))}`,
      ...ImagePushRepository.sshKeyArgs().map(q),
    ].join(" ");

    const localTools = ImagePushRepository.localTransferTools();
    const inspectResult = spawnSync(
      "docker",
      [
        "image",
        "inspect",
        "--format",
        '{{.Id}}|{{join .RootFS.Layers ","}}',
        shaRef,
      ],
      { encoding: "utf-8", cwd: process.cwd() },
    );
    const sourceMeta =
      inspectResult.status === 0
        ? parseSourceImageInspect(inspectResult.stdout ?? "")
        : undefined;
    const remoteProbe = await ImagePushRepository.runRemote(
      sshTarget,
      buildRemoteTransferProbeCmd(),
      undefined,
      password,
      true,
    );
    const remoteCaps =
      remoteProbe.error === undefined && remoteProbe.exitCode === 0
        ? parseRemoteTransferProbe(remoteProbe.stdout)
        : undefined;

    const compression = chooseCompression({
      senderTools: localTools,
      receiverTools: remoteCaps?.tools ?? new Set<TransferTool>(),
      forceGzipOnly: false,
    });
    const reusable =
      sourceMeta && remoteCaps
        ? selectReusableLayerBlobs({
            source: sourceMeta,
            target: remoteCaps,
            excludeRef: shaRef,
          })
        : {
            omittableBlobHexes: [],
            reusableLayerCount: 0,
            totalLayerCount: sourceMeta?.layers.length ?? 0,
          };

    const runPipeline = async (
      omittableBlobHexes: string[],
    ): Promise<number> => {
      const producer = buildSaveProducerPipeline({
        shaRef,
        omittableBlobHexes,
        senderHasPython3: localTools.has("python3"),
        compressCmd: compression.compressCmd,
      });
      const loadCmd = buildLoadCmd(compression.decompressCmd);
      const lock = ImagePushRepository.rolloutLocks.get(sshTarget);
      const remoteCmd = lock ? await lock.guard(loadCmd) : loadCmd;
      const pipeline =
        `set -o pipefail; ${producer} | ` +
        `${password ? "sshpass -e " : ""}ssh ${sshOpts} ${q(`${username}@${host}`)} ${q(remoteCmd)}`;

      return await new Promise<number>((resolve) => {
        const child = spawn("bash", ["-c", pipeline], {
          stdio: "inherit",
          cwd: process.cwd(),
          // SSHPASS reaches sshpass via the env only - never argv, never logs.
          env: { ...process.env, SSHPASS: password ?? "" },
        });
        child.on("error", () => resolve(-1));
        child.on("close", (code) => resolve(code ?? -1));
      });
    };

    const useDelta =
      reusable.omittableBlobHexes.length > 0 && localTools.has("python3");
    logger.info("SSH image transfer plan", {
      target: sshTarget,
      mode: useDelta ? "delta" : "full",
      reusedLayers: useDelta ? reusable.reusableLayerCount : 0,
      totalLayers: reusable.totalLayerCount,
      compression: compression.codec,
    });

    let exitCode = await runPipeline(
      useDelta ? reusable.omittableBlobHexes : [],
    );
    if (exitCode !== 0 && useDelta) {
      logger.warn(
        "Delta SSH image transfer failed; retrying with full image stream",
        { target: sshTarget, exitCode, compression: compression.codec },
      );
      exitCode = await runPipeline([]);
    }

    if (exitCode !== 0) {
      logger.error("SSH image transfer failed", {
        refs,
        pipelineExitCode: exitCode,
      });
      return fail({
        message: t("post.repository.messages.sshTransferFailed", {
          target: sshTarget,
          error: t("post.repository.messages.buildExitCode", {
            code: exitCode,
          }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    logger.info("SSH image transfer completed", {
      target: sshTarget,
      compression: compression.codec,
      durationSeconds: Math.round((Date.now() - transferStarted) / 1000),
    });
    return success(undefined);
  }

  /**
   * Ships the image Server 1 already holds to Server 2 box-to-box (SSH over
   * the public IPs), instead of uploading it a second time from this
   * machine.
   *
   * Transport is plain SSH over TCP between the public IPs (`docker save [|
   * delta filter] | pigz/gzip | ssh`), using Server 1's dedicated key
   * /root/.ssh/ha-image-relay, which Server 2 pins to
   * `restrict,from="<Server 1 IPs>",command="systemd-run --scope --quiet --collect -p CPUWeight=1 -p IOWeight=1 --nice=19 sh -c 'gunzip | docker load'"`. Not over
   * WireGuard: the multi-GB image transfer shares the replication and
   * control link, and one-way UDP loss followed such a transfer on 2026-11-13.
   * Never use an `nc -l` listener
   * or any tunnel/relay binary (nc, socat, wstunnel, chisel, ...) here:
   * Hostinger's in-VM malware scanner flags such processes and hard-stops the
   * VPS (it did so to Server 1 on 2026-11-12 for wstunnel).
   * One-time setup per box pair: ha/README.md "Image relay".
   */
  private static async relayToSecondary(
    shaRef: string,
    primaryTarget: string,
    secondaryTarget: string,
    relayAddr: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const relayStarted = Date.now();
    const [senderProbe, receiverProbe] = await Promise.all([
      ImagePushRepository.runRemote(
        primaryTarget,
        buildSenderInspectCmd(shaRef),
        undefined,
        imagePushEnv.SSH_SERVER_PWD,
        true,
      ),
      ImagePushRepository.runRemote(
        secondaryTarget,
        buildRemoteTransferProbeCmd(),
        undefined,
        imagePushEnv.SSH_SERVER2_PWD,
        true,
      ),
    ]);

    const senderInfo =
      senderProbe.error === undefined && senderProbe.exitCode === 0
        ? parseSenderInspect(senderProbe.stdout)
        : { tools: new Set<TransferTool>(), source: undefined };
    const receiverCaps =
      receiverProbe.error === undefined && receiverProbe.exitCode === 0
        ? parseRemoteTransferProbe(receiverProbe.stdout)
        : undefined;
    const reusable =
      senderInfo.source && receiverCaps
        ? selectReusableLayerBlobs({
            source: senderInfo.source,
            target: receiverCaps,
            excludeRef: shaRef,
          })
        : {
            omittableBlobHexes: [],
            reusableLayerCount: 0,
            totalLayerCount: senderInfo.source?.layers.length ?? 0,
          };

    const relayPlan = buildSecondaryRelayCmd({
      shaRef,
      relayAddr,
      omittableBlobHexes: reusable.omittableBlobHexes,
      senderTools: senderInfo.tools,
    });
    logger.info("Relaying image from primary to secondary over public SSH", {
      primary: primaryTarget,
      secondary: secondaryTarget,
      relayAddr,
      mode: relayPlan.deltaActive ? "delta" : "full",
      reusedLayers: relayPlan.deltaActive ? reusable.reusableLayerCount : 0,
      totalLayers: reusable.totalLayerCount,
      compression: relayPlan.compression.codec,
    });

    let sender = await ImagePushRepository.runRemote(
      primaryTarget,
      relayPlan.cmd,
      undefined,
      imagePushEnv.SSH_SERVER_PWD,
    );
    if (
      (sender.error !== undefined || sender.exitCode !== 0) &&
      relayPlan.deltaActive
    ) {
      logger.warn(
        "Delta S1->S2 image relay failed; retrying with full image stream",
        {
          relayAddr,
          exitCode: sender.exitCode,
          error: sender.error,
          compression: relayPlan.compression.codec,
        },
      );
      const fullRelay = buildSecondaryRelayCmd({
        shaRef,
        relayAddr,
        omittableBlobHexes: [],
        senderTools: senderInfo.tools,
      });
      sender = await ImagePushRepository.runRemote(
        primaryTarget,
        fullRelay.cmd,
        undefined,
        imagePushEnv.SSH_SERVER_PWD,
      );
    }

    if (sender.error !== undefined || sender.exitCode !== 0) {
      return fail({
        message: t("post.repository.messages.sshTransferFailed", {
          target: secondaryTarget,
          error:
            sender.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: sender.exitCode,
            }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    logger.info("Secondary image relay completed", {
      secondary: secondaryTarget,
      relayAddr,
      compression: relayPlan.compression.codec,
      durationSeconds: Math.round((Date.now() - relayStarted) / 1000),
    });
    return success(undefined);
  }

  /**
   * `--primary=false`: Server 1 is down (or fenced after ha-failover promote),
   * so the image goes from this machine straight to Server 2 (slow home
   * uplink, no box-to-box relay) and only Server 2 is rolled. Server 1's .env
   * is not copied (it is unreachable); the node keeps its current .env plus
   * .ha-overrides, so after a failover the app stays on its local backends and
   * runs migrations itself (HA_DB_SETUP=true).
   */
  private static async deploySecondaryOnly(
    build: {
      refs: string[];
      image: string;
      tags: string[];
      sha: string;
      shortSha: string;
      contextDir: string;
      startTime: number;
      remoteCleanup: boolean;
      ha: HaDeployConfig | undefined;
    },
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<ImagePushResponseOutput>> {
    const secondaryTarget = imagePushEnv.SSH_SERVER2;
    if (!secondaryTarget) {
      return fail({
        message: t("post.repository.messages.secondaryOnlyMissing"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const shaRef = build.refs[0] ?? "";
    const s2Box = ImagePushRepository.retentionBox(
      "s2",
      secondaryTarget,
      imagePushEnv.SSH_SERVER2_PWD,
    );
    await ImagePushRemoteRetention.beforeLoad(
      s2Box,
      ImagePushRepository.retentionParams(build.image, build.remoteCleanup),
      logger,
      t,
    );
    const transfer = await ImagePushRepository.transferViaSsh(
      build.refs,
      secondaryTarget,
      logger,
      t,
      imagePushEnv.SSH_SERVER2_PWD,
      "secondary",
    );
    const box: DrainBox = {
      node: "s2",
      settings: build.ha?.s2,
      target: secondaryTarget,
      password: imagePushEnv.SSH_SERVER2_PWD,
      projectDir: ImagePushRepository.projectDirOf(
        imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
      ),
    };
    const previous = build.ha ? await ImagePushRepository.snapshotApp(box) : "";
    const rolled = await ImagePushRepository.rollSecondary(
      undefined,
      secondaryTarget,
      transfer,
      shaRef,
      build.contextDir,
      build.shortSha,
      logger,
      t,
      build.ha?.s2,
    );
    if (!rolled.success) {
      return rolled;
    }
    const rejoined = await ImagePushRepository.rejoinSecondaryOnly(
      secondaryTarget,
      build.sha,
      build.contextDir,
      build.ha,
      logger,
      t,
    );
    if (!rejoined.success) {
      return rejoined;
    }
    if (build.ha) {
      // S1 can be CPU-shed but still reachable at its pinned address.
      const primary = await ImagePushRepository.readRunningNode(
        "s1",
        build.ha.s1,
      );
      const finished = await ImagePushRepository.finishHaRelease(
        build.sha,
        build.shortSha,
        [{ box, image: previous }],
        primary ? ["s1", "s2"] : ["s2"],
        logger,
        t,
      );
      if (!finished.success) {
        return finished;
      }
    } else {
      ImagePushRepository.recordDeployedSha(
        build.sha,
        build.shortSha,
        logger,
        t,
      );
    }
    if (imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT && build.remoteCleanup) {
      await ImagePushRemoteRetention.afterDeploy(
        s2Box,
        {
          ...ImagePushRepository.retentionParams(build.image, true),
          currentTags: build.tags.slice(0, 1),
        },
        logger,
        t,
      );
    }
    return success({
      success: true,
      output: t("post.repository.messages.secondaryOnlySuccess", {
        refs: build.refs.join(", "),
        secondary: secondaryTarget,
      }),
      resolvedImage: build.image,
      tags: build.tags,
      duration: Date.now() - build.startTime,
    });
  }

  /**
   * Rolls the second HA node after Server 1 is live: copies Server 1's .env
   * across, then runs SSH_SERVER2_DEPLOY_SCRIPT (synced from the commit), which
   * retags, recreates, health-checks and auto-rolls-back on its own.
   * `primaryTarget` undefined = Server 1 is down: no .env copy.
   */
  private static async rollSecondary(
    primaryTarget: string | undefined,
    secondaryTarget: string,
    transfer: ResponseType<void>,
    shaRef: string,
    contextDir: string,
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
    settings: string | undefined,
  ): Promise<ResponseType<void>> {
    const secondaryFailed = (cause: ResponseType<void>): ResponseType<void> =>
      fail({
        message: primaryTarget
          ? t("post.repository.messages.secondaryFailed", {
              target: primaryTarget,
              secondary: secondaryTarget,
              error: cause.success ? "" : cause.message,
            })
          : t("post.repository.messages.secondaryOnlyFailed", {
              secondary: secondaryTarget,
              error: cause.success ? "" : cause.message,
            }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: cause.success ? undefined : cause,
      });

    if (!transfer.success) {
      return secondaryFailed(transfer);
    }
    logger.info(
      t("post.repository.messages.secondaryStart", {
        target: secondaryTarget,
      }),
    );

    const prepared = await ImagePushRepository.prepareSecondary(
      primaryTarget,
      secondaryTarget,
      contextDir,
      t,
    );
    if (!prepared.success) {
      return secondaryFailed(prepared);
    }
    const deployResult = await ImagePushRepository.deploySecondary(
      secondaryTarget,
      shaRef,
      contextDir,
      shortSha,
      settings,
      "",
      logger,
      t,
    );
    return deployResult.success ? deployResult : secondaryFailed(deployResult);
  }

  /** Files and environment Server 2 needs before its app is recreated. */
  private static async prepareSecondary(
    primaryTarget: string | undefined,
    secondaryTarget: string,
    contextDir: string,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const script = imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT;
    if (!script) {
      return success(undefined);
    }
    const files = await ImagePushRepository.syncSecondaryHaFiles(
      secondaryTarget,
      script,
      contextDir,
      t,
    );
    return files.success && primaryTarget
      ? await ImagePushRepository.copyPrimaryEnv(
          primaryTarget,
          secondaryTarget,
          script,
          t,
        )
      : files;
  }

  private static deploySecondary(
    secondaryTarget: string,
    shaRef: string,
    contextDir: string,
    shortSha: string,
    settings: string | undefined,
    waitEnv: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    return ImagePushRepository.runDeployScript(
      secondaryTarget,
      contextDir,
      shortSha,
      logger,
      t,
      {
        node: "s2",
        settings,
        script: imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT,
        password: imagePushEnv.SSH_SERVER2_PWD,
        envPrefix:
          `NO_GIT_RESET=1 HA_IMAGE_TAG=${shellQuote(imagePushEnv.SSH_SERVER2_IMAGE_TAG)} HA_NEW_IMAGE_REF=${shellQuote(shaRef)} ${waitEnv}`.trimEnd(),
      },
    );
  }

  /**
   * Rolls a release across the pair. pair-roll.ts reads both nodes before
   * every step, so a resumed release leaves a node on this image alone and
   * finishes the other one, whatever step the earlier run stopped at.
   */
  private static async rollPair(
    release: {
      plan: DrainPlan;
      config: HaDeployConfig;
      ref: string;
      sha: string;
      shortSha: string;
      contextDir: string;
      deployPrimary: (waitEnv: string) => Promise<ResponseType<void>>;
      deployed: (node: HaNode) => void;
    },
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const { plan, config, ref, sha, shortSha, contextDir } = release;
    const refused = (error: string): ErrorResponseType =>
      fail({
        message: t("post.repository.messages.drainPreflightFailed", {
          target: "HA",
          error,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    // The checkout's inspection, not the release's: an older commit may be
    // resumed by a newer tool.
    const scripts = mkdtempSync(join(tmpdir(), "ha-scripts-"));
    try {
      if (!ImagePushRepository.exportHaScripts("HEAD", scripts)) {
        return refused(ROLLBACK_SCRIPT);
      }
      const read = (): Promise<PairInspection> =>
        ImagePushRepository.inspectPair(config, scripts);
      const [pair, s1, s2] = await Promise.all([
        read(),
        ImagePushRepository.loadedImage(plan.s1, ref),
        ImagePushRepository.loadedImage(plan.s2, ref),
      ]);
      const nodes = planRelease(pair, { s1, s2 });
      if (!nodes || !s1 || !s2) {
        return refused("nodeUnavailable");
      }

      let failure: ErrorResponseType | undefined;
      const passed = (step: ResponseType<void>): boolean => {
        if (!step.success) {
          failure ??= step;
          logger.error("Release step failed", { error: step.message });
        }
        return step.success;
      };
      let prepared = false;
      const prepare = async (node: HaNode): Promise<boolean> => {
        if (node === "s2" && !prepared) {
          prepared = passed(
            await ImagePushRepository.prepareSecondary(
              plan.s1.target,
              plan.s2.target,
              contextDir,
              t,
            ),
          );
          return prepared;
        }
        return true;
      };
      const traffic = ImagePushRepository.trafficSteps(
        plan,
        () =>
          existsSync(join(contextDir, STAGE_ASSETS_SCRIPT))
            ? `stage-assets ${shellQuote(ref)}`
            : null,
        passed,
        logger,
        t,
      );
      let undeployed: HaNode | undefined;
      const outcome = await runPairRoll(sha, nodes, {
        ...traffic,
        read,
        drain: async (node, alreadyDrained) =>
          (await prepare(node)) && (await traffic.drain(node, alreadyDrained)),
        swap: async (from, to) =>
          (await prepare(to)) && (await traffic.swap(from, to)),
        restore: async (node) => {
          if (!(await prepare(node))) {
            return false;
          }
          const waitEnv = ImagePushRepository.drainEnv(plan);
          const done = passed(
            node === "s1"
              ? await release.deployPrimary(waitEnv)
              : await ImagePushRepository.deploySecondary(
                  plan.s2.target,
                  ref,
                  contextDir,
                  shortSha,
                  config.s2,
                  waitEnv,
                  logger,
                  t,
                ),
          );
          if (done) {
            release.deployed(node);
          } else {
            undeployed = node;
          }
          return done;
        },
        recover: async (node) => {
          undeployed = undefined;
          await traffic.recover(node);
        },
      });
      if (!outcome) {
        return success(undefined);
      }
      if (!failure) {
        return refused(outcome);
      }
      return undeployed
        ? ImagePushRepository.leftDrained(plan[undeployed], failure, t)
        : failure;
    } finally {
      rmSync(scripts, { recursive: true, force: true });
    }
  }

  /** The image ID behind `ref` on a box. IDs differ between the two hosts. */
  private static async loadedImage(
    box: DrainBox,
    ref: string,
  ): Promise<string> {
    const result = await ImagePushRepository.runRemote(
      box.target,
      haScriptCommand(
        box.node,
        box.settings,
        `docker image inspect -f '{{.Id}}' ${shellQuote(ref)}`,
      ),
      undefined,
      box.password,
      true,
    );
    return result.exitCode === 0 && !result.error ? result.stdout.trim() : "";
  }

  /**
   * `--primary=false` after a healthy Server 2 roll: put Server 2 back into
   * rotation on both boxes (`edge-off s2 --wait`, canary-gated), like the end
   * of the full rolling deploy. A full roll whose Server 2 step failed leaves
   * `drain.s2` on both boxes, and the Server 2 retry must clear it. A healthy
   * Server 1 on a different build keeps Server 2 as it is (no mixed builds);
   * an unreachable Server 1 only gets a reminder for when it is back.
   */
  private static async rejoinSecondaryOnly(
    secondaryTarget: string,
    sha: string,
    contextDir: string,
    ha: HaDeployConfig | undefined,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const secondaryScript = imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT;
    if (!secondaryScript || !existsSync(join(contextDir, DRAIN_SCRIPT))) {
      return success(undefined);
    }
    const drainFiles = haReleaseFiles(contextDir);
    const s2: DrainBox = {
      node: "s2",
      settings: ha?.s2,
      target: secondaryTarget,
      password: imagePushEnv.SSH_SERVER2_PWD,
      projectDir: ImagePushRepository.projectDirOf(secondaryScript),
    };
    const s2Synced = await ImagePushRepository.syncHaFiles(
      s2.target,
      s2.projectDir,
      contextDir,
      drainFiles,
      s2.password,
      t,
    );
    if (!s2Synced.success) {
      return ImagePushRepository.leftDrained(s2, s2Synced, t);
    }

    const primaryTarget = imagePushEnv.SSH_SERVER;
    const primaryScript = imagePushEnv.SSH_DEPLOY_SCRIPT;
    const s1: DrainBox | undefined =
      primaryTarget && primaryScript
        ? {
            node: "s1",
            settings: ha?.s1,
            target: primaryTarget,
            password: imagePushEnv.SSH_SERVER_PWD,
            projectDir: ImagePushRepository.projectDirOf(primaryScript),
          }
        : undefined;
    const primary = s1
      ? await ImagePushRepository.primaryRejoinState(
          s1,
          contextDir,
          drainFiles,
          t,
        )
      : { kind: "unreachable" as const };

    const plan = planSecondaryRejoin(primary, sha);
    if (plan.action === "keepDrained") {
      logger.warn(
        t("post.repository.messages.secondaryOnlyMixedBuild", {
          primary: plan.primaryRevision.slice(0, 10),
          secondary: sha.slice(0, 10),
        }),
      );
      return success(undefined);
    }
    const healthy = await ImagePushRepository.drainStep(s2, "local-probe", t);
    if (!healthy.success) {
      return ImagePushRepository.leftDrained(s2, healthy, t);
    }
    for (const node of plan.boxes) {
      const box = node === "s1" ? s1 : s2;
      if (!box) {
        continue;
      }
      const off = await ImagePushRepository.drainStep(
        box,
        "edge-off s2 --wait",
        t,
      );
      if (off.success) {
        continue;
      }
      // A Server 1 that does not serve has already dropped the marker (the
      // wait failed, not the undrain): Server 2 carries the traffic anyway.
      if (box.node === "s1" && primary.kind !== "serving") {
        logger.warn(off.message);
        continue;
      }
      return ImagePushRepository.leftDrained(s2, off, t);
    }
    if (primary.kind === "unreachable") {
      logger.warn(
        t("post.repository.messages.secondaryOnlyPrimaryUnreachable", {
          target: primaryTarget ?? "Server 1",
        }),
      );
    }
    return success(undefined);
  }

  /** Server 1's reachability, health and running revision (read-only). */
  private static async primaryRejoinState(
    s1: DrainBox,
    contextDir: string,
    drainFiles: { from: string; to: string }[],
    t: ImagePushT,
  ): Promise<PrimaryRejoinState> {
    const synced = await ImagePushRepository.syncHaFiles(
      s1.target,
      s1.projectDir,
      contextDir,
      drainFiles,
      s1.password,
      t,
    );
    if (!synced.success) {
      return { kind: "unreachable" };
    }
    const healthy = await ImagePushRepository.drainStep(s1, "local-probe", t);
    if (!healthy.success) {
      return { kind: "unhealthy" };
    }
    const revision = await ImagePushRepository.runRemote(
      s1.target,
      haScriptCommand(
        "s1",
        s1.settings,
        `cd ${shellQuote(s1.projectDir)} && bash ${DRAIN_SCRIPT} revision < /dev/null`,
      ),
      undefined,
      s1.password,
      true,
    );
    return {
      kind: "serving",
      revision:
        revision.error === undefined && revision.exitCode === 0
          ? revision.stdout.trim()
          : "",
    };
  }

  // ==========================================================================
  // Drain-based rolling deploy
  // ==========================================================================

  /**
   * Ships scripts/ha-node-drain.sh to both boxes for rollPair. Returns undefined (deploy without drain) when
   * the commit predates the drain script or the boxes lack their deploy
   * scripts.
   */
  private static async prepareDrain(
    primaryTarget: string,
    secondaryTarget: string,
    secondaryTransfer: ResponseType<void> | undefined,
    contextDir: string,
    shortSha: string,
    limits: Pick<DrainPlan, "stall" | "maxWait">,
    ha: HaDeployConfig | undefined,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<DrainPlan | undefined>> {
    const primaryScript = imagePushEnv.SSH_DEPLOY_SCRIPT;
    const secondaryScript = imagePushEnv.SSH_SERVER2_DEPLOY_SCRIPT;
    if (!primaryScript || !secondaryScript) {
      return success(undefined);
    }
    if (!existsSync(join(contextDir, DRAIN_SCRIPT))) {
      logger.warn(
        t("post.repository.messages.drainScriptMissing", { sha: shortSha }),
      );
      return success(undefined);
    }
    // Draining Server 1 only to find Server 2 cannot take the new image
    // would leave a half-rolled pair: stop before touching anything.
    if (secondaryTransfer && !secondaryTransfer.success) {
      return secondaryTransfer;
    }
    const plan: DrainPlan = {
      ...limits,
      s1: {
        node: "s1",
        settings: ha?.s1,
        target: primaryTarget,
        password: imagePushEnv.SSH_SERVER_PWD,
        projectDir: ImagePushRepository.projectDirOf(primaryScript),
      },
      s2: {
        node: "s2",
        settings: ha?.s2,
        target: secondaryTarget,
        password: imagePushEnv.SSH_SERVER2_PWD,
        projectDir: ImagePushRepository.projectDirOf(secondaryScript),
      },
    };
    for (const box of [plan.s1, plan.s2]) {
      const synced = await ImagePushRepository.syncHaFiles(
        box.target,
        box.projectDir,
        contextDir,
        haReleaseFiles(contextDir),
        box.password,
        t,
      );
      if (!synced.success) {
        return synced;
      }
    }
    return success(plan);
  }

  /** Both boxes confirm that `node` may leave rotation (nothing changes). */
  private static async drainPreflight(
    plan: DrainPlan,
    node: HaNode,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    for (const box of [plan.s1, plan.s2]) {
      const pre = await ImagePushRepository.drainStep(
        box,
        `preflight ${node}`,
        t,
      );
      if (!pre.success) {
        return fail({
          message: t("post.repository.messages.drainPreflightFailed", {
            target: box.target,
            error: pre.message,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
          cause: pre,
        });
      }
    }
    return success(undefined);
  }

  /**
   * Takes `node` out of rotation on both boxes. `keepDrain`: it was already
   * out before this rollout, so a failure leaves it there.
   */
  private static async drainNode(
    plan: DrainPlan,
    node: HaNode,
    logger: EndpointLogger,
    t: ImagePushT,
    keepDrain = false,
  ): Promise<ResponseType<void>> {
    const own = plan[node];
    const peer = node === "s1" ? plan.s2 : plan.s1;
    // The node keeps serving while its older AI runs finish; only its new AI
    // runs start on the peer. Skipped (logged) on an edge without the route.
    logger.info(
      t("post.repository.messages.drainSoft", {
        node: serverLabel(node),
        peer: serverLabel(peer.node),
        stall: plan.stall,
        maxWait: plan.maxWait,
      }),
    );
    const soft = await ImagePushRepository.softDrain(own, t);
    if (!soft.success) {
      // soft-drain lifted its own marker and drain request on the way out.
      return soft;
    }
    logger.info(
      t("post.repository.messages.drainStart", {
        node: serverLabel(node),
        stall: plan.stall,
        maxWait: plan.maxWait,
      }),
    );
    for (const box of [peer, own]) {
      const on = await ImagePushRepository.drainStep(box, `edge-on ${node}`, t);
      if (!on.success) {
        if (keepDrain) {
          return on;
        }
        // Best-effort revert on both boxes, then stop.
        for (const undo of [plan.s1, plan.s2]) {
          await ImagePushRepository.drainStep(undo, `edge-off ${node}`, t);
        }
        await ImagePushRepository.drainStep(own, "soft-undrain", t);
        return on;
      }
    }
    return success(undefined);
  }

  /** Every move of traffic away from a node starts here. */
  private static async softDrain(
    box: DrainBox,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    return ImagePushRepository.rolloutStopped
      ? fail({
          message: t("post.repository.messages.rolloutStopped"),
          errorType: ErrorResponseTypes.CONFLICT,
        })
      : await ImagePushRepository.drainStep(box, "soft-drain", t);
  }

  /** Env for a deploy script that runs `ha-node-drain.sh app-wait`. */
  private static drainEnv(plan: DrainPlan): string {
    return `HA_DRAIN_WAIT=1 HA_DRAIN_STALL=${String(plan.stall)} HA_DRAIN_MAX_WAIT=${String(plan.maxWait)}`;
  }

  /**
   * `from` rolled: it takes the traffic back. When the edge of `to` has the
   * ai-drain route, `to` stays in rotation and only hands its NEW AI runs to
   * `from` until its older AI runs finish (soft swap + soft drain), so a long
   * agent run on `to` never leaves `from` serving alone for an open-ended
   * time; then the full drain only waits for short requests.
   * Without the route: the one-step swap (`to` leaves rotation at once).
   */
  private static async drainSwap(
    plan: DrainPlan,
    logger: EndpointLogger,
    t: ImagePushT,
    from: HaNode = "s1",
  ): Promise<ResponseType<void>> {
    const fromBox = plan[from];
    const toBox = from === "s1" ? plan.s2 : plan.s1;
    const to = toBox.node;
    const softCapable = await ImagePushRepository.drainStep(
      toBox,
      "ai-drain-supported",
      t,
    );
    if (!softCapable.success) {
      return await ImagePushRepository.drainSwapFull(plan, logger, t, from);
    }
    logger.info(
      t("post.repository.messages.drainSoft", {
        node: serverLabel(to),
        peer: serverLabel(from),
        stall: plan.stall,
        maxWait: plan.maxWait,
      }),
    );
    // The returning node's box first: it refuses (changing nothing) when its
    // new app fails the DB-backed probe, which leaves its peer serving.
    const fromSide = await ImagePushRepository.drainStep(
      fromBox,
      `soft-swap ${from} ${to}`,
      t,
    );
    if (!fromSide.success) {
      return ImagePushRepository.leftDrained(fromBox, fromSide, t);
    }
    const toSide = await ImagePushRepository.drainStep(
      toBox,
      `soft-swap ${from} ${to}`,
      t,
    );
    if (!toSide.success) {
      // Both nodes serve (mixed builds) with nothing handed over: stop loudly.
      return toSide;
    }
    const soft = await ImagePushRepository.softDrain(toBox, t);
    if (!soft.success && ImagePushRepository.rolloutStopped) {
      return soft; // Both nodes serve; `ops-deploy --mode=resume` goes on here.
    }
    // Then the full drain of `to`: the peer's box first, its own last.
    for (const box of [fromBox, toBox]) {
      const on = await ImagePushRepository.drainStep(box, `edge-on ${to}`, t);
      if (!on.success) {
        // `from` is not serving its own traffic: `to` keeps serving.
        await ImagePushRepository.drainStep(fromBox, `edge-off ${to}`, t);
        await ImagePushRepository.drainStep(toBox, "soft-undrain", t);
        return on;
      }
    }
    if (!soft.success) {
      // Stuck AI work on `to` (soft-drain lifted its marker): it stays out
      // of rotation on the old build, `from` serves, like a failed drain.
      return ImagePushRepository.leftDrained(toBox, soft, t);
    }
    return success(undefined);
  }

  /** The one-step swap: `from` takes the traffic, `to` leaves rotation. */
  private static async drainSwapFull(
    plan: DrainPlan,
    logger: EndpointLogger,
    t: ImagePushT,
    from: HaNode = "s1",
  ): Promise<ResponseType<void>> {
    const fromBox = plan[from];
    const toBox = from === "s1" ? plan.s2 : plan.s1;
    const to = toBox.node;
    logger.info(
      t("post.repository.messages.drainSwap", {
        from: serverLabel(from),
        to: serverLabel(to),
        stall: plan.stall,
        maxWait: plan.maxWait,
      }),
    );
    // The returning node's box first: it refuses (changing nothing) when its
    // new app fails the DB-backed probe, which leaves its peer serving.
    const fromSide = await ImagePushRepository.drainStep(
      fromBox,
      `swap ${from} ${to}`,
      t,
    );
    if (!fromSide.success) {
      return ImagePushRepository.leftDrained(fromBox, fromSide, t);
    }
    const toSide = await ImagePushRepository.drainStep(
      toBox,
      `swap ${from} ${to}`,
      t,
    );
    if (!toSide.success) {
      // `to` could not drain itself: undo the DNS half of the swap on both
      // boxes (both nodes in rotation, mixed builds) and stop loudly.
      await ImagePushRepository.drainStep(fromBox, `edge-off ${to}`, t);
      await ImagePushRepository.drainStep(toBox, `edge-off ${from}`, t);
      return toSide;
    }
    return success(undefined);
  }

  /** Put `box` back into rotation on both boxes (local probe first). */
  private static async undrainNode(
    plan: DrainPlan,
    box: DrainBox,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const healthy = await ImagePushRepository.drainStep(box, "local-probe", t);
    if (!healthy.success) {
      return ImagePushRepository.leftDrained(box, healthy, t);
    }
    // The node's own box first: it warms the app up before Caddy routes to it.
    const order = box.node === "s1" ? [plan.s1, plan.s2] : [plan.s2, plan.s1];
    for (const each of order) {
      const off = await ImagePushRepository.drainStep(
        each,
        `edge-off ${box.node} --wait`,
        t,
      );
      if (!off.success) {
        return off;
      }
    }
    return success(undefined);
  }

  private static leftDrained(
    box: DrainBox,
    cause: ErrorResponseType,
    t: ImagePushT,
  ): ErrorResponseType {
    return fail({
      message: t("post.repository.messages.drainLeftDrained", {
        node: box.node,
        error: cause.message,
      }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
      cause,
    });
  }

  /** Run one scripts/ha-node-drain.sh verb on a box. */
  private static async drainStep(
    box: DrainBox,
    args: string,
    t: ImagePushT,
    envPrefix = "",
  ): Promise<ResponseType<void>> {
    const result = await ImagePushRepository.runRemote(
      box.target,
      haScriptCommand(
        box.node,
        box.settings,
        `cd ${shellQuote(box.projectDir)} && ${envPrefix} bash ${DRAIN_SCRIPT} ${args} < /dev/null`,
      ),
      undefined,
      box.password,
    );
    if (result.error !== undefined || result.exitCode !== 0) {
      return fail({
        message: t("post.repository.messages.drainStepFailed", {
          step: args,
          target: box.target,
          error:
            result.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: result.exitCode,
            }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    return success(undefined);
  }

  /** `/opt/next-vibe/scripts/deploy.sh` -> `/opt/next-vibe`. */
  private static projectDirOf(script: string): string {
    const scriptDir = script.split("/").slice(0, -1).join("/") || "/";
    return scriptDir.endsWith("/scripts")
      ? scriptDir.slice(0, -"/scripts".length)
      : scriptDir;
  }

  /**
   * Streams Server 1's prod .env straight into `<project>/.env.from-s1` on
   * Server 2 (one OS pipeline: ssh S1 cat | ssh S2 cat >). The secrets pass
   * through this process's pipes only: never written locally, never logged.
   * deploy-ha-node.sh merges it with the node's own infra overrides.
   */
  private static async copyPrimaryEnv(
    primaryTarget: string,
    secondaryTarget: string,
    secondaryScript: string,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const q = shellQuote;
    const scriptDir = secondaryScript.split("/").slice(0, -1).join("/") || "/";
    const projectDir = scriptDir.endsWith("/scripts")
      ? scriptDir.slice(0, -"/scripts".length)
      : scriptDir;
    const sshPart = (
      target: string,
      passwordVar: string,
      hasPassword: boolean,
      cmd: string,
    ): string => {
      const { username, host, port } =
        ImagePushRepository.parseSshTarget(target);
      const keyOpts = ImagePushRepository.sshKeyArgs()
        .map((arg) => `${q(arg)} `)
        .join("");
      const opts = `-oStrictHostKeyChecking=no ${keyOpts}-oPort=${q(String(port))} ${q(`${username}@${host}`)} ${q(cmd)}`;
      return hasPassword
        ? `SSHPASS="$${passwordVar}" sshpass -e ssh ${opts}`
        : `ssh ${opts}`;
    };
    const p1 = imagePushEnv.SSH_SERVER_PWD;
    const p2 = imagePushEnv.SSH_SERVER2_PWD;
    const pipeline = `set -o pipefail; ${sshPart(primaryTarget, "HA_P1", Boolean(p1), `cat ${q(imagePushEnv.SSH_SERVER_ENV_PATH)}`)} | ${sshPart(
      secondaryTarget,
      "HA_P2",
      Boolean(p2),
      `umask 077 && cat > ${q(`${projectDir}/.env.from-s1`)}`,
    )}`;

    const exitCode = await new Promise<number>((resolve) => {
      const child = spawn("bash", ["-c", pipeline], {
        // stdout stays a pipe we never read; only stderr reaches the terminal.
        stdio: ["ignore", "ignore", "inherit"],
        env: { ...process.env, HA_P1: p1 ?? "", HA_P2: p2 ?? "" },
      });
      child.on("error", () => resolve(-1));
      child.on("close", (code) => resolve(code ?? -1));
    });
    if (exitCode !== 0) {
      return fail({
        message: t("post.repository.messages.envSyncFailed", {
          error: t("post.repository.messages.scriptRemoteExit", {
            code: exitCode,
          }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    return success(undefined);
  }

  /**
   * Ships the HA support files the secondary's deploy script depends on from
   * the EXPORTED COMMIT TREE (like syncDeployScript): the .env merger and the
   * Server 2 compose overlay. Without this the node kept whatever copy was
   * scp'd once by hand. Atomic per file (`.incoming` + mv); files missing from
   * an older commit are skipped and the node keeps its current copy.
   */
  private static async syncSecondaryHaFiles(
    secondaryTarget: string,
    secondaryScript: string,
    contextDir: string,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    return await ImagePushRepository.syncHaFiles(
      secondaryTarget,
      ImagePushRepository.projectDirOf(secondaryScript),
      contextDir,
      [
        { from: "ha/scripts/merge-env.py", to: "ha/scripts/merge-env.py" },
        {
          from: "ha/edge-lb/docker-compose.s2-ha.yml",
          to: "docker-compose.s2-ha.yml",
        },
      ],
      imagePushEnv.SSH_SERVER2_PWD,
      t,
    );
  }

  /**
   * Copies files from the exported commit tree into `projectDir` on a box,
   * atomically per file (`.incoming` + mv). Files missing from an older
   * commit are skipped and the box keeps its current copy.
   */
  private static async syncHaFiles(
    target: string,
    projectDir: string,
    contextDir: string,
    files: { from: string; to: string }[],
    password: string | undefined,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const q = shellQuote;
    for (const file of files) {
      const localPath = join(contextDir, file.from);
      if (!existsSync(localPath)) {
        continue;
      }
      const dest = `${projectDir}/${file.to}`;
      const destDir = dest.split("/").slice(0, -1).join("/") || "/";
      const result = await ImagePushRepository.runRemote(
        target,
        `mkdir -p ${q(destDir)} && cat > ${q(`${dest}.incoming`)} && mv ${q(`${dest}.incoming`)} ${q(dest)}`,
        createReadStream(localPath),
        password,
      );
      if (result.error !== undefined || result.exitCode !== 0) {
        return fail({
          message: t("post.repository.messages.scriptSyncFailed", {
            script: file.from,
            target,
            error:
              result.error ??
              t("post.repository.messages.scriptRemoteExit", {
                code: result.exitCode,
              }),
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }
    return success(undefined);
  }

  /**
   * A prod HA box for image retention (remote-retention.ts). Its commands
   * run with stdout captured: listings are parsed, never printed.
   */
  private static retentionBox(
    node: RemoteNode,
    target: string,
    password: string | undefined,
  ): RetentionBox {
    return {
      node,
      target,
      run: async (cmd) =>
        await ImagePushRepository.runRemote(
          target,
          cmd,
          undefined,
          password,
          true,
        ),
    };
  }

  private static retentionParams(
    image: string,
    cleanup: boolean,
  ): { image: string; secondaryTag: string; cleanup: boolean } {
    return {
      image,
      secondaryTag: imagePushEnv.SSH_SERVER2_IMAGE_TAG,
      cleanup,
    };
  }

  /** Parses `user@host` or `user@host:port` into its parts (defaults: root, port 22) */
  private static parseSshTarget(sshTarget: string): {
    username: string;
    host: string;
    port: number;
  } {
    const [userHost = "", portStr] = sshTarget.split(":");
    const atIndex = userHost.indexOf("@");
    const username = atIndex >= 0 ? userHost.slice(0, atIndex) : "root";
    const host = atIndex >= 0 ? userHost.slice(atIndex + 1) : userHost;
    return { username, host, port: portStr ? parseInt(portStr, 10) : 22 };
  }

  /**
   * Runs a command on the SSH target, streaming its output to this terminal
   * and optionally piping `stdin` into it. Offers SSH_SERVER_KEY first, then
   * the password (system `ssh` under `sshpass -e`; ssh2 only when the
   * `sshpass` binary is missing). No password = key/agent auth only.
   * `captureStdout` collects stdout into the result instead of printing it.
   */
  private static async runRemote(
    sshTarget: string,
    command: string,
    stdin?: Readable,
    password: string | undefined = imagePushEnv.SSH_SERVER_PWD,
    captureStdout = false,
  ): Promise<{ exitCode: number; error?: string; stdout: string }> {
    const { username, host, port } =
      ImagePushRepository.parseSshTarget(sshTarget);
    const lock = ImagePushRepository.rolloutLocks.get(sshTarget);
    const remoteCmd = lock ? await lock.guard(command) : command;

    // Prefer the system `ssh` client for every call. ssh2's app-level keepalive
    // is reset only by INBOUND packets, so a multi-GB `docker save | ssh docker
    // load` upload (almost entirely outbound) trips keepaliveCountMax mid-stream
    // and the remote `gunzip` sees a truncated archive ("unexpected EOF"). The OS
    // ssh client streams large uploads reliably. `sshpass -e` feeds SSH_SERVER_PWD
    // through the SSHPASS env (never argv) when a password is set; the ssh2 library
    // below is only a fallback for when the `sshpass` binary is unavailable.
    const sshpassAvailable =
      !password ||
      spawnSync("sshpass", ["-V"], { stdio: "ignore" }).status === 0;

    if (sshpassAvailable) {
      const sshArgs = [
        "-oServerAliveInterval=30",
        "-oServerAliveCountMax=10000",
        "-oTCPKeepAlive=yes",
        "-oStrictHostKeyChecking=no",
        ...ImagePushRepository.sshKeyArgs(),
        `-oPort=${String(port)}`,
        `${username}@${host}`,
        remoteCmd,
      ];
      return new Promise((resolve) => {
        const stdio: ["pipe" | "inherit", "pipe" | "inherit", "inherit"] = [
          stdin ? "pipe" : "inherit",
          captureStdout ? "pipe" : "inherit",
          "inherit",
        ];
        const child = password
          ? spawn("sshpass", ["-e", "ssh", ...sshArgs], {
              stdio,
              cwd: process.cwd(),
              env: { ...process.env, SSHPASS: password },
            })
          : spawn("ssh", sshArgs, { stdio, cwd: process.cwd() });
        if (stdin && child.stdin) {
          // A command that ends early closes its input; the exit code says so.
          child.stdin.on("error", () => undefined);
          stdin.pipe(child.stdin);
        }
        let stdout = "";
        child.stdout?.on("data", (chunk: Buffer) => {
          stdout += chunk.toString("utf-8");
        });
        child.on("error", (err) =>
          resolve({ exitCode: -1, error: err.message, stdout }),
        );
        child.on("close", (code) => resolve({ exitCode: code ?? -1, stdout }));
      });
    }

    // Dynamic import keeps ssh2 out of Turbopack's static NFT trace.
    const { Client } = await import(/* turbopackIgnore: true */ "ssh2");
    return new Promise((resolve) => {
      const client = new Client();
      let settled = false;
      let stdout = "";
      const settle = (result: { exitCode: number; error?: string }): void => {
        if (settled) {
          return;
        }
        settled = true;
        client.end();
        resolve({ ...result, stdout });
      };

      client.on("error", (err) => settle({ exitCode: -1, error: err.message }));
      client.on("ready", () => {
        client.exec(remoteCmd, (err, channel) => {
          if (err) {
            settle({ exitCode: -1, error: err.message });
            return;
          }
          if (captureStdout) {
            channel.on("data", (chunk: Buffer) => {
              stdout += chunk.toString("utf-8");
            });
          } else {
            channel.pipe(process.stdout, { end: false });
          }
          channel.stderr.pipe(process.stderr, { end: false });
          channel.on("exit", (code: number | null) => {
            settle({ exitCode: code ?? -1 });
          });
          channel.on("close", () => settle({ exitCode: -1 }));
          if (stdin) {
            stdin.pipe(channel);
          } else {
            channel.end();
          }
        });
      });
      const keyPath = ImagePushRepository.sshKeyPath();
      client.connect({
        host,
        port,
        username,
        password,
        privateKey: keyPath ? readFileSync(keyPath) : undefined,
        keepaliveInterval: 30_000,
        // ssh2's keepalive counter is reset only by inbound SSH packets, not by
        // outbound upload bytes. A multi-GB `docker save | ssh docker load` push
        // sends for many minutes while receiving nothing, so a low countMax trips
        // mid-transfer and force-closes the connection -> remote `gunzip` sees a
        // truncated stream ("unexpected EOF"). 240 * 30s = 2h ceiling: generous
        // enough for any image transfer, still bounded for a genuinely dead link.
        keepaliveCountMax: 240,
      });
    });
  }

  /**
   * Runs the deploy script on the SSH target after the image is available there.
   * Skipped when SSH_DEPLOY_SCRIPT is empty. The script is first synced from
   * the exported commit tree (see syncDeployScript), so the server always runs
   * the deploy script of the commit being deployed.
   */
  private static async runDeployScript(
    sshTarget: string,
    contextDir: string,
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
    opts: {
      node: "s1" | "s2";
      settings: string | undefined;
      script: string;
      password: string | undefined;
      /** `KEY=value` pairs prepended to the remote `bash <script>` call. */
      envPrefix: string;
    },
  ): Promise<ResponseType<void>> {
    const { script, password, envPrefix } = opts;
    if (!script) {
      return success(undefined);
    }

    const releaseScripts = await ImagePushRepository.syncHaFiles(
      sshTarget,
      ImagePushRepository.projectDirOf(script),
      contextDir,
      haReleaseFiles(contextDir),
      password,
      t,
    );
    if (!releaseScripts.success) {
      return releaseScripts;
    }
    const syncResult = await ImagePushRepository.syncDeployScript(
      sshTarget,
      script,
      contextDir,
      shortSha,
      logger,
      t,
      password,
    );
    if (!syncResult.success) {
      return syncResult;
    }

    // Again right before the script: the build and transfer take ~40 min, and
    // an older commit's script would not run the guard itself.
    const guard = await ImagePushRepository.runPgGuard(
      sshTarget,
      script,
      password,
      opts.node,
      opts.settings,
      logger,
      t,
    );
    if (!guard.success) {
      return guard;
    }

    logger.info("Running deploy script on remote server", {
      sshTarget,
      script,
    });

    // Run the deploy script. The image is the deploy unit, not the checkout, so
    // we must NOT let the script git-reset the checkout: that reset reverts any
    // scripts/install-docker.sh back to origin and run a different deploy
    // script than the one synced from the exported commit. The script
    // supports NO_GIT_RESET=1 to skip its whole git-fetch/reset `if` block, so we
    // set that env var. We do NOT grep the git lines out: they sit INSIDE an
    // `if ...; then ... fi` block, and deleting the body lines leaves a dangling
    // `fi` ("syntax error near unexpected token `fi'"). NO_GIT_RESET=1 skips the
    // whole block cleanly via the script's own guard, so no stripping is needed.
    // The script runs from a temp file, NOT piped into `bash` - piped, bash reads
    // the script from stdin and the first stdin-forwarding command in it
    // (`docker compose exec -T`) swallows the rest, so bash exits 0 having
    // skipped the pull, migrations and container swap.
    const projectDir = ImagePushRepository.projectDirOf(script);
    const remoteCmd = haScriptCommand(
      opts.node,
      opts.settings,
      `cd ${shellQuote(projectDir)} && ${envPrefix} bash ${shellQuote(script)} < /dev/null`,
    );

    const result = await ImagePushRepository.runRemote(
      sshTarget,
      remoteCmd,
      undefined,
      password,
    );

    if (result.error !== undefined || result.exitCode !== 0) {
      logger.error("Deploy script failed", {
        exitCode: result.exitCode,
        error: result.error,
      });
      return fail({
        message: t("post.repository.messages.deployScriptFailed", {
          target: sshTarget,
          error:
            result.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: result.exitCode,
            }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    logger.info("Deploy script completed app readiness checks", { sshTarget });
    return success(undefined);
  }

  /**
   * Runs scripts/pg-image-guard.sh (from this checkout, always the newest
   * guard) on the deploy target via `bash -s`. Read-only: it fails when
   * prod-postgres is down, runs a non-postgres image, or its compose service
   * would resolve to a different image or config (compose would recreate it).
   */
  private static async runPgGuard(
    sshTarget: string,
    script: string,
    password: string | undefined,
    node: "s1" | "s2",
    settings: string | undefined,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<ResponseType<void>> {
    const guardPath = join(
      ImagePushRepository.buildPaths().repoRoot,
      PG_GUARD_SCRIPT,
    );
    if (!existsSync(guardPath)) {
      return fail({
        message: t("post.repository.messages.pgGuardFailed", {
          target: sshTarget,
          error: t("post.repository.messages.pgGuardMissing", {
            path: PG_GUARD_SCRIPT,
          }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const guard = node === "s2" ? "bash -s -- --external" : "bash -s";
    const projectDir = ImagePushRepository.projectDirOf(script);
    const result = await ImagePushRepository.runRemote(
      sshTarget,
      haScriptCommand(
        node,
        settings,
        `cd ${shellQuote(projectDir)} && ${guard}`,
      ),
      createReadStream(guardPath),
      password,
    );
    if (result.error !== undefined || result.exitCode !== 0) {
      logger.error("Postgres guard refused the deploy", {
        sshTarget,
        exitCode: result.exitCode,
        error: result.error,
      });
      return fail({
        message: t("post.repository.messages.pgGuardFailed", {
          target: sshTarget,
          error:
            result.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: result.exitCode,
            }),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.info(
      t("post.repository.messages.pgGuardPassed", { target: sshTarget }),
    );
    return success(undefined);
  }

  /**
   * Uploads the deploy script from the EXPORTED COMMIT TREE (never the working
   * tree) to the server before it runs. NO_GIT_RESET=1 means the server checkout
   * never updates, so without this any change to scripts/install-docker.sh in
   * the repo would silently never reach the server. The upload is atomic and
   * syntax-checked: written to `<script>.incoming`, `bash -n` checked, then
   * `mv`'d over the live script - a broken script never replaces the good one
   * and aborts the deploy. Only the script is synced: docker-compose.prod.yml on
   * the server has intentionally drifted and is left alone.
   */
  private static async syncDeployScript(
    sshTarget: string,
    script: string,
    contextDir: string,
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
    password: string | undefined,
  ): Promise<ResponseType<void>> {
    const scriptName = script.split("/").pop() ?? script;
    const localPath = join(contextDir, "scripts", scriptName);
    const syncFailed = (error: string): ResponseType<void> => {
      logger.error("Deploy script sync failed", { sshTarget, script, error });
      return fail({
        message: t("post.repository.messages.scriptSyncFailed", {
          script,
          target: sshTarget,
          error,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    };

    if (!existsSync(localPath)) {
      return syncFailed(
        t("post.repository.messages.scriptMissing", {
          path: `scripts/${scriptName}`,
          sha: shortSha,
        }),
      );
    }

    const incoming = `${script}.incoming`;
    const remoteCmd =
      `cat > ${incoming} && ` +
      `{ bash -n ${incoming} || { rm -f ${incoming}; exit 3; }; } && ` +
      `mv ${incoming} ${script}`;
    const result = await ImagePushRepository.runRemote(
      sshTarget,
      remoteCmd,
      createReadStream(localPath),
      password,
    );

    if (result.error !== undefined || result.exitCode !== 0) {
      return syncFailed(
        result.error ??
          (result.exitCode === 3
            ? t("post.repository.messages.scriptSyntaxInvalid", {
                path: `scripts/${scriptName}`,
                sha: shortSha,
              })
            : t("post.repository.messages.scriptRemoteExit", {
                code: result.exitCode,
              })),
      );
    }

    logger.info(
      t("post.repository.messages.scriptSynced", {
        script,
        target: sshTarget,
        sha: shortSha,
      }),
    );
    return success(undefined);
  }

  /**
   * Writes the full sha of the commit that just went live to
   * `.tmp/last-deployed-sha`, so tooling (daily-deploy cron, changelog diffs)
   * knows what prod runs. Best effort: the deploy already succeeded, so a
   * write failure only warns.
   */
  static recordDeployedSha(
    sha: string,
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): void {
    const tmpDir = join(process.cwd(), ".tmp");
    const path = join(tmpDir, "last-deployed-sha");
    try {
      mkdirSync(tmpDir, { recursive: true });
      writeFileSync(path, `${sha}\n`);
      logger.info(
        t("post.repository.messages.deployedShaRecorded", {
          sha: shortSha,
          path,
        }),
      );
    } catch (error) {
      logger.warn(
        t("post.repository.messages.deployedShaRecordFailed", {
          path,
          error: parseError(error).message,
        }),
      );
    }
  }

  /** Runs a read-only git command in the repo, returning trimmed stdout. */
  private static git(args: string[]): {
    ok: boolean;
    stdout: string;
    stderr: string;
  } {
    const result = spawnSync("git", args, {
      cwd: process.cwd(),
      encoding: "utf-8",
    });
    return {
      ok: result.status === 0 && !result.error,
      stdout: (result.stdout ?? "").trim(),
      stderr: (result.stderr ?? "").trim() || (result.error?.message ?? ""),
    };
  }

  /** Resolves a sha/tag/branch to a full + short commit sha (read-only git). */
  private static resolveCommit(
    ref: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): ResponseType<{ sha: string; shortSha: string }> {
    const resolved = ImagePushRepository.git([
      "rev-parse",
      "--verify",
      "--quiet",
      `${ref}^{commit}`,
    ]);
    if (!resolved.ok || !resolved.stdout) {
      logger.error("Failed to resolve commit", {
        ref,
        stderr: resolved.stderr,
      });
      return fail({
        message: resolved.stderr
          ? t("post.repository.messages.commitResolveFailedDetail", {
              ref,
              error: resolved.stderr,
            })
          : t("post.repository.messages.commitResolveFailed", { ref }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const sha = resolved.stdout;
    const short = ImagePushRepository.git(["rev-parse", "--short", sha]);
    const shortSha = short.ok && short.stdout ? short.stdout : sha.slice(0, 7);
    const subject = ImagePushRepository.git([
      "log",
      "-1",
      "--format=%s",
      sha,
    ]).stdout;
    logger.info(
      t("post.repository.messages.commitResolved", {
        sha: shortSha,
        ref,
        subject,
      }),
    );
    return success({ sha, shortSha });
  }

  /** Logs a warning when the working tree has changes that will NOT ship. */
  private static warnIfDirty(
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): void {
    const status = ImagePushRepository.git(["status", "--porcelain"]);
    if (!status.ok || !status.stdout) {
      return;
    }
    const count = status.stdout.split("\n").length;
    logger.warn(
      t("post.repository.messages.dirtyTreeWarning", {
        count,
        sha: shortSha,
      }),
    );
  }

  /** Repo root and the `.tmp/image-build/` folder holding commit exports. */
  private static buildPaths(): { repoRoot: string; buildRoot: string } {
    const top = ImagePushRepository.git(["rev-parse", "--show-toplevel"]);
    const repoRoot = top.ok && top.stdout ? top.stdout : process.cwd();
    return { repoRoot, buildRoot: join(repoRoot, ".tmp", "image-build") };
  }

  /** Refresh the fixed release context when its revision changes or a gate is interrupted. */
  private static exportCommit(
    sha: string,
    shortSha: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): ResponseType<string> {
    const { buildRoot, repoRoot } = ImagePushRepository.buildPaths();
    const dir = join(buildRoot, "context");
    const revisionPath = join(buildRoot, "context.revision");
    const dirtyMarker = gateDirtyMarkerPath(buildRoot, sha);

    const exportFail = (error: string): ResponseType<string> => {
      logger.error("Commit export failed", { sha, dir, error });
      return fail({
        message: t("post.repository.messages.exportFailed", {
          sha: shortSha,
          error,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    };

    try {
      if (
        existsSync(dir) &&
        existsSync(revisionPath) &&
        readFileSync(revisionPath, "utf8").trim() === sha &&
        !existsSync(dirtyMarker)
      ) {
        logger.info(
          t("post.repository.messages.exportReused", { sha: shortSha, dir }),
        );
        return success(dir);
      }

      rmSync(revisionPath, { force: true });
      rmSync(dir, { recursive: true, force: true });
      rmSync(checkedMarkerPath(buildRoot, sha), { force: true });
      rmSync(dirtyMarker, { force: true });
      mkdirSync(dir, { recursive: true });
    } catch (error) {
      return exportFail(parseError(error).message);
    }

    logger.info(
      t("post.repository.messages.exportStart", { sha: shortSha, dir }),
    );

    // One OS-level pipeline (bash pipefail so a git-archive failure is not
    // masked by tar's exit 0). Wiring git's stdout into tar's stdin through
    // Node streams hit EPIPE under Bun on the ~400 MB archive. sha and dir
    // are passed as positional args, never interpolated into the script.
    const extract = spawnSync(
      "bash",
      [
        "-o",
        "pipefail",
        "-c",
        'command -p git archive --format=tar "$1" | tar -x -C "$2"',
        "image-push-export",
        sha,
        dir,
      ],
      { stdio: ["ignore", "inherit", "inherit"], cwd: repoRoot },
    );
    if (extract.error) {
      return exportFail(extract.error.message);
    }
    if (extract.status !== 0) {
      return exportFail(
        `git archive | tar exited with code ${String(extract.status ?? -1)}`,
      );
    }
    if (!existsSync(join(dir, "Dockerfile"))) {
      return exportFail("Dockerfile missing from exported tree");
    }

    try {
      writeFileSync(revisionPath, `${sha}\n`);
    } catch (error) {
      return exportFail(parseError(error).message);
    }
    return success(dir);
  }
}
