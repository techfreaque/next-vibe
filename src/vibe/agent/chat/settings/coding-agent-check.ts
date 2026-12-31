import "server-only";

import { and, eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import {
  type ChatModelId,
  getChatModelById,
  isChatModelId,
  isRetiredChatModel,
  pickedChatModelId,
} from "../../ai-stream/models";
import { codingOptionsOf } from "../../ai-stream/run/coding-options";
import { VIBE_CODER_SKILL_ID } from "../../skills/constants";
import { projectFolder } from "../../skills/favorites/coding-agent/project-folder";
import { chatFavorites } from "../../skills/favorites/db";
import { isUuid } from "../slugify";
import {
  type CodingAgentPreference,
  readCodingAgentPreference,
} from "./coding-agent-preference";
import type { SettingsT } from "./i18n";

/** Refuses a choice no run could start with, and returns it ready to save. */
export async function checkCodingAgentPreference(
  preference: CodingAgentPreference,
  userId: string,
  t: SettingsT,
): Promise<ResponseType<CodingAgentPreference>> {
  const { model, favoriteId, cwd, sandbox, effort } =
    readCodingAgentPreference(preference);
  let modelId: ChatModelId | null = null;
  if (favoriteId) {
    const [favorite] = await db
      .select({ modelSelection: chatFavorites.modelSelection })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, userId),
          isUuid(favoriteId)
            ? eq(chatFavorites.id, favoriteId)
            : eq(chatFavorites.slug, favoriteId),
          eq(chatFavorites.skillId, VIBE_CODER_SKILL_ID),
        ),
      )
      .limit(1);
    if (!favorite) {
      return fail({
        message: t("post.codingAgent.favoriteGone"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    modelId = pickedChatModelId(favorite.modelSelection);
  } else if (model) {
    if (
      !isChatModelId(model) ||
      isRetiredChatModel(model) ||
      !getChatModelById(model).supportsTools
    ) {
      return fail({
        message: t("post.codingAgent.modelGone"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    modelId = model;
  }
  if (typeof preference !== "object" || !(cwd || sandbox || effort)) {
    return success(preference);
  }
  const options = modelId && codingOptionsOf(modelId);
  const folder = cwd && projectFolder(cwd);
  if (cwd && !folder) {
    return fail({
      message: t("post.codingAgent.folderMissing", { folder: cwd }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (
    !options ||
    (cwd && !options.hasFolder) ||
    (sandbox && !options.sandboxes.includes(sandbox)) ||
    (effort && !options.efforts.includes(effort))
  ) {
    return fail({
      message: t("post.codingAgent.optionUnsupported"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success({ ...preference, ...(folder && { cwd: folder }) });
}
