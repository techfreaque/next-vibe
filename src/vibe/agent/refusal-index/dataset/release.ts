/**
 * Brings the copy on Hugging Face to the state of the site. The files there
 * are the only record of the last version: every run compares them byte by
 * byte, so a manual edit or a half release is repaired as well.
 */

import "server-only";

import {
  CHANGELOG_PATH,
  type DatasetContent,
  type DatasetFile,
  describeChanges,
  extendChangelog,
  MANIFEST_PATH,
  manifestSchema,
  MODELS_PATH,
  nextVersion,
  releaseFiles,
  type ReleaseStamp,
} from "./files";
import {
  commitFiles,
  type HubResult,
  type HubTarget,
  readHead,
  readHubFile,
} from "./hub";

export interface ReleaseOutcome {
  /** False: Hugging Face held exactly these files already. */
  changed: boolean;
  stamp: ReleaseStamp;
  /** Null on a dry run that would change something. */
  commit: string | null;
  files: DatasetFile[];
  changes: string[];
  /** Why the commit call failed although Hugging Face holds the release. */
  lostAnswer?: string;
}

function parseManifest(
  text: string | null,
): { stamp: ReleaseStamp; paths: string[] } | null {
  if (text === null) {
    return null;
  }
  try {
    const parsed = manifestSchema.safeParse(JSON.parse(text));
    return parsed.success
      ? {
          stamp: {
            version: parsed.data.version,
            publishedOn: parsed.data.published_on,
          },
          paths: parsed.data.files.map((file) => file.path),
        }
      : null;
  } catch {
    // A broken manifest is replaced by the next release.
    return null;
  }
}

/**
 * The commit that holds `upload` although the commit call failed without a
 * refusal: Hugging Face can finish a commit whose answer never arrives.
 */
async function findUnansweredCommit(
  target: HubTarget,
  parent: string,
  upload: readonly { path: string; content: string }[],
  failure: { httpStatus: number | null },
): Promise<string | null> {
  if (failure.httpStatus !== null && failure.httpStatus < 500) {
    return null;
  }
  const head = await readHead(target);
  if (!head.ok || head.value === parent) {
    return null;
  }
  const differing = await differingPaths(target, head.value, upload);
  return differing.ok && differing.value.length === 0 ? head.value : null;
}

/** Paths whose content on Hugging Face differs from ours. */
async function differingPaths(
  target: HubTarget,
  commit: string,
  files: readonly { path: string; content: string }[],
): Promise<HubResult<string[]>> {
  const remotes = await Promise.all(
    files.map((file) => readHubFile(target, commit, file.path)),
  );
  const differing: string[] = [];
  for (const [index, file] of files.entries()) {
    const remote = remotes[index];
    if (remote && !remote.ok) {
      return remote;
    }
    if (remote?.value !== file.content) {
      differing.push(file.path);
    }
  }
  return { ok: true, value: differing };
}

export async function releaseDataset(
  target: HubTarget,
  content: DatasetContent,
  options: { today: string; dryRun: boolean },
): Promise<HubResult<ReleaseOutcome>> {
  const head = await readHead(target);
  if (!head.ok) {
    return head;
  }
  const manifestText = await readHubFile(target, head.value, MANIFEST_PATH);
  if (!manifestText.ok) {
    return manifestText;
  }
  const previous = parseManifest(manifestText.value);
  if (previous) {
    const files = releaseFiles(content, previous.stamp);
    const differing = await differingPaths(target, head.value, files);
    if (!differing.ok) {
      return differing;
    }
    const surplus = previous.paths.some(
      (path) => !files.some((file) => file.path === path),
    );
    if (differing.value.length === 0 && !surplus) {
      return {
        ok: true,
        value: {
          changed: false,
          stamp: previous.stamp,
          commit: head.value,
          files,
          changes: [],
        },
      };
    }
  }

  const stamp: ReleaseStamp = {
    version: nextVersion(previous?.stamp.version ?? null, options.today),
    publishedOn: options.today,
  };
  const files = releaseFiles(content, stamp);
  const oldModels = await readHubFile(target, head.value, MODELS_PATH);
  if (!oldModels.ok) {
    return oldModels;
  }
  const changes = describeChanges(oldModels.value, content);
  if (options.dryRun) {
    return {
      ok: true,
      value: { changed: true, stamp, commit: null, files, changes },
    };
  }
  const oldChangelog = await readHubFile(target, head.value, CHANGELOG_PATH);
  if (!oldChangelog.ok) {
    return oldChangelog;
  }
  const upload = [
    ...files,
    {
      path: CHANGELOG_PATH,
      content: extendChangelog(oldChangelog.value, stamp, changes),
    },
  ];
  const commit = await commitFiles(
    target,
    head.value,
    `Version ${stamp.version}`,
    upload,
    (previous?.paths ?? []).filter(
      (path) => !files.some((file) => file.path === path),
    ),
  );
  if (!commit.ok) {
    const landed = await findUnansweredCommit(
      target,
      head.value,
      upload,
      commit,
    );
    return landed === null
      ? commit
      : {
          ok: true,
          value: {
            changed: true,
            stamp,
            commit: landed,
            files,
            changes,
            lostAnswer: commit.detail,
          },
        };
  }
  const unlike = await differingPaths(target, commit.value, upload);
  if (!unlike.ok) {
    return unlike;
  }
  if (unlike.value.length > 0) {
    return {
      ok: false,
      step: "read back",
      httpStatus: 200,
      detail: `differs after the commit: ${unlike.value.join(", ")}`,
    };
  }
  return {
    ok: true,
    value: { changed: true, stamp, commit: commit.value, files, changes },
  };
}
