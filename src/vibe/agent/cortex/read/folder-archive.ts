import "server-only";

import { Zip, ZipDeflate } from "fflate";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { fileResponseSecurityHeaders } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexAttachmentDisposition } from "../_shared/document-download";
import {
  streamWorkspaceStoredFile,
  workspaceBinaryPointer,
} from "../_shared/workspace-files";
import { CortexNodeType } from "../enum";
import { basename, isWritablePath } from "../repository";
import { indexStoredPath } from "../store/workspace-index";
import type { CortexReadT } from "./i18n";

const ZIP_MIME = "application/zip";
/** What the zip format can address without its 64-bit extension. */
const ZIP_MAX_BYTES = 0xff_ff_ff_ff;
const ZIP_MAX_FILES = 0xff_ff;

/**
 * A folder of the user's own files as one zip. Stored media go
 * through one at a time, never all in memory. Null when no file is in there.
 */
export async function downloadFolder({
  user,
  path,
  locale,
  logger,
  t,
}: {
  user: JwtPrivatePayloadType;
  path: string;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: CortexReadT;
}): Promise<Response | null> {
  if (!isWritablePath(path, locale)) {
    return null;
  }
  const files = (
    await indexStoredPath({ userId: user.id, locale }, path, {
      withContent: true,
    })
  ).filter((entry) => entry.nodeType === "file");
  if (files.length === 0) {
    return null;
  }

  const folder = basename(path);
  async function* archive(): AsyncGenerator<Uint8Array<ArrayBuffer>> {
    const ready: Uint8Array<ArrayBuffer>[] = [];
    const zip = new Zip((error, chunk) => {
      if (!error) {
        ready.push(new Uint8Array(chunk));
      }
    });
    const open = (name: string, changed: Date): ZipDeflate => {
      const entry = new ZipDeflate(`${folder}${name}`);
      entry.mtime = changed;
      zip.add(entry);
      return entry;
    };
    const missing: string[] = [];
    for (const { path: filePath, content, frontmatter, updatedAt } of files) {
      const node = {
        path: filePath,
        nodeType: CortexNodeType.FILE,
        frontmatter: frontmatter ?? {},
        content: content ?? "",
      };
      const pointer = workspaceBinaryPointer(node);
      const source =
        pointer &&
        (await streamWorkspaceStoredFile(pointer, {
          user,
          locale,
          node,
          logger,
        }));
      if (pointer && !source) {
        missing.push(filePath);
        continue;
      }
      const entry = open(filePath.slice(path.length), updatedAt);
      if (source) {
        for await (const chunk of source.body) {
          entry.push(chunk);
          yield* ready.splice(0);
        }
      }
      entry.push(
        source ? new Uint8Array() : Buffer.from(node.content, "utf8"),
        true,
      );
      yield* ready.splice(0);
    }
    if (missing.length > 0) {
      // Say what is not in it: a gap nobody mentions looks like a full copy.
      logger.error("[CortexFolderZip] Files could not be read", {
        missing: missing.length,
        files: files.length,
      });
      open(`/${t("get.archive.missingFile")}`, new Date()).push(
        Buffer.from(
          [t("get.archive.missing"), "", ...missing, ""].join("\n"),
          "utf8",
        ),
        true,
      );
    }
    zip.end();
    yield* ready.splice(0);
  }

  const chunks = archive();
  let sent = 0;
  const body = new ReadableStream<Uint8Array<ArrayBuffer>>(
    {
      async pull(controller): Promise<void> {
        try {
          const next = await chunks.next();
          if (next.done) {
            controller.close();
            return;
          }
          sent += next.value.byteLength;
          if (sent > ZIP_MAX_BYTES || files.length > ZIP_MAX_FILES) {
            logger.error("[CortexFolderZip] Folder too large for one zip", {
              files: files.length,
            });
            controller.error(new Error("Folder too large for one zip"));
            await chunks.return(undefined);
            return;
          }
          controller.enqueue(next.value);
        } catch (error) {
          logger.error("[CortexFolderZip] Transfer failed", {
            error: parseError(error).message,
          });
          controller.error(error);
        }
      },
      async cancel(): Promise<void> {
        await chunks.return(undefined);
      },
    },
    { highWaterMark: 0 },
  );
  return new Response(body, {
    headers: {
      ...fileResponseSecurityHeaders(ZIP_MIME),
      "Content-Type": ZIP_MIME,
      "Content-Disposition": cortexAttachmentDisposition(`${folder}.zip`),
      "Cache-Control": "private, no-store",
    },
  });
}
