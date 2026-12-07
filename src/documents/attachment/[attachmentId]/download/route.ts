/**
 * Attachment Download Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AttachmentDownloadRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, platform, logger, locale }) =>
      AttachmentDownloadRepository.download(
        user.id,
        urlPathParams.attachmentId,
        platform,
        logger,
        locale,
      ),
  },
});
