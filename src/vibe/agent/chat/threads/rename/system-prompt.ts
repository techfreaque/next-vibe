/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";

import type { SystemPromptFragment } from "../../../ai-stream/system-prompt/types";
import { FOLDER_DENIED_TOOL_IDS } from "../../config";
import { chatFolders, chatThreads } from "../../db";
import { canRenameThread } from "../../permissions/permissions";
import { THREAD_RENAME_ALIAS } from "./constants";
import { getIncognitoRename } from "./incognito-title-cache";

// ─── Fragment ──────────────────────────────────────────────────────────────────
//
// Per-turn thread titling: the model silently calls `rename-thread` (via
// execute-tool) in the SAME turn as its real answer, naming the thread from the
// conversation so far. Required while the thread still has its opening title
// (opening-title.ts) and no summary; never announced.
export const threadRenameFragment: SystemPromptFragment = {
  id: "thread-rename",
  // TRAILING on purpose: it carries the LIVE thread title (changes per turn) so it
  // must stay OUT of the cached leading prefix. It's the last thing the model reads
  // before the user message (recency). The urgency has to come from the WORDING,
  // not the placement — see the [MANDATORY THIS TURN] framing below.
  placement: "trailing",
  priority: 10,
  build: async (params) => {
    const { threadId } = params;
    if (params.toolsDisabled) {
      // Text-only run: there is no rename tool to call.
      return null;
    }
    if (params.answerEndsTurn) {
      // This model cannot call a tool after its answer: asked for both, it
      // wrote the call into the answer. Calling first held the first visible
      // word back by a whole model step (about 5 s, 2026-12-27). The thread
      // keeps its opening words as title; a user can still ask for a rename.
      return null;
    }
    if (!threadId && params.threadlessPreview) {
      // system-prompt-debug preview of a chat that does not exist yet: there
      // is no thread to rename, so the fragment has nothing to say.
      return null;
    }
    if (!threadId) {
      // Caller frames name WHICH prompt build ran without a thread (prod row
      // 11-16 07:44, incognito guest, said nothing about the path).
      params.logger.error(
        "Missing threadid in system prompt, wont show rename prompt fragment",
        {
          userId: params.user.isPublic ? null : params.user.id,
          leadId: params.user.leadId,
          isPublic: params.user.isPublic,
          isIncognito: params.isIncognito,
          rootFolderId: params.rootFolderId,
          subFolderId: params.subFolderId,
          callerStack: new Error("trace").stack
            ?.split("\n")
            .slice(2, 9)
            .map((line) => line.trim())
            .join(" | "),
        },
      );
      return null;
    }

    let row:
      | { title: string; description: string | null; titleSetByUser?: boolean }
      | undefined;
    if (params.isIncognito) {
      // Incognito threads have no DB row. Prefer a rename recorded by THIS
      // run (so the mid-loop prompt refresh sees the new title instead of
      // re-demanding a rename), else the client-sent localStorage
      // title/description carried on the stream request.
      row =
        getIncognitoRename(params.streamRunId, threadId) ??
        (params.incognitoThreadTitle
          ? {
              title: params.incognitoThreadTitle,
              description: params.incognitoThreadDescription ?? null,
            }
          : undefined);
    } else {
      const [storedThread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);
      if (storedThread?.rootFolderId === DefaultFolderId.PUBLIC) {
        const [folder] = storedThread.folderId
          ? await db
              .select()
              .from(chatFolders)
              .where(eq(chatFolders.id, storedThread.folderId))
              .limit(1)
          : [];
        if (
          !(await canRenameThread(
            params.user,
            storedThread,
            folder ?? null,
            params.logger,
            params.locale,
          ))
        ) {
          return null;
        }
      }
      row = storedThread;
    }

    if (!row?.title) {
      return null;
    }
    const isNew = !row.description;
    const desc = row.description ? ` / "${row.description}"` : "";
    // Relay RECEIVER: this thread is OWNED by the caller — the rename must
    // round-trip to it (`<caller>__rename-thread`), else the executor renames its
    // OWN local copy and the owner's title never updates (mirror titles diverge).
    const renameToolName = params.relayCallerInstanceId
      ? `${params.relayCallerInstanceId}__${THREAD_RENAME_ALIAS}`
      : THREAD_RENAME_ALIAS;
    const renameInput = {
      title: "Weekend plans",
      description:
        "The user is planning a weekend trip and comparing train routes.",
      ...(row.titleSetByUser ? { userRequested: true } : {}),
    };
    // Folders that deny execute-tool must call rename-thread
    // DIRECTLY - routing it through execute-tool there was always rejected
    // ("execute-tool denied by permission cascade"), so those threads never got
    // a title. A direct call has no callbackMode (that is an execute-tool arg).
    const executeToolDenied =
      FOLDER_DENIED_TOOL_IDS[params.rootFolderId]?.includes(
        EXECUTE_TOOL_ALIAS,
      ) ?? false;
    const callShape = executeToolDenied
      ? `${renameToolName} with arguments ${JSON.stringify(renameInput)}`
      : `execute-tool with arguments ${JSON.stringify({ toolName: renameToolName, input: renameInput, ...(params.user.isPublic ? {} : { callbackMode: "endLoop" }) })}${params.user.isPublic ? " (include only toolName and input)" : ""}`;
    const timing =
      "Finish the user's request first. Once all work is complete, write the visible answer and silently call the rename tool in the same response. If you already answered this turn, send only the rename. Never end the turn with work pending.";
    const userTitle =
      "Apply the user's latest rename request, including a standing rename instruction from this conversation or saved preferences when its condition is met. Set userRequested to true for that rename. The user does not need to repeat the request.";

    if (row.titleSetByUser) {
      return `[USER-CHOSEN TITLE] Current title "${row.title}". Keep this title when answering ordinary requests, including when the topic changes. Call the rename tool only when a user rename request applies. ${userTitle} For that request, finish the other work first and then apply the requested title or naming format silently. Example for an explicitly requested rename: ${callShape}. The tool uses the current thread.`;
    }

    const fields = `Example: ${callShape}. ${userTitle} For automatic renames, send only title and description (do not include userRequested or any other keys; this tool always renames the current thread). Replace the example title and description with a title of up to eight words and a one-sentence summary of this conversation (under 300 characters).`;

    if (isNew) {
      return `[MANDATORY THIS TURN, ALONGSIDE YOUR ANSWER] This thread is still named after its first message. Give it a title even if the conversation is just starting. ${timing} ${fields}`;
    }

    const previewOnly =
      params.isIncognito && params.relayCallerInstanceId
        ? "If only the summary changed, send the description and repeat the current title."
        : "If only the summary changed, send the description and omit the title.";
    return `[RENAME IF STALE] Current title "${row.title}"${desc}. When no user rename request applies, rename only if the topic has shifted or the summary no longer fits. ${timing} ${fields} ${previewOnly}`;
  },
};
