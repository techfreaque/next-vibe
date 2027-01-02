/**
 * Pure selection logic for build-machine cleanup and prod server retention.
 * cleanup.ts and remote-retention.ts run the commands.
 */

import { DEFAULT_SITE, sideSite, SITE_ENV_KEY } from "../../env/site";
import {
  RELEASE_REFS_LABEL,
  RELEASE_SCOPE_LABEL,
  RELEASE_SITE_LABEL,
  RELEASE_SOURCE_URL,
} from "./constants";

/** The only image repository local cleanup ever touches. */
export const CLEANUP_IMAGE_REPO = "ghcr.io/techfreaque/next-vibe-app";

/** Tags protected during the low-disk check before a local build. */
export const PINNED_TAGS: readonly string[] = [
  "latest",
  "rollback",
  "prod-current-good",
];

/** Recent builds kept during the pre-load and local pre-build checks. */
export const KEEP_BUILDS = 3;

/** Age and size targets for unused local Docker build cache. */
export const BUILD_CACHE_KEEP_HOURS = 48;
export const BUILD_CACHE_KEEP_GB = 30;

/** Below this many free GB on the docker root, prune before building. */
export const MIN_FREE_GB = 40;

/** One row of `docker images --no-trunc` for a repository. */
export interface LocalImageEntry {
  repository: string;
  tag: string;
  /** Full image id (`sha256:...`). */
  id: string;
  /** docker's CreatedAt, e.g. `2026-11-16 04:37:44 +0100 CET`. */
  createdAt: string;
  managed?: boolean;
}

/** One entry of `.tmp/image-build/`. */
export interface ExportEntry {
  name: string;
  isDirectory: boolean;
  isFile: boolean;
  /** Last modification time, used to keep the newest exports. */
  mtimeMs?: number;
}

const FULL_SHA = /^[0-9a-f]{40}$/;
const IMAGE_ID = /^sha256:[0-9a-f]{64}$/;
const SAFE_REF = new RegExp(
  `^${CLEANUP_IMAGE_REPO.replace(/[.]/g, "\\.")}:[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$`,
);

const INVENTORY_RELEASE = "VIBE_RELEASE";
/** Lists release images that lost every tag, as a second build of a commit leaves behind. */
export const DANGLING_RELEASE_FILTERS = [
  "dangling=true",
  `label=org.opencontainers.image.source=${RELEASE_SOURCE_URL}`,
] as const;
export const RELEASE_INSPECT_FORMAT = `${INVENTORY_RELEASE}|{{.Id}}|{{index .Config.Labels "org.opencontainers.image.source"}}|{{index .Config.Labels "org.opencontainers.image.revision"}}|{{index .Config.Labels "${RELEASE_REFS_LABEL}"}}|{{index .Config.Labels "${RELEASE_SCOPE_LABEL}"}}|{{index .Config.Labels "${RELEASE_SITE_LABEL}"}}`;

/**
 * Image-push records the refs it owns. Earlier builds only prove their SHA tag.
 * A run manages the images of its own site, so the images of another site never
 * take the place of its previous release. Images without a site are the home site's.
 */
export function markManagedImageTags(
  entries: LocalImageEntry[],
  stdout: string,
  scope?: string,
  side: string | undefined = sideSite(),
): void {
  const site = side ?? process.env[SITE_ENV_KEY] ?? DEFAULT_SITE;
  const releases = new Map<string, { revision: string; refs: string[] }>();
  for (const line of stdout.split("\n")) {
    const [
      kind,
      id = "",
      source,
      revision = "",
      refs = "",
      recordedScope,
      recordedSite,
    ] = line.trimEnd().split("|");
    if (
      kind === INVENTORY_RELEASE &&
      IMAGE_ID.test(id) &&
      source === RELEASE_SOURCE_URL &&
      FULL_SHA.test(revision) &&
      (recordedSite ? recordedSite === site : side === undefined) &&
      (scope === undefined || (scope !== "" && scope === recordedScope))
    ) {
      releases.set(id, { revision, refs: refs.split(",") });
    }
  }
  for (const entry of entries) {
    const ref = `${entry.repository}:${entry.tag}`;
    const release = releases.get(entry.id);
    if (release && SAFE_REF.test(ref)) {
      entry.managed =
        release.refs.includes(ref) ||
        (/^[0-9a-f]{7,40}$/.test(entry.tag) &&
          release.revision.startsWith(entry.tag));
    } else if (
      release &&
      entry.repository === "<none>" &&
      entry.tag === "<none>"
    ) {
      entry.managed = release.refs.some((recordedRef) =>
        SAFE_REF.test(recordedRef),
      );
    }
  }
}

/**
 * Parses docker's `CreatedAt` (`YYYY-MM-DD HH:MM:SS +ZZZZ NAME`) to epoch ms.
 * Returns NaN when the format is unexpected (the caller then keeps the image).
 */
export function parseDockerCreatedAt(value: string): number {
  const match =
    /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-])(\d{2})(\d{2})/.exec(
      value.trim(),
    );
  if (!match) {
    return Number.NaN;
  }
  const [, date, time, sign, hours, minutes] = match;
  return Date.parse(`${date}T${time}${sign}${hours}:${minutes}`);
}

/**
 * Picks refs for prod retention and the pre-build disk check: every tag of
 * a build older than the newest `keepBuilds` that image-push can attribute
 * to itself, unless it has a protected tag or a container uses it.
 * Rows of any other repository are ignored, and so is every build whose
 * creation time cannot be read.
 */
export function selectImageRefsToRemove(params: {
  repository: string;
  entries: LocalImageEntry[];
  keepBuilds: number;
  /** Pinned tags plus the tags of the build just deployed. */
  keepTags: readonly string[];
  /** Image ids referenced by any container (running or stopped). */
  containerImageIds: readonly string[];
}): string[] {
  const { repository, entries, keepBuilds, keepTags, containerImageIds } =
    params;
  if (repository !== CLEANUP_IMAGE_REPO) {
    return [];
  }

  const builds = new Map<
    string,
    { tags: LocalImageEntry[]; createdMs: number }
  >();
  for (const entry of entries) {
    if (entry.repository !== repository || !entry.id) {
      continue;
    }
    const build = builds.get(entry.id) ?? {
      tags: [],
      createdMs: parseDockerCreatedAt(entry.createdAt),
    };
    build.tags.push(entry);
    builds.set(entry.id, build);
  }

  // Builds with an unreadable creation time are kept below, but never take
  // one of the `keepBuilds` slots from a real recent build.
  const newestFirst = [...builds.entries()]
    .filter(
      ([, b]) =>
        !Number.isNaN(b.createdMs) && b.tags.some((entry) => entry.managed),
    )
    .toSorted(([, a], [, b]) => b.createdMs - a.createdMs);
  const keptIds = new Set(
    newestFirst.slice(0, Math.max(0, keepBuilds)).map(([id]) => id),
  );

  const refs: string[] = [];
  for (const [id, build] of newestFirst) {
    const protectedBuild =
      keptIds.has(id) ||
      containerImageIds.includes(id) ||
      build.tags.some(({ tag }) => keepTags.includes(tag));
    if (protectedBuild) {
      continue;
    }
    for (const entry of build.tags) {
      const ref = `${repository}:${entry.tag}`;
      if (entry.managed && SAFE_REF.test(ref)) {
        refs.push(ref);
      }
    }
  }
  return refs;
}

/** Local builds kept per image repository after a push (current + previous). */
export const LOCAL_KEEP_BUILDS = 2;

/** Local export dirs (`.tmp/image-build/<sha>/`) kept (current + previous). */
export const KEEP_EXPORTS = 2;

/**
 * After a successful push, pick the local tags of every build except the
 * newest `keepBuilds` (which always include the just-built image) and images
 * referenced by containers. Builds with an unreadable creation time are kept.
 * An expected tag missing from the list means the current image could not be
 * identified safely.
 */
export function selectLocalImageRefsToRemove(params: {
  entries: LocalImageEntry[];
  currentTag: string | undefined;
  containerImageIds: readonly string[];
  keepBuilds?: number;
}): string[] | undefined {
  const {
    entries,
    currentTag,
    containerImageIds,
    keepBuilds = LOCAL_KEEP_BUILDS,
  } = params;
  const appEntries = entries.filter(
    (entry) => entry.repository === CLEANUP_IMAGE_REPO && entry.id,
  );
  const currentImageId = appEntries.find(({ tag }) => tag === currentTag)?.id;
  if (currentTag !== undefined && currentImageId === undefined) {
    return undefined;
  }
  const keptIds = new Set<string>();
  if (currentImageId !== undefined) {
    keptIds.add(currentImageId);
  }
  const created = new Map<string, number>();
  for (const entry of appEntries) {
    if (entry.managed) {
      created.set(entry.id, parseDockerCreatedAt(entry.createdAt));
    }
  }
  const newestFirst = [...created.entries()]
    .filter(([, ms]) => !Number.isNaN(ms))
    .toSorted(([, a], [, b]) => b - a)
    .map(([id]) => id);
  // The current build already holds one slot, so it counts against the cap.
  for (const id of newestFirst) {
    if (keptIds.size >= keepBuilds) {
      break;
    }
    keptIds.add(id);
  }
  const pinnedIds = appEntries
    .filter(({ tag }) => PINNED_TAGS.includes(tag))
    .map(({ id }) => id);
  const protectedIds = new Set([
    ...keptIds,
    ...containerImageIds,
    ...pinnedIds,
  ]);
  return appEntries
    .filter(
      ({ repository, tag, id, managed }) =>
        managed &&
        Number.isFinite(created.get(id) ?? Number.NaN) &&
        SAFE_REF.test(`${repository}:${tag}`) &&
        !protectedIds.has(id),
    )
    .map((entry) => `${entry.repository}:${entry.tag}`);
}

/** Not `.checked`: a green gate stays true for its commit, and its roll may come later. */
const EXPORT_MARKER_SUFFIXES = [".done", ".gate-dirty"] as const;

/**
 * Groups old full-SHA export dirs and sibling markers by commit, skipping the
 * current commit and the newest `keep - 1` others (by dir mtime) so the
 * current plus the previous export survive.
 */
export function selectExportEntriesToRemove(params: {
  entries: ExportEntry[];
  currentSha: string;
  keep?: number;
}): Map<string, string[]> {
  const { keep = KEEP_EXPORTS } = params;
  const exportsToRemove = new Map<string, string[]>();
  const newest = new Map<string, number>();
  for (const { name, isDirectory, isFile, mtimeMs } of params.entries) {
    const markerSuffix = isFile
      ? EXPORT_MARKER_SUFFIXES.find((suffix) => name.endsWith(suffix))
      : undefined;
    const sha = markerSuffix ? name.slice(0, -markerSuffix.length) : name;
    if (
      !(isDirectory || markerSuffix !== undefined) ||
      !FULL_SHA.test(sha) ||
      sha === params.currentSha
    ) {
      continue;
    }
    const names = exportsToRemove.get(sha) ?? [];
    names.push(name);
    exportsToRemove.set(sha, names);
    if (isDirectory) {
      newest.set(sha, mtimeMs ?? 0);
    }
  }
  const keepOthers = Math.max(0, keep - 1);
  const keptShas = [...newest.entries()]
    .toSorted(([, a], [, b]) => b - a)
    .slice(0, keepOthers)
    .map(([sha]) => sha);
  for (const sha of keptShas) {
    exportsToRemove.delete(sha);
  }
  return exportsToRemove;
}

// ============================================================================
// Prod server retention (Server 1 / Server 2), run by image-push over SSH.
// ============================================================================

/** Below this many free GB on a prod server, retention runs before a load. */
export const REMOTE_MIN_FREE_GB = 30;

/** Which HA node a retention run targets. */
export type RemoteNode = "s1" | "s2";

/**
 * Tags that are never removed on a prod server.
 * - s1: `latest` (the running image), `rollback`, `prod-current-good`.
 * - s2: the node's own tag, `<tag>-rollback`, `<tag>-prev`, and the default
 *   tags. A co-host can use any of the default tags in the same repository.
 */
export function remotePinnedTags(
  node: RemoteNode,
  secondaryTag: string,
): string[] {
  if (node === "s1") {
    return [...PINNED_TAGS];
  }
  const own = secondaryTag.trim() || "ha";
  return [...new Set([...PINNED_TAGS, own, `${own}-rollback`, `${own}-prev`])];
}

/** Marker lines of the remote inventory script (see remoteInventoryScript). */
const INVENTORY_FREE = "VIBE_FREE_KB";
const INVENTORY_IMAGE = "VIBE_IMG";
const INVENTORY_CONTAINER = "VIBE_CTR";
const INVENTORY_END = "VIBE_INVENTORY_END";
const DOCKER_ROOT_SCRIPT = `root=$(docker info -f '{{.DockerRootDir}}' 2>/dev/null); [ -n "$root" ] || root=/var/lib/docker`;
const DOCKER_FREE_KIB_SCRIPT = `df -Pk "$root" | awk 'NR==2{print $4}'`;

/**
 * Shell script that prints, in one SSH round trip: free KB on the docker
 * root, every local image of `repository`, its untagged release candidates,
 * and the image ID, configured ref
 * and state of every container. The end marker is printed only when every
 * listing succeeded, so a partial answer is never acted on.
 * `repository` must be CLEANUP_IMAGE_REPO (no shell metacharacters).
 */
export function remoteInventoryScript(repository: string): string {
  if (repository !== CLEANUP_IMAGE_REPO) {
    return "exit 2";
  }
  return [
    DOCKER_ROOT_SCRIPT,
    `echo "${INVENTORY_FREE} $(${DOCKER_FREE_KIB_SCRIPT})"`,
    `images=$(docker images --no-trunc --format '${INVENTORY_IMAGE}|{{.Repository}}|{{.Tag}}|{{.ID}}|{{.CreatedAt}}' ${repository}) || exit 3`,
    `dangling=$(docker images --no-trunc ${DANGLING_RELEASE_FILTERS.map((filter) => `--filter '${filter}'`).join(" ")} --format '${INVENTORY_IMAGE}|{{.Repository}}|{{.Tag}}|{{.ID}}|{{.CreatedAt}}') || exit 3`,
    `printf '%s\\n' "$images" "$dangling"`,
    `image_ids=$(printf '%s\\n' "$images" "$dangling" | cut -d '|' -f 4 | sort -u)`,
    `if [ -n "$image_ids" ]; then docker image inspect -f '${RELEASE_INSPECT_FORMAT}' $image_ids || exit 3; fi`,
    `ids=$(docker ps -aq --no-trunc) || exit 4`,
    `if [ -n "$ids" ]; then docker container inspect -f '${INVENTORY_CONTAINER}|{{.Image}}|{{.Config.Image}}|{{.State.Status}}' $ids || exit 4; fi`,
    `echo ${INVENTORY_END}`,
  ].join("\n");
}

/** What a prod server reported (see remoteInventoryScript). */
export interface RemoteInventory {
  /** Free GB (one decimal) on the docker root, undefined when unreadable. */
  freeGb: number | undefined;
  entries: LocalImageEntry[];
  containerImageIds: string[];
  runningContainers: { imageId: string; imageRef: string }[];
}

/**
 * Parses the inventory script's stdout. Incomplete inventories or unreadable
 * container identities prevent cleanup.
 */
export function parseRemoteInventory(
  stdout: string,
  scope: string,
): RemoteInventory | undefined {
  const lines = stdout.split("\n").map((line) => line.trim());
  if (!lines.includes(INVENTORY_END)) {
    return undefined;
  }
  let freeGb: number | undefined;
  const entries: LocalImageEntry[] = [];
  const containerImageIds: string[] = [];
  const runningContainers: RemoteInventory["runningContainers"] = [];
  for (const line of lines) {
    if (line.startsWith(`${INVENTORY_FREE} `)) {
      const kb = Number(line.slice(INVENTORY_FREE.length + 1));
      freeGb =
        Number.isFinite(kb) && kb > 0
          ? Math.round((kb / 1024 ** 2) * 10) / 10
          : undefined;
      continue;
    }
    const [kind = "", ...rest] = line.split("|");
    if (kind === INVENTORY_IMAGE) {
      const [repository = "", tag = "", id = "", ...created] = rest;
      entries.push({ repository, tag, id, createdAt: created.join("|") });
    } else if (kind === INVENTORY_CONTAINER) {
      const [imageId = "", imageRef, state] = rest;
      if (!IMAGE_ID.test(imageId) || !imageRef || !state) {
        return undefined;
      }
      containerImageIds.push(imageId);
      if (state === "running") {
        runningContainers.push({ imageId, imageRef });
      }
    }
  }
  markManagedImageTags(entries, stdout, scope);
  return { freeGb, entries, containerImageIds, runningContainers };
}

/** A release with an operational alias is handled by tag retention. */
export function selectDanglingReleaseIds(
  inventory: Pick<RemoteInventory, "entries" | "containerImageIds">,
): string[] {
  const protectedIds = new Set(inventory.containerImageIds);
  for (const entry of inventory.entries) {
    if (entry.repository !== "<none>" || entry.tag !== "<none>") {
      protectedIds.add(entry.id);
    }
  }
  return inventory.entries
    .filter(
      ({ managed, repository, tag, id }) =>
        managed &&
        repository === "<none>" &&
        tag === "<none>" &&
        IMAGE_ID.test(id) &&
        !protectedIds.has(id),
    )
    .map(({ id }) => id);
}

/** After a healthy roll, select stale owned tags once the running release is verified. */
export function selectRemoteDeployedImageRefsToRemove(params: {
  node: RemoteNode;
  secondaryTag: string;
  currentTags: readonly string[];
  inventory: RemoteInventory;
}): string[] | undefined {
  const { node, secondaryTag, currentTags, inventory } = params;
  if (node === "s2" && PINNED_TAGS.includes(secondaryTag)) {
    return undefined;
  }
  const [activeTag, rollbackTag, previousTag] =
    node === "s1"
      ? ["latest", "rollback", "prod-current-good"]
      : [secondaryTag, `${secondaryTag}-rollback`, `${secondaryTag}-prev`];
  const entries = inventory.entries.filter(({ repository, tag }) =>
    SAFE_REF.test(`${repository}:${tag}`),
  );
  const idsByTag = new Map<string, string>();
  for (const { tag, id } of entries) {
    const listedId = idsByTag.get(tag);
    if (listedId !== undefined && listedId !== id) {
      return undefined;
    }
    idsByTag.set(tag, id);
  }
  const activeRef = `${CLEANUP_IMAGE_REPO}:${activeTag}`;
  const running = inventory.runningContainers.filter(
    ({ imageRef }) => imageRef === activeRef,
  );
  const activeId = running[0]?.imageId;
  if (
    running.length !== 1 ||
    !activeId ||
    !IMAGE_ID.test(activeId) ||
    idsByTag.get(activeTag) !== activeId ||
    currentTags.length === 0 ||
    currentTags.some((tag) => idsByTag.get(tag) !== activeId)
  ) {
    return undefined;
  }

  // Protect operational aliases themselves. An alias alone supplies neither
  // tag ownership nor a reason to keep every release tag on its image.
  const pinned = new Set(remotePinnedTags(node, secondaryTag));
  const owned = entries.filter(
    ({ managed, tag, id }) => managed && !pinned.has(tag) && IMAGE_ID.test(id),
  );
  let rollbackId = idsByTag.get(rollbackTag);
  if (!rollbackId || rollbackId === activeId || !IMAGE_ID.test(rollbackId)) {
    const previousId = idsByTag.get(previousTag);
    if (previousId !== activeId && owned.some(({ id }) => id === previousId)) {
      rollbackId = previousId;
    } else {
      rollbackId = owned
        .filter(({ id }) => id !== activeId)
        .map(({ id, createdAt }) => ({
          id,
          created: parseDockerCreatedAt(createdAt),
        }))
        .filter(({ created }) => Number.isFinite(created))
        .toSorted((a, b) => b.created - a.created || a.id.localeCompare(b.id))
        .at(0)?.id;
    }
  }

  const staleTags = owned
    .filter(
      ({ id }) =>
        id !== activeId &&
        id !== rollbackId &&
        !inventory.containerImageIds.includes(id),
    )
    .map(({ repository, tag }) => `${repository}:${tag}`);
  return [...staleTags, ...selectDanglingReleaseIds(inventory)];
}

/** Result line prefixes of remoteRetentionScript. */
export const RETENTION_OK = "VIBE_RMI_OK";
export const RETENTION_FAIL = "VIBE_RMI_FAIL";
export const RETENTION_DISK = "VIBE_RMI_DISK";

/**
 * Revalidate each tag or untagged image before removal. Docker skips parent
 * cleanup and refuses an unforced image removal while a container uses it.
 */
export function remoteRetentionScript(
  refs: readonly string[],
  entries: readonly LocalImageEntry[],
): string {
  const imageIds = new Map(
    entries
      .filter(({ managed }) => managed)
      .map(({ repository, tag, id }) => [`${repository}:${tag}`, id]),
  );
  const danglingIds = new Set(
    entries
      .filter(
        ({ managed, repository, tag }) =>
          managed && repository === "<none>" && tag === "<none>",
      )
      .map(({ id }) => id),
  );
  const removals = refs.flatMap((ref) => {
    const id = imageIds.get(ref) ?? "";
    const dangling = IMAGE_ID.test(ref) && danglingIds.has(ref);
    if (!dangling && (!SAFE_REF.test(ref) || !IMAGE_ID.test(id))) {
      return [];
    }
    const changed = dangling
      ? `[ "$(docker image inspect -f '{{.Id}}|{{len .RepoTags}}|{{len .RepoDigests}}' '${ref}' 2>/dev/null)" != '${ref}|0|0' ]`
      : `[ "$(docker image inspect -f '{{.Id}}' '${ref}' 2>/dev/null)" != '${id}' ]`;
    return [
      `if ${changed}; then echo '${RETENTION_FAIL} ${ref} image reference changed'; ` +
        `elif err=$(docker image rm --no-prune '${ref}' 2>&1 >/dev/null); then echo '${RETENTION_OK} ${ref}'; else echo "${RETENTION_FAIL} ${ref} $(printf '%s' "$err" | head -1)"; fi`,
    ];
  });
  if (removals.length === 0) {
    return "";
  }
  return [
    DOCKER_ROOT_SCRIPT,
    `free_before=$(${DOCKER_FREE_KIB_SCRIPT})`,
    ...removals,
    `printf '${RETENTION_DISK} %s %s\\n' "$free_before" "$(${DOCKER_FREE_KIB_SCRIPT})"`,
  ].join("\n");
}
