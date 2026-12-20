import type { db } from "next-vibe/database";

export type ImportTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

export interface ImportContext {
  tx: ImportTransaction;
  folderId: string;
  ownerId: string;
  directory: string;
  canManage: boolean;
}
