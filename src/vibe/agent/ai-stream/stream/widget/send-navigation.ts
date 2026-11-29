interface SendNavigation {
  activeThreadId: string | null;
  currentRootFolderId: string;
  currentSubFolderId: string | null;
}

/** A late send may roll back only the composer that adopted its provisional thread. */
export function ownsSendNavigation(
  current: SendNavigation,
  original: SendNavigation,
  provisionalThreadId: string | null,
): boolean {
  return (
    current.activeThreadId ===
      (provisionalThreadId ?? original.activeThreadId) &&
    current.currentRootFolderId === original.currentRootFolderId &&
    current.currentSubFolderId === original.currentSubFolderId
  );
}
