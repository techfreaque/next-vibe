/* eslint-disable i18next/no-literal-string */
import "server-only";

import type { ModelMessage } from "ai";

import type {
  SystemPromptFragment,
  SystemPromptServerParams,
} from "../../ai-stream/system-prompt/types";
import { CORTEX_READ_ALIAS, CORTEX_SEARCH_ALIAS } from "../../cortex/constants";
import { supportsFolderProjects } from "./subfolders/[subFolderId]/project/project-roots";
import type { ProjectRecallCache } from "./subfolders/[subFolderId]/project/recall-cache";

/**
 * Folder project fragment - custom instructions + knowledge files of the folder
 * the chat runs in (instructions inherit from ancestor folders, outermost
 * first). Sits right after the skill/persona (600). Private/shared folders
 * only; a folder without instructions or files contributes nothing.
 */
export const folderProjectFragment: SystemPromptFragment = {
  id: "folder-project",
  placement: "leading",
  priority: 605,
  build: (params) =>
    buildFolderProjectPrompt(params, params.projectRecallCache),
};

export async function buildFolderProjectPrompt(
  params: SystemPromptServerParams,
  cache?: ProjectRecallCache,
  step?: { branchTip: string | null; messages: readonly ModelMessage[] },
): Promise<string | null> {
  const { subFolderId, user, rootFolderId, isExposedFolder, logger, locale } =
    params;
  // Shared prompts are admitted on the normal local loop, where every
  // follow-up rechecks access. Keep the existing exposed-folder behavior
  // in builders that cannot refresh at admission (such as relay callers).
  if (
    !subFolderId ||
    user.isPublic ||
    !supportsFolderProjects(rootFolderId) ||
    (isExposedFolder && !cache)
  ) {
    return null;
  }

  const { loadProjectContext } =
    await import("./subfolders/[subFolderId]/project/repository");
  const ctx = await loadProjectContext(
    subFolderId,
    user,
    logger,
    locale,
    params.threadId
      ? {
          threadId: params.threadId,
          messageEmbedReady: params.messageEmbedReady,
          step,
        }
      : undefined,
  );
  const cached = cache?.(user.id, subFolderId, params.threadId ?? null, ctx);
  if (!ctx) {
    return null;
  }

  const parts: string[] = [];

  if (ctx.instructions.length > 0) {
    const blocks = ctx.instructions.map((i) =>
      ctx.instructions.length > 1 ? `### ${i.folderName}\n${i.text}` : i.text,
    );
    parts.push(
      `## Project Instructions\n\nThe user set these instructions for this folder. Follow them in every reply unless the user explicitly overrides them.\n\n${blocks.join("\n\n")}`,
    );
  }

  if (ctx.files.length > 0) {
    const isOwner = ctx.ownerUserId === user.id;
    const { rankProjectExcerpts } =
      await import("./subfolders/[subFolderId]/project/recall-ranking");
    const rendered = (cached ?? rankProjectExcerpts(ctx.files, ctx.query)).map(
      (excerpt) =>
        `### ${excerpt.path}${excerpt.section ? ` · ${excerpt.section}` : ""} · line ${excerpt.line}\n${excerpt.text}`,
    );
    let access = "";
    if (isOwner) {
      // Only name cortex-read / cortex-search when this turn's resolved tool
      // whitelist permits them (prod 2026-12-14 MwbIunhCX0owkpgc: a 2-tool
      // skill in a project folder called cortex-read and was denied).
      const { promptToolFilter } =
        await import("../../ai-stream/system-prompt/tool-availability");
      const mayCall = await promptToolFilter(params);
      const canRead = mayCall(CORTEX_READ_ALIAS);
      const canSearch = mayCall(CORTEX_SEARCH_ALIAS);
      if (canRead && canSearch) {
        access = ` For the full text or a search across them use \`${CORTEX_READ_ALIAS}\` or \`${CORTEX_SEARCH_ALIAS}\` with path \`${ctx.knowledgeDir}\`.`;
      } else if (canRead) {
        access = ` For the full text use \`${CORTEX_READ_ALIAS}\` with path \`${ctx.knowledgeDir}\`.`;
      } else if (canSearch) {
        access = ` To search across them use \`${CORTEX_SEARCH_ALIAS}\` with path \`${ctx.knowledgeDir}\`.`;
      }
    }
    if (rendered.length > 0 || access) {
      parts.push(
        `## Project Knowledge\n\nReference excerpts from this project's attached files, ranked by relevance. Use them as ground truth for this project and cite the file and section when useful.${access}${rendered.length > 0 ? `\n\n${rendered.join("\n\n")}` : ""}`,
      );
    }
  }

  return parts.length > 0 ? parts.join("\n\n") : null;
}
