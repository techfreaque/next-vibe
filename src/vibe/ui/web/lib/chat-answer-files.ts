import {
  DOWNLOAD_NAME_PARAM,
  sanitizeDownloadName,
} from "next-vibe/agent/chat/storage/download-name";
import {
  buildStorageFilePath,
  isStorageThreadUuid,
  parseStorageFileRef,
} from "next-vibe/agent/chat/storage/storage-url";
import { z } from "zod";

import { getCurrentOrigin } from "./location";

export interface AnswerFile {
  path: string;
  name: string;
}

export const ANSWER_ZIP_LIMIT_MIB = 100;
export const ANSWER_ZIP_FILE_LIMIT = 100;
const ANSWER_ZIP_LIMIT = ANSWER_ZIP_LIMIT_MIB * 1024 * 1024;

export function collectAnswerFiles(
  container: HTMLElement,
  origin: string,
): AnswerFile[] {
  const files = new Map<string, AnswerFile & { named: boolean }>();
  for (const element of container.querySelectorAll<HTMLElement>(
    "a[href], img[src], video[src], audio[src]",
  )) {
    const src = element.getAttribute("href") ?? element.getAttribute("src");
    const url = src && URL.parse(src, origin);
    if (!url || url.origin !== origin || !/^https?:$/.test(url.protocol)) {
      continue;
    }
    const ref = parseStorageFileRef(url.pathname);
    if (!ref || !isStorageThreadUuid(ref.threadId)) {
      continue;
    }
    const path = buildStorageFilePath(ref.threadId, ref.filename);
    const requested = url.searchParams.get(DOWNLOAD_NAME_PARAM);
    const named = Boolean(requested);
    const previous = files.get(path);
    if (previous && (previous.named || !named)) {
      continue;
    }
    const fallback = element.getAttribute("alt")?.trim() || ref.filename;
    const name =
      sanitizeDownloadName(requested || fallback, ref.filename) ?? ref.filename;
    files.set(path, { path, name, named });
  }
  return [...files.values()];
}

type FileRead =
  | { status: "ok"; bytes: Uint8Array<ArrayBuffer> }
  | { status: "limit" | "unavailable" | "failed" };

/** Read the binary resource through the regular file-serving route as this viewer.
 * The canonical path carries no pasted signature, redirects to other origins
 * are refused by the browser's same-origin response check, and only bytes from
 * a successful file response can reach the ZIP. */
function readAnswerFile(path: string, remaining: number): Promise<FileRead> {
  const origin = getCurrentOrigin();
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    const checkSize = (size: number): void => {
      if (size > remaining) {
        resolve({ status: "limit" });
        request.abort();
      }
    };
    request.open("GET", path);
    request.responseType = "arraybuffer";
    request.addEventListener("readystatechange", () => {
      if (
        request.readyState === XMLHttpRequest.HEADERS_RECEIVED &&
        request.status === 200
      ) {
        checkSize(Number(request.getResponseHeader("content-length")));
      }
    });
    request.addEventListener("progress", (event) => {
      if (request.status === 200) {
        checkSize(event.loaded);
      }
    });
    request.addEventListener("load", () => {
      if (
        request.status === 401 ||
        request.status === 403 ||
        request.status === 404 ||
        request.status === 410
      ) {
        resolve({ status: "unavailable" });
        return;
      }
      const response = z.instanceof(ArrayBuffer).safeParse(request.response);
      if (
        request.status !== 200 ||
        URL.parse(request.responseURL)?.origin !== origin ||
        !response.success
      ) {
        resolve({ status: "failed" });
        return;
      }
      if (response.data.byteLength > remaining) {
        resolve({ status: "limit" });
        return;
      }
      resolve({ status: "ok", bytes: new Uint8Array(response.data) });
    });
    request.addEventListener("error", () => resolve({ status: "failed" }));
    request.addEventListener("abort", () => resolve({ status: "failed" }));
    request.send();
  });
}

function uniqueName(
  name: string,
  reserved: Set<string>,
  used: Set<string>,
): string {
  const key = name.toLowerCase();
  if (!used.has(key)) {
    used.add(key);
    return name;
  }
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : "";
  let index = 2;
  let candidate = `${base}-${index}${extension}`;
  while (
    reserved.has(candidate.toLowerCase()) ||
    used.has(candidate.toLowerCase())
  ) {
    index += 1;
    candidate = `${base}-${index}${extension}`;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

export async function zipAnswerFiles(
  files: readonly AnswerFile[],
): Promise<FileRead> {
  if (files.length > ANSWER_ZIP_FILE_LIMIT) {
    return { status: "limit" };
  }
  const entries = new Map<string, Uint8Array<ArrayBuffer>>();
  const reserved = new Set(files.map(({ name }) => name.toLowerCase()));
  const used = new Set<string>();
  let remaining = ANSWER_ZIP_LIMIT;
  for (const file of files) {
    const response = await readAnswerFile(file.path, remaining);
    if (response.status === "unavailable") {
      continue;
    }
    if (response.status !== "ok") {
      return response;
    }
    remaining -= response.bytes.length;
    entries.set(uniqueName(file.name, reserved, used), response.bytes);
  }
  if (entries.size === 0) {
    return { status: "unavailable" };
  }
  const { zipSync } = await import("fflate");
  return {
    status: "ok",
    bytes: zipSync(Object.fromEntries(entries), { level: 0 }),
  };
}
