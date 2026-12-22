import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { MailAttachmentRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({
      data,
      user,
      platform,
      toolExecutionContext,
      logger,
      t,
    }) =>
      await MailAttachmentRepository.read(
        data,
        user,
        platform,
        toolExecutionContext.remoteHttpDispatch,
        logger,
        t,
      ),
  },
});
