import "server-only";

import { and, eq, or, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { z } from "zod";

import { chatMessages, type ToolCall } from "../../agent/chat/db";
import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "../../agent/media/image-generation/models";
import type { MediaModelSource } from "../../agent/media/media-studio/defaults/apply";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import {
  getMusicGenModelById,
  MusicGenModelId,
} from "../../agent/media/music-generation/models";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import {
  getVideoGenModelById,
  VideoGenModelId,
} from "../../agent/media/video-generation/models";
import { getModelPrice } from "../../agent/models/models";
import { ModelSelectionType } from "../../agent/skills/enum";
import { getPreferredName } from "../../core/core-utils/path";
import type { ErrorResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import type { AiT } from "../../platforms/ai/i18n";
import { EXECUTE_TOOL_ALIAS } from "../constants";
import { needsApproval } from "../needs-approval";

type MediaKind = "image" | "video" | "music";

/** What the account chose itself. A built-in skill's or our model is nobody's pick. */
const PERSONAL_SOURCES: ReadonlySet<MediaModelSource> = new Set([
  "favorite",
  "ownSkill",
  "studio",
]);

interface Selection {
  selectionType: string;
  manualModelId?: string;
}

/** The one model a person picked for a slot, or undefined when nobody did. */
export function personalMediaModel(
  selection: Selection,
  source: MediaModelSource | undefined,
): string | undefined {
  return source &&
    PERSONAL_SOURCES.has(source) &&
    selection.selectionType === ModelSelectionType.MANUAL
    ? selection.manualModelId
    : undefined;
}

function mediaKind(toolName: string): MediaKind | undefined {
  const name = getPreferredName(toolName);
  return name === getPreferredName(IMAGE_GEN_ALIAS)
    ? "image"
    : name === getPreferredName(VIDEO_GEN_ALIAS)
      ? "video"
      : name === getPreferredName(MUSIC_GEN_ALIAS)
        ? "music"
        : undefined;
}

function mediaModel(
  kind: MediaKind,
  id: string,
): { name: string; credits: number } | undefined {
  const image = z.enum(ImageGenModelId).safeParse(id).data;
  const video = z.enum(VideoGenModelId).safeParse(id).data;
  const music = z.enum(MusicGenModelId).safeParse(id).data;
  const model =
    kind === "image"
      ? image && getImageGenModelById(image)
      : kind === "video"
        ? video && getVideoGenModelById(video)
        : music && getMusicGenModelById(music);
  return (
    model && {
      name: model.name,
      credits: getModelPrice(model),
    }
  );
}

/**
 * Setup puts the picks on the context. A call relayed here for a chat whose
 * loop runs on another instance comes without them: ask the same cascade.
 */
async function pickedModel(
  kind: MediaKind,
  context: ToolExecutionContext,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<string | undefined> {
  if (context.pickedMediaModels) {
    return context.pickedMediaModels[kind];
  }
  if (user.isPublic || (!context.favoriteId && !context.skillId)) {
    return undefined;
  }
  const [{ resolveSkillFavoriteContext }, { ModalityResolver }, studio] =
    await Promise.all([
      import("../../agent/skills/resolve/resolver"),
      import("../../agent/ai-stream/repository/model-choice/modality-resolver"),
      import("../../agent/media/media-studio/defaults/repository").then(
        ({ StudioDefaultsRepository }) =>
          StudioDefaultsRepository.load(user.id, logger),
      ),
    ]);
  const { favorite, skill } = await resolveSkillFavoriteContext({
    favoriteId: context.favoriteId ?? null,
    skillId: context.skillId ?? null,
    userId: user.id,
  });
  const bridge = {
    favorite,
    skill,
    studioImageModel: studio.image.model,
    studioVideoModel: studio.video.model,
  };
  const pick =
    kind === "image"
      ? ModalityResolver.resolveImageGenPick(bridge)
      : kind === "video"
        ? ModalityResolver.resolveVideoGenPick(bridge)
        : ModalityResolver.resolveMusicGenPick(bridge);
  return personalMediaModel(pick.selection, pick.source);
}

const callArguments = z.object({
  toolName: z.string().optional(),
  model: z.string().optional(),
  input: z.object({ model: z.string().optional() }).optional(),
});

/** `tool:model` of every call the person said yes to on its card. */
export function approvedMediaModels(
  calls: readonly (ToolCall | undefined)[],
): string[] {
  return calls.flatMap((call) => {
    if (!call?.isConfirmed) {
      return [];
    }
    const args = callArguments.safeParse(call.args).data;
    const wrapped = call.toolName === EXECUTE_TOOL_ALIAS;
    const tool = wrapped ? args?.toolName : call.toolName;
    // A wrapped call can also name the model next to the tool.
    const model = (wrapped && args?.input?.model) || args?.model;
    return tool && model ? [`${getPreferredName(tool)}:${model}`] : [];
  });
}

async function wasApproved(
  toolName: string,
  model: string,
  context: ToolExecutionContext,
): Promise<boolean> {
  const key = `${getPreferredName(toolName)}:${model}`;
  // An incognito chat lives in the browser: setup read its calls.
  if (context.approvedMediaModels) {
    return context.approvedMediaModels.includes(key);
  }
  if (!context.threadId) {
    return false;
  }
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const rows = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, context.threadId),
        sql`${call}->>'isConfirmed' = 'true'`,
        or(
          sql`${call}->'args'->>'model' = ${model}`,
          sql`${call}->'args'->'input'->>'model' = ${model}`,
        ),
      ),
    );
  return approvedMediaModels(
    rows.map(({ metadata }) => metadata?.toolCall),
  ).includes(key);
}

/**
 * A model a person picked is never replaced on the chat model's own decision:
 * a call with another one waits on the approval card, and is refused where
 * nobody can answer. The same model for the same tool is asked once per chat.
 */
export async function pickedMediaModelRefusal(params: {
  toolName: string;
  input: Record<string, WidgetData>;
  toolExecutionContext: ToolExecutionContext;
  user: JwtPayloadType;
  logger: EndpointLogger;
  t: AiT;
}): Promise<ErrorResponseType | null> {
  const { toolName, input, toolExecutionContext, user, logger, t } = params;
  const kind = mediaKind(toolName);
  const requested = input["model"];
  if (
    !kind ||
    typeof requested !== "string" ||
    toolExecutionContext.isConfirmedReExecution === true
  ) {
    return null;
  }
  const picked = await pickedModel(kind, toolExecutionContext, user, logger);
  if (!picked || picked === requested) {
    return null;
  }
  const other = mediaModel(kind, requested);
  if (
    !other ||
    (await wasApproved(toolName, requested, toolExecutionContext))
  ) {
    return null;
  }
  return needsApproval(
    t("executeTool.post.errors.pickedMediaModel.title", {
      picked: mediaModel(kind, picked)?.name ?? picked,
      requested: other.name,
      credits: other.credits,
    }),
    "picked-media-model",
  );
}
