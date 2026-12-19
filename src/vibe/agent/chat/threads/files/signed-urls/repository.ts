/**
 * Signed chat file links: each requested path gets a short-lived link only
 * when the caller passes the same access check the file route runs.
 * Paths the caller may not read are left out; the page keeps its cookie link.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { signChatFileUrl } from "../../../storage/signed-file-url";
import { parseStorageFileRef } from "../../../storage/storage-url";
import { ChatFileRepository } from "../[threadId]/[filename]/repository";
import type {
  SignedChatFileUrlsRequestOutput,
  SignedChatFileUrlsResponseOutput,
} from "./definition";

export class SignedChatFileUrlsRepository {
  static async sign(
    data: SignedChatFileUrlsRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request: Request | undefined,
  ): Promise<ResponseType<SignedChatFileUrlsResponseOutput>> {
    const urls: SignedChatFileUrlsResponseOutput["urls"] = [];
    for (const path of new Set(data.paths)) {
      const ref = parseStorageFileRef(path);
      if (!ref) {
        continue;
      }
      const source = await ChatFileRepository.getFileSource(
        ref,
        user,
        logger,
        locale,
        request,
      );
      if (!source) {
        continue;
      }
      const signed = signChatFileUrl(path);
      if (signed) {
        urls.push({ path, url: signed.url, expiresAt: signed.expiresAt });
      }
    }
    return success({ urls });
  }
}
