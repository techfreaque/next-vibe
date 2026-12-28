/**
 * Two copies of one message, arriving at the same moment: one run, one answer.
 * Real database: the claim is a unique index, so it holds for both nodes.
 */
import "server-only";

import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { AiStreamRepository } from "../repository";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../testing/e2e-credit-user";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import { ChatStreamRepository } from "./repository";
import { withdrawMessage } from "./withdraw-message";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
let person: E2ECreditUser;
beforeAll(async () => {
  person = await createE2ECreditUser("send-once", 100);
}, 60_000);
afterAll(async () => {
  await person.remove();
});

type Operation = "send" | "retry" | "edit";
type Answer = Awaited<ReturnType<typeof ChatStreamRepository.start>>;

function message(
  operation: Operation,
  rootFolderId: DefaultFolderId,
): () => Promise<Answer> {
  const data = definitions.POST.requestSchema.parse({
    ...definitions.POST.examples.requests?.default,
    operation,
    rootFolderId,
    threadId: crypto.randomUUID(),
    userMessageId: crypto.randomUUID(),
  });
  return () =>
    ChatStreamRepository.start({
      data,
      t,
      locale: defaultLocale,
      logger,
      user: person.user,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
}

for (const folder of [DefaultFolderId.PRIVATE, DefaultFolderId.INCOGNITO]) {
  for (const operation of ["send", "retry", "edit"] as const) {
    it(`runs two simultaneous copies of a ${folder} ${operation} once`, async () => {
      const dispatch = spyOn(
        AiStreamRepository,
        "createAiStream",
      ).mockResolvedValue(
        success({
          success: true,
          messageId: crypto.randomUUID(),
          responseThreadId: crypto.randomUUID(),
        }),
      );
      try {
        const run = message(operation, folder);
        const [first, copy] = await Promise.all([run(), run()]);
        expect(first.success).toBe(true);
        expect(copy).toEqual(first);
        expect(await run()).toEqual(first);
        expect(dispatch).toHaveBeenCalledTimes(1);
      } finally {
        dispatch.mockRestore();
      }
    });
  }

  it(`lets a refused ${folder} message be sent again under its id`, async () => {
    const refusal = fail({
      message: t("route.errors.invalidJson"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    const dispatch = spyOn(
      AiStreamRepository,
      "createAiStream",
    ).mockResolvedValue(refusal);
    try {
      const run = message("send", folder);
      const both = await Promise.all([run(), run()]);
      expect(both.map((answer) => answer.success)).toEqual([false, false]);
      dispatch.mockResolvedValue(
        success({
          success: true,
          messageId: crypto.randomUUID(),
          responseThreadId: crypto.randomUUID(),
        }),
      );
      expect((await run()).success).toBe(true);
    } finally {
      dispatch.mockRestore();
    }
  });
}

for (const folder of [DefaultFolderId.PRIVATE, DefaultFolderId.INCOGNITO]) {
  it(`never runs a late copy of a ${folder} message that was replaced or taken back`, async () => {
    const dispatch = spyOn(
      AiStreamRepository,
      "createAiStream",
    ).mockResolvedValue(
      success({
        success: true,
        messageId: crypto.randomUUID(),
        responseThreadId: crypto.randomUUID(),
      }),
    );
    const runs = (): (string | null | undefined)[] =>
      dispatch.mock.calls.map(([call]) => call.data.userMessageId);
    const threadId = crypto.randomUUID();
    const send = (
      userMessageId: string,
      replacesMessageIds?: string[],
    ): Promise<Answer> =>
      ChatStreamRepository.start({
        data: definitions.POST.requestSchema.parse({
          ...definitions.POST.examples.requests?.default,
          operation: "send",
          rootFolderId: folder,
          threadId,
          userMessageId,
          replacesMessageIds,
        }),
        t,
        locale: defaultLocale,
        logger,
        user: person.user,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
    try {
      const [original, changed, takenBack] = [
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
      ];
      expect((await send(changed, [original])).success).toBe(true);
      expect((await send(original)).success).toBe(false);

      const message = { threadId, messageId: takenBack };
      expect(await withdrawMessage(person.user, message, logger)).toBe(true);
      expect((await send(takenBack)).success).toBe(false);
      expect(runs()).toEqual([changed]);

      // One that arrived first stays: its answer is on the page.
      expect(
        await withdrawMessage(
          person.user,
          { threadId, messageId: changed },
          logger,
        ),
      ).toBe(false);
    } finally {
      dispatch.mockRestore();
    }
  });
}
