import { DefaultFolderId } from "next-vibe/core/execution-context";

export function supportsFolderProjects(rootFolderId: string): boolean {
  return (
    rootFolderId === DefaultFolderId.PRIVATE ||
    rootFolderId === DefaultFolderId.SHARED
  );
}
