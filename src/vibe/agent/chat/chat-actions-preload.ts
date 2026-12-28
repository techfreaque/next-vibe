import createFolderDefinitions from "./folders/[rootFolderId]/create/definition";
import subFolderDefinitions from "./folders/subfolders/[subFolderId]/definition";
import moveFolderDefinitions from "./folders/subfolders/[subFolderId]/move/definition";
import renameFolderDefinitions from "./folders/subfolders/[subFolderId]/rename/definition";
import updateFolderDefinitions from "./folders/subfolders/[subFolderId]/update/definition";
import settingsDefinitions from "./settings/definition";
import threadDefinitions from "./threads/[threadId]/definition";
import messageDefinitions from "./threads/[threadId]/messages/[messageId]/definition";
import voteDefinitions from "./threads/[threadId]/messages/[messageId]/vote/definition";

const ACTIONS = [
  voteDefinitions.POST,
  messageDefinitions.DELETE,
  messageDefinitions.PATCH,
  threadDefinitions.DELETE,
  threadDefinitions.PATCH,
  createFolderDefinitions.POST,
  subFolderDefinitions.DELETE,
  moveFolderDefinitions.PATCH,
  renameFolderDefinitions.PATCH,
  updateFolderDefinitions.PATCH,
  settingsDefinitions.POST,
];

let isLoading = false;

/**
 * The files behind the small actions of a chat (rate, delete, rename, pin, move)
 * come with the page. Fetched at the first tap, one of them can meet a dead
 * line and the tap is lost: prod ziWYYq4JzxoT_IZi, three ratings of an
 * incognito answer that waited 120 s for a file of under 1 KB.
 */
export function loadChatActions(): void {
  if (isLoading) {
    return;
  }
  isLoading = true;
  void Promise.allSettled([
    loadClientRoutes(),
    import("./incognito/storage"),
    import("./threads/repository-client"),
    import("./threads/rename/definition"),
    import("./threads/[threadId]/messages/[messageId]/widget"),
    // A file that did not arrive is reported by the script loader, and the
    // action asks for it again.
  ]);
}

/** The same imports callApi makes when an incognito action runs. */
async function loadClientRoutes(): Promise<void> {
  const [{ endpointToToolName }, { getClientRouteHandler }] = await Promise.all(
    [
      import("next-vibe/core/core-utils/path"),
      import("@/generated/routes/client"),
    ],
  );
  await Promise.all(
    ACTIONS.map((endpoint) =>
      getClientRouteHandler(endpointToToolName(endpoint)),
    ),
  );
}
