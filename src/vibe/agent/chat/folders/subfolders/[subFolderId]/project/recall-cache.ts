import { rankProjectExcerpts } from "./recall-ranking";
import type { ProjectContext } from "./repository";

export type ProjectRecallCache = (
  viewerId: string,
  projectId: string,
  threadId: string | null,
  context: ProjectContext | null,
) => ReturnType<typeof rankProjectExcerpts>;

/** The stream owns one entry. Call only with a newly authorized snapshot. */
export function createProjectRecallCache(
  rank = rankProjectExcerpts,
): ProjectRecallCache {
  let previous:
    | { key: string; excerpts: ReturnType<typeof rankProjectExcerpts> }
    | undefined;

  return (viewerId, projectId, threadId, context) => {
    if (!context?.files.length) {
      previous = undefined;
      return [];
    }

    // Exact equality includes the ordered ancestry, text and actual vectors.
    // A row timestamp or content hash cannot detect a late embedding write.
    const key = JSON.stringify([
      viewerId,
      context.ownerUserId,
      projectId,
      threadId,
      context.readableFolderIds,
      context.files,
      context.query,
    ]);
    if (previous?.key !== key) {
      previous = { key, excerpts: rank(context.files, context.query) };
    }
    return previous.excerpts;
  };
}
