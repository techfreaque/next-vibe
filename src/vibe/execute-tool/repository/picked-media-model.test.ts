import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import type { ToolCall } from "../../agent/chat/db";
import { ImageGenModelId } from "../../agent/media/image-generation/models";
import { ModelSelectionType } from "../../agent/skills/enum";
import { VideoGenModelId } from "../../agent/media/video-generation/models";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { CallbackMode } from "../constants";
import { ExecuteToolGuards } from "./guards";
import {
  approvedMediaModels,
  personalMediaModel,
  pickedMediaModelRefusal,
} from "./picked-media-model";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const user = {
  isPublic: false as const,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const picked = ImageGenModelId.Z_IMAGE_TURBO;
const other = ImageGenModelId.FLUX_3_KLEIN;

function chat(extra: Partial<ToolExecutionContext> = {}): ToolExecutionContext {
  return {
    ...makeHeadlessContext(undefined, undefined, "UTC"),
    rootFolderId: DefaultFolderId.PRIVATE,
    headless: false,
    pickedMediaModels: { image: picked },
    approvedMediaModels: [],
    ...extra,
  };
}
const refusal = (
  model: string | undefined,
  context = chat(),
  toolName = "generate_image",
): ReturnType<typeof pickedMediaModelRefusal> =>
  pickedMediaModelRefusal({
    toolName,
    input: { prompt: "a red door", ...(model ? { model } : {}) },
    toolExecutionContext: context,
    user,
    logger,
    t,
  });

afterEach(() => mock.restore());

it("asks only when the call leaves the model the person picked", async () => {
  expect(await refusal(undefined)).toBeNull();
  expect(await refusal(picked)).toBeNull();
  const asked = await refusal(other);
  expect(asked?.errorType).toBe(ErrorResponseTypes.APPROVAL_REQUIRED);
  // A default is nobody's pick, and a pick counts for its own tool only.
  expect(await refusal(other, chat({ pickedMediaModels: {} }))).toBeNull();
  expect(
    await refusal(VideoGenModelId.WAN_2_7_T2V, chat(), "generate_video"),
  ).toBeNull();
});

it("asks once per tool and model in a chat", async () => {
  const approved = { approvedMediaModels: [`generate_image:${other}`] };
  expect(await refusal(other, chat(approved))).toBeNull();
  expect(await refusal(other, chat({ isConfirmedReExecution: true }))).toBeNull();
});

it("reads approvals from both forms of a call, never from a declined one", () => {
  const call = (extra: Partial<ToolCall>): ToolCall => ({
    toolCallId: "call",
    toolName: "generate_image",
    args: { prompt: "x", model: other },
    ...extra,
  });
  const key = `generate_image:${other}`;
  expect(approvedMediaModels([call({ isConfirmed: true })])).toEqual([key]);
  expect(
    approvedMediaModels([
      call({
        isConfirmed: true,
        toolName: "execute-tool",
        args: { toolName: "generate_image", input: { model: other } },
      }),
    ]),
  ).toEqual([key]);
  // The model can also stand next to the tool's name.
  expect(
    approvedMediaModels([
      call({
        isConfirmed: true,
        toolName: "execute-tool",
        args: { toolName: "generate_image", model: other, prompt: "a door" },
      }),
    ]),
  ).toEqual([key]);
  expect(approvedMediaModels([call({}), undefined])).toEqual([]);
});

it("counts a favorite, an own skill and the Studio as the person's pick", () => {
  const manual = {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: picked,
  };
  for (const source of ["favorite", "ownSkill", "studio"] as const) {
    expect(personalMediaModel(manual, source)).toBe(picked);
  }
  for (const source of ["skill", "system"] as const) {
    expect(personalMediaModel(manual, source)).toBeUndefined();
  }
});

it("waits on the card in a chat and refuses where nobody can answer", async () => {
  spyOn(ExecuteToolGuards, "isToolCallable").mockResolvedValue(true);
  const run = (
    context: ToolExecutionContext,
  ): ReturnType<typeof ExecuteToolGuards.preflight> => {
    const input = { prompt: "a red door", model: other };
    return ExecuteToolGuards.preflight({
      ctx: {
        toolName: "generate_image",
        user,
        locale: defaultLocale,
        logger,
        platform: Platform.AI,
        t,
        toolExecutionContext: context,
      },
      callbackMode: CallbackMode.WAIT,
      instanceId: undefined,
      input,
    });
  };
  const waiting = await run(chat());
  expect(waiting?.success && waiting.data).toMatchObject({
    status: "waiting_for_confirmation",
  });
  const refused = await run(chat({ headless: true }));
  expect(refused?.success).toBe(false);
  expect(refused?.success === false && refused.errorType.errorKey).toBe(
    ErrorResponseTypes.APPROVAL_REQUIRED.errorKey,
  );
});
