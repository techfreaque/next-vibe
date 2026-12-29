import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { freeName } from "../../_shared/free-name";
import { saveWorkspaceFile } from "../../_shared/workspace-files";
import { normalizePath, normalizeToCanonicalPath } from "../../repository";
import { listFolder } from "../../store/workspace-index";
import type {
  CortexUploadRequestOutput,
  CortexUploadResponseOutput,
} from "./definition";

export class CortexUploadRepository {
  /** Never replaces a file: a second "plan.pdf" becomes "plan (2).pdf". */
  static async upload({
    data: { folder: rawFolder, file, changeId },
    user,
    locale,
    logger,
    toolExecutionContext,
    platform,
  }: {
    data: CortexUploadRequestOutput;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexUploadResponseOutput>> {
    const folder = normalizeToCanonicalPath(normalizePath(rawFolder), locale);
    const { entries } = await listFolder(
      { userId: user.id, locale, isAdmin: false },
      folder,
    );
    const saved = await saveWorkspaceFile({
      changeId,
      user,
      locale,
      path: `${folder}/${freeName(
        // Signs a path cannot hold.
        file.name.replaceAll(/[/\\%]|\.{2,}/g, "-"),
        entries.map(({ name }) => name),
      )}`,
      bytes: new Uint8Array(await file.arrayBuffer()),
      mimeType: file.type || undefined,
      savedFrom: file.name,
      toolExecutionContext,
      platform,
      logger,
    });
    return saved.success ? success({ responsePath: saved.data.path }) : saved;
  }
}
