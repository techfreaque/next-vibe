import { randomUUID } from "node:crypto";

/** Place related files under one storage prefix while keeping each write unique. */
export function createStorageFileId(prefix: string | undefined): string {
  const id = randomUUID();
  return prefix && /^[a-f0-9]{8}-[a-f0-9]{4}-$/.test(prefix)
    ? prefix + id.slice(prefix.length)
    : id;
}
