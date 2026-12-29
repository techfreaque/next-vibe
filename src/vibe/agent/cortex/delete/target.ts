import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { linkedFileId } from "../_shared/file-link";

/** A media reference must be resolved separately before a delete is submitted. */
export function isDeletePathInput(value: string): boolean {
  const path = value.trim();
  return (
    !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path) &&
    linkedFileId(path) === null &&
    parseStorageFileRef(path) === null
  );
}
