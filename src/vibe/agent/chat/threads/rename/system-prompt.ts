/* eslint-disable i18next/no-literal-string */
import "server-only";

import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";

import { resolvePromptToolPermissions } from "../../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../../ai-stream/system-prompt/types";
import { THREAD_RENAME_ALIAS } from "./constants";
import { getIncognitoRename } from "./incognito-title-cache";
import { readThreadForRenamePrompt } from "./prompt-access";

// ─── Fragment ──────────────────────────────────────────────────────────────────
//
// Per-turn thread titling: the model silently calls `rename-thread` (via
// execute-tool) in the SAME turn as its real answer, naming the thread from the
// conversation so far. Asked for while the thread still has its opening title
// (opening-title.ts) and no summary, later only for a new subject; never announced.
export const threadRenameFragment: SystemPromptFragment = {
  id: "thread-rename",
  // TRAILING on purpose: it carries the LIVE thread title (changes per turn) so it
  // must stay OUT of the cached leading prefix. It's the last thing the model reads
  // before the user message (recency).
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
      row = await readThreadForRenamePrompt(
        threadId,
        params.user,
        params.logger,
        params.locale,
      );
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
    // Chats that deny execute-tool must call rename-thread
    // DIRECTLY - routing it through execute-tool there was always rejected
    // ("execute-tool denied by permission cascade"), so those threads never got
    // a title. A direct call has no callbackMode (that is an execute-tool arg).
    const { deniedToolIds } = await resolvePromptToolPermissions(params);
    const executeToolDenied = deniedToolIds.has(EXECUTE_TOOL_ALIAS);
    // No callbackMode here: models copied an "endLoop" of this example onto
    // other tools, and the turn ended without an answer. The loop closes by
    // itself after a rename that follows the answer (end-loop.ts).
    const callShape = executeToolDenied
      ? `${renameToolName} with arguments ${JSON.stringify(renameInput)}`
      : `execute-tool with arguments ${JSON.stringify({ toolName: renameToolName, input: renameInput })}${params.user.isPublic ? " (include only toolName and input)" : ""}`;
    // The order is the point: a rename sent before the answer costs a second
    // model request for the answer itself, and the user waits for both.
    const answerFirst =
      "Use any tools needed for the request, then answer the user. After the last sentence, make a separate call to the rename tool as your final action. Keep it in the same response and put the title and description in that call alone. Never mention the title.";
    const userTitle =
      "Apply the user's latest rename request, including a standing rename instruction from this conversation or saved preferences when its condition is met. Set userRequested to true for that rename. The user does not need to repeat the request.";

    if (row.titleSetByUser) {
      return `[USER-CHOSEN TITLE] Current title "${row.title}". Keep this title when answering ordinary requests, including when the topic changes. Call the rename tool only when a user rename request applies. ${userTitle} For that request, finish the other work first and then apply the requested title or naming format silently. Example for an explicitly requested rename: ${callShape}. The tool uses the current thread.`;
    }

    // The automatic case comes first: told about userRequested first, glm set
    // it on its own renames, which locks the title as the user's.
    const fields = `Example: ${callShape}. Send only title and description (no other keys; this tool always renames the current thread). One exception: when the user asked for a title or a rename, in this conversation or in a saved preference whose condition is met, apply that wish and add userRequested: true. Replace the example title and description with a title of up to eight words and a one-sentence summary of this conversation (under 300 characters).`;

    if (isNew) {
      return `[THREAD TITLE, AFTER YOUR ANSWER] This thread is still named after its first message. ${answerFirst} ${fields}`;
    }

    // "The summary no longer fits" was true on nearly every message of a
    // running story: 42 % of such answers renamed (prod, 2026-12-28). The
    // comparison comes first: told to keep the title first, a model overlooked
    // real changes of subject.
    return `[THREAD TITLE] Current title "${row.title}"${desc}. Compare the user's new message with this title. If it asks about something else, or a user rename request applies, rename after the answer. If the conversation, story or task goes on, keep the title, whatever happens in it. When you rename: ${answerFirst} ${fields}`;
  },
};
