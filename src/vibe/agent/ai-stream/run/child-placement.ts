import { DefaultFolderId } from "../../../core/execution-context";

export function headlessPlacement(params: {
  root: DefaultFolderId;
  subFolderId?: string | null | undefined;
  appendThreadId?: string | undefined;
  parentRoot: DefaultFolderId;
  parentTool: boolean;
  scheduled: boolean;
}): { root: DefaultFolderId; useSubagentsFolder: boolean } {
  if (
    params.root === DefaultFolderId.INCOGNITO ||
    (params.parentTool && params.parentRoot === DefaultFolderId.INCOGNITO)
  ) {
    return { root: DefaultFolderId.INCOGNITO, useSubagentsFolder: false };
  }
  if (
    params.appendThreadId ||
    params.subFolderId ||
    (params.scheduled && !params.parentTool)
  ) {
    return { root: params.root, useSubagentsFolder: false };
  }
  if (params.parentTool || params.root === DefaultFolderId.BACKGROUND) {
    return { root: DefaultFolderId.BACKGROUND, useSubagentsFolder: true };
  }
  return { root: params.root, useSubagentsFolder: false };
}
