/**
 * Prod server image retention for `vibe image-push` (Server 1 + Server 2).
 * After a healthy deploy, verify the running release and keep one rollback
 * image, protected aliases and images used by containers. Remove only tags
 * attributable to image-push.
 * Before a load, the low-disk cleanup retains several recent builds too.
 * Selection is pure (cleanup-selection.ts); this file only runs it over SSH.
 * Best effort: a failed step warns, never fails the deploy.
 */

import "server-only";

import type { EndpointLogger } from "../../logger/types";
import {
  CLEANUP_IMAGE_REPO,
  KEEP_BUILDS,
  parseRemoteInventory,
  REMOTE_MIN_FREE_GB,
  type RemoteInventory,
  remoteInventoryScript,
  type RemoteNode,
  remotePinnedTags,
  remoteRetentionScript,
  RETENTION_DISK,
  RETENTION_FAIL,
  RETENTION_OK,
  selectImageRefsToRemove,
  selectRemoteDanglingReleaseIds,
  selectRemoteDeployedImageRefsToRemove,
} from "./cleanup-selection";
import type { ImagePushT } from "./i18n";

/** Runs a command on the box and returns its captured stdout. */
export type RemoteRunner = (
  cmd: string,
) => Promise<{ exitCode: number; stdout: string; error?: string }>;

/** One prod server as retention reaches it. */
export interface RetentionBox {
  node: RemoteNode;
  /** `user@host`, for log lines only. */
  target: string;
  run: RemoteRunner;
}

export class ImagePushRemoteRetention {
  /**
   * Before an image is loaded on `box`: below REMOTE_MIN_FREE_GB free, warn
   * and (unless `cleanup` is off) keep recent builds and pinned images.
   */
  static async beforeLoad(
    box: RetentionBox,
    params: { image: string; secondaryTag: string; cleanup: boolean },
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<void> {
    if (params.image !== CLEANUP_IMAGE_REPO) {
      return;
    }
    const inventory = await ImagePushRemoteRetention.inventory(
      box,
      params.secondaryTag,
      logger,
      t,
    );
    if (!inventory || inventory.freeGb === undefined) {
      return;
    }
    const free = inventory.freeGb;
    if (free >= REMOTE_MIN_FREE_GB) {
      logger.info(
        t("post.repository.messages.remoteDiskOk", {
          target: box.target,
          free,
        }),
      );
      return;
    }
    if (!params.cleanup) {
      logger.warn(
        t("post.repository.messages.remoteDiskLowNoCleanup", {
          target: box.target,
          free,
          min: REMOTE_MIN_FREE_GB,
        }),
      );
      return;
    }
    logger.warn(
      t("post.repository.messages.remoteDiskLow", {
        target: box.target,
        free,
        min: REMOTE_MIN_FREE_GB,
      }),
    );
    const refs = [
      ...selectImageRefsToRemove({
        repository: CLEANUP_IMAGE_REPO,
        entries: inventory.entries,
        keepBuilds: KEEP_BUILDS,
        keepTags: remotePinnedTags(box.node, params.secondaryTag),
        containerImageIds: inventory.containerImageIds,
      }),
      ...selectRemoteDanglingReleaseIds(inventory),
    ];
    await ImagePushRemoteRetention.retain(box, inventory, refs, logger, t);
    const after = await ImagePushRemoteRetention.inventory(
      box,
      params.secondaryTag,
      logger,
      t,
    );
    if (after?.freeGb !== undefined) {
      logger.info(
        t("post.repository.messages.remoteDiskAfter", {
          target: box.target,
          free: after.freeGb,
        }),
      );
    }
  }

  /**
   * After a healthy deploy: keep the verified running image and at most one
   * rollback build, along with protected aliases and images containers use.
   */
  static async afterDeploy(
    box: RetentionBox,
    params: { image: string; secondaryTag: string; currentTags: string[] },
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<void> {
    if (params.image !== CLEANUP_IMAGE_REPO) {
      return;
    }
    const inventory = await ImagePushRemoteRetention.inventory(
      box,
      params.secondaryTag,
      logger,
      t,
    );
    if (!inventory) {
      return;
    }
    const refs = selectRemoteDeployedImageRefsToRemove({
      node: box.node,
      secondaryTag: params.secondaryTag,
      currentTags: params.currentTags,
      inventory,
    });
    if (refs === undefined) {
      logger.warn(
        "Post-deploy image retention skipped because the active image could not be verified",
        { target: box.target, node: box.node },
      );
      return;
    }
    await ImagePushRemoteRetention.retain(box, inventory, refs, logger, t);
  }

  /** Lists images, containers and free space; undefined = do nothing. */
  private static async inventory(
    box: RetentionBox,
    scope: string,
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<RemoteInventory | undefined> {
    const result = await box.run(remoteInventoryScript(CLEANUP_IMAGE_REPO));
    const inventory =
      result.error === undefined && result.exitCode === 0
        ? parseRemoteInventory(result.stdout, scope)
        : undefined;
    if (!inventory) {
      logger.warn(
        t("post.repository.messages.remoteListFailed", {
          target: box.target,
          error:
            result.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: result.exitCode,
            }),
        }),
      );
    }
    return inventory;
  }

  private static async retain(
    box: RetentionBox,
    inventory: RemoteInventory,
    refs: readonly string[],
    logger: EndpointLogger,
    t: ImagePushT,
  ): Promise<void> {
    if (refs.length === 0) {
      return;
    }
    const result = await box.run(
      remoteRetentionScript(refs, inventory.entries),
    );
    if (result.error !== undefined || result.exitCode !== 0) {
      logger.warn(
        t("post.repository.messages.remoteListFailed", {
          target: box.target,
          error:
            result.error ??
            t("post.repository.messages.scriptRemoteExit", {
              code: result.exitCode,
            }),
        }),
      );
      return;
    }
    const removed: string[] = [];
    let freeBeforeKiB: number | undefined;
    let freeAfterKiB: number | undefined;
    for (const line of result.stdout.split("\n")) {
      if (line.startsWith(`${RETENTION_OK} `)) {
        removed.push(line.slice(RETENTION_OK.length + 1).trim());
      } else if (line.startsWith(`${RETENTION_FAIL} `)) {
        const [ref = "", ...error] = line
          .slice(RETENTION_FAIL.length + 1)
          .split(" ");
        logger.warn(
          t("post.repository.messages.remoteTagFailed", {
            target: box.target,
            ref,
            error: error.join(" "),
          }),
        );
      } else if (line.startsWith(`${RETENTION_DISK} `)) {
        const [before, after] = line
          .slice(RETENTION_DISK.length + 1)
          .split(" ");
        freeBeforeKiB =
          before && /^\d+$/.test(before) ? Number(before) : undefined;
        freeAfterKiB = after && /^\d+$/.test(after) ? Number(after) : undefined;
      }
    }
    const disk = { node: box.node, freeBeforeKiB, freeAfterKiB };
    const attemptedImageCount = refs.filter((ref) =>
      ref.startsWith("sha256:"),
    ).length;
    const attemptedTagCount = refs.length - attemptedImageCount;
    if (attemptedTagCount > 0) {
      const tags = removed.filter((ref) => !ref.startsWith("sha256:"));
      logger.info(
        t("post.repository.messages.remoteRetained", {
          target: box.target,
          count: tags.length,
          tags: tags.join(", "),
        }),
        { ...disk, attemptedTagCount, removedTagCount: tags.length },
      );
    }
    if (attemptedImageCount > 0) {
      const imageIds = removed.filter((ref) => ref.startsWith("sha256:"));
      logger.info("Remote retention of untagged app releases", {
        ...disk,
        target: box.target,
        attemptedImageCount,
        removedImageCount: imageIds.length,
        imageIds,
      });
    }
  }
}
