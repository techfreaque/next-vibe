import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";

import type { ToolConfigItem } from "../../chat/settings/definition";
import { THREAD_RENAME_ALIAS } from "../../chat/threads/rename/constants";
import {
  CORTEX_CHANGES_ALIAS,
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_PROPOSE_ALIAS,
  CORTEX_RESTORE_ALIAS,
  CORTEX_TRASH_ALIAS,
  CORTEX_UNDO_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../cortex/constants";
import { IMAGE_GEN_ALIAS } from "../../media/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../media/music-generation/constants";
import { TRANSCRIBE_AUDIO_ALIAS } from "../../media/speech-to-text/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../media/text-to-speech/constants";
import { VIDEO_GEN_ALIAS } from "../../media/video-generation/constants";
import { MODEL_LIST_ALIAS } from "../../models/list/constants";

/**
 * Tools the platform's own system prompt and runtime tell the model to call
 * (not the user's tool choice) - always callable through an availableTools
 * restriction unless explicitly denied (e.g. await-task in INCOGNITO).
 * tool-help filters its output through resolveAgentContext, so it never
 * exposes tools outside the caller's whitelist.
 */
const HOUSEKEEPING_TOOL_IDS: readonly string[] = [
  THREAD_RENAME_ALIAS,
  TOOL_HELP_ALIAS,
  AWAIT_TASK_ALIAS,
];

/**
 * Tools every skill may call through an availableTools restriction, always
 * behind the user's confirmation, unless explicitly denied. Reaching support
 * must never depend on which skill a thread runs (T-146: uncensored-coder's
 * whitelist refused contact-form; the user had to start a new thread).
 */
const CONFIRMED_EVERYWHERE_TOOL_IDS: readonly string[] = [CONTACT_FORM_ALIAS];

/**
 * Media tools whose schemas explicitly instruct the model to call `models`
 * (`MODEL_LIST_ALIAS`) to inspect supported models, capabilities, and voices.
 * Whenever an availableTools whitelist includes any of these, `models`
 * (read-only, public/customer/admin) must also be callable unless explicitly
 * denied; otherwise the model obeys the schema and hits `not_in_whitelist`
 * (prod 2026-12-23: uncensored-agent__kimi on generate_image).
 */
const MEDIA_MODEL_LOOKUP_TRIGGER_TOOL_IDS: readonly string[] = [
  IMAGE_GEN_ALIAS,
  VIDEO_GEN_ALIAS,
  MUSIC_GEN_ALIAS,
  TEXT_TO_SPEECH_ALIAS,
  TRANSCRIBE_AUDIO_ALIAS,
];

/**
 * Tools that change files. The store asks for the user's word first
 * for some of them and names `cortex-propose`, so that tool has to be callable
 * next to them.
 */
const FILE_CHANGE_TOOL_IDS: readonly string[] = [
  CORTEX_WRITE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_DELETE_ALIAS,
];

/**
 * Whoever may change files can also take it back. The instructions for files
 * name these tools, whatever the list of a skill says.
 */
const FILE_UNDO_TOOL_IDS: readonly string[] = [
  CORTEX_CHANGES_ALIAS,
  CORTEX_UNDO_ALIAS,
  CORTEX_TRASH_ALIAS,
  CORTEX_RESTORE_ALIAS,
];

/**
 * What a non-empty tool list can call on top of its own entries. The run and
 * the tool editor both ask here, so the editor's count is the run's count.
 */
export function platformTools(params: {
  /** Present names of the listed tools. */
  listed: ReadonlySet<string>;
  /** False for a list a run brings itself: no confirmation UI behind it. */
  withConfirmed: boolean;
  /** Present name of a tool alias. */
  nameOf: (alias: string) => string;
}): ToolConfigItem[] {
  const { listed, withConfirmed, nameOf } = params;
  const lookup = MEDIA_MODEL_LOOKUP_TRIGGER_TOOL_IDS.some((id) =>
    listed.has(nameOf(id)),
  );
  const changesFiles = FILE_CHANGE_TOOL_IDS.some((id) =>
    listed.has(nameOf(id)),
  );
  return [
    ...HOUSEKEEPING_TOOL_IDS.map((id) => ({ id, requiresConfirmation: false })),
    ...(lookup ? [{ id: MODEL_LIST_ALIAS, requiresConfirmation: false }] : []),
    // Its own definition asks for the confirmation.
    ...(changesFiles
      ? [
          { id: CORTEX_PROPOSE_ALIAS, requiresConfirmation: true },
          ...FILE_UNDO_TOOL_IDS.map((id) => ({
            id,
            requiresConfirmation: false,
          })),
        ]
      : []),
    ...(withConfirmed
      ? CONFIRMED_EVERYWHERE_TOOL_IDS.map((id) => ({
          id,
          requiresConfirmation: true,
        }))
      : []),
  ]
    .map(({ id, requiresConfirmation }) => ({
      toolId: nameOf(id),
      requiresConfirmation,
    }))
    .filter(({ toolId }) => !listed.has(toolId));
}
