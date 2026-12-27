import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { applyEdit } from "../_shared/edit-operations";
import { resolveEditReplacement } from "../edit/edit-params";
import { CortexNodeType } from "../enum";
import {
  findEditTarget,
  getMountPrefix,
  getNode,
  getVirtualTemplateEntries,
  isVirtualWritable,
  normalizePath,
  normalizeToCanonicalPath,
  pathExists,
} from "../repository";
import { buildCortexDiff } from "../revert/revisions";
import { liveFilesAt } from "../store";
import type {
  CortexPreviewRequestOutput,
  CortexPreviewResponseOutput,
} from "./definition";
import type { CortexPreviewT } from "./i18n";

/** File names sent along; the count is always the whole one. */
const MAX_LISTED_FILES = 200;

interface Reader {
  userId: string;
  isAdmin: boolean;
  locale: CountryLanguage;
}

/** The text of a file as it is now. Null when there is no such file. */
async function currentText(
  { userId, isAdmin, locale }: Reader,
  path: string,
): Promise<string | null> {
  if (isVirtualWritable(path)) {
    const mount = getMountPrefix(path, locale);
    if (!mount) {
      return null;
    }
    const { resolveVirtualRead } = await import("../mounts/resolver");
    const file = await resolveVirtualRead(userId, path, mount, isAdmin, locale);
    return file?.content ?? null;
  }
  const node =
    (await getNode(userId, path)) ??
    (await getVirtualTemplateEntries(userId, locale, path)).find(
      (entry) => entry.path === path,
    );
  return node?.nodeType === CortexNodeType.FILE ? (node.content ?? "") : null;
}

/** Every file a delete or a move takes along, and whether `path` is a folder. */
async function filesTaken(
  { userId, locale }: Reader,
  path: string,
): Promise<{ files: string[]; isFolder: boolean }> {
  if (isVirtualWritable(path)) {
    return { files: [path], isFolder: false };
  }
  const templates = await getVirtualTemplateEntries(userId, locale, path);
  const files = [
    ...new Set([
      ...(await liveFilesAt(userId, path)),
      ...templates
        .filter(({ nodeType }) => nodeType === CortexNodeType.FILE)
        .map((entry) => entry.path),
    ]),
  ].toSorted((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return { files, isFolder: !files.includes(path) };
}

export class CortexPreviewRepository {
  static async preview({
    data,
    user,
    locale,
    logger,
    t,
  }: {
    data: CortexPreviewRequestOutput;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: CortexPreviewT;
  }): Promise<ResponseType<CortexPreviewResponseOutput>> {
    const reader: Reader = {
      userId: user.id,
      isAdmin: user.roles.includes(UserPermissionRole.ADMIN),
      locale,
    };
    const path = normalizeToCanonicalPath(normalizePath(data.path), locale);
    try {
      const preview =
        data.change === "edit"
          ? CortexPreviewRepository.edit(reader, path, data)
          : data.change === "write"
            ? CortexPreviewRepository.write(reader, path, data)
            : CortexPreviewRepository.take(reader, path, data);
      return success(await preview);
    } catch (error) {
      logger.error("Cortex preview failed", parseError(error), {
        change: data.change,
      });
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async edit(
    reader: Reader,
    path: string,
    data: CortexPreviewRequestOutput,
  ): Promise<CortexPreviewResponseOutput> {
    let target = path;
    let before = await currentText(reader, path);
    if (before === null && !isVirtualWritable(path)) {
      const { target: named } = await findEditTarget(
        reader.userId,
        reader.locale,
        path,
      );
      if (named) {
        target = named;
        before = await currentText(reader, named);
      }
    }
    if (before === null) {
      return unchanged(target, "missing");
    }
    const edited = applyEdit(before, {
      ...data,
      ...resolveEditReplacement(data),
    });
    return edited.kind === "edited"
      ? textChange(target, before, edited.content)
      : unchanged(target, "noMatch");
  }

  private static async write(
    reader: Reader,
    path: string,
    { content = "" }: CortexPreviewRequestOutput,
  ): Promise<CortexPreviewResponseOutput> {
    return textChange(path, await currentText(reader, path), content);
  }

  private static async take(
    reader: Reader,
    path: string,
    { change, recursive, to }: CortexPreviewRequestOutput,
  ): Promise<CortexPreviewResponseOutput> {
    const { files, isFolder } = await filesTaken(reader, path);
    const target =
      change === "move" && to
        ? normalizeToCanonicalPath(normalizePath(to), reader.locale)
        : null;
    const exists = files.length > 0 || (await pathExists(reader.userId, path));
    return {
      responsePath: path,
      files: files.slice(0, MAX_LISTED_FILES),
      fileCount: files.length,
      isNew: false,
      diff: null,
      problem: !exists
        ? "missing"
        : change === "delete" && isFolder && !recursive
          ? "needsRecursive"
          : target !== null && (await pathExists(reader.userId, target))
            ? "targetTaken"
            : null,
    };
  }
}

function unchanged(
  path: string,
  problem: CortexPreviewResponseOutput["problem"],
): CortexPreviewResponseOutput {
  return {
    responsePath: path,
    files: [],
    fileCount: 0,
    isNew: false,
    diff: null,
    problem,
  };
}

function textChange(
  path: string,
  before: string | null,
  after: string,
): CortexPreviewResponseOutput {
  return {
    responsePath: path,
    files: [path],
    fileCount: 1,
    isNew: before === null,
    diff: buildCortexDiff(before ?? "", after),
    problem: null,
  };
}
