/** Messages of a thread: one file per operation in repository/. */

import "server-only";

import { createErrorMessage } from "./repository/create-error-message";
import {
  createTextMessage,
  updateMessageContent,
} from "./repository/create-text-message";
import { createToolMessage } from "./repository/create-tool-message";
import {
  createUserMessage,
  reparentUserMessage,
} from "./repository/create-user-message";
import { createGeneratedMediaMessage } from "./repository/generated-media";
import { fetchMessageHistory } from "./repository/history";
import { listMessages } from "./repository/list-messages";
import {
  applyRemoteError,
  applyRemoteMessageCreated,
} from "./repository/mirror/message";
import {
  applyRemoteStreamFinished,
  applyRemoteStreamingStateChanged,
  applyRemoteTokensUpdated,
} from "./repository/mirror/run-state";
import {
  applyRemoteContentDelta,
  applyRemoteContentDone,
  applyRemoteReasoningDelta,
  applyRemoteReasoningDone,
} from "./repository/mirror/text";
import {
  applyRemoteToolResult,
  applyRemoteToolResultUpdated,
} from "./repository/mirror/tool-result";
import { createMessage } from "./repository/post-message";
import { resolveSubscriptionChannel } from "./repository/subscription-channel";

export class MessagesRepository {
  static readonly resolveSubscriptionChannel = resolveSubscriptionChannel;
  static readonly fetchMessageHistory = fetchMessageHistory;
  static readonly createUserMessage = createUserMessage;
  static readonly reparentUserMessage = reparentUserMessage;
  static readonly createErrorMessage = createErrorMessage;
  static readonly createTextMessage = createTextMessage;
  static readonly updateMessageContent = updateMessageContent;
  static readonly createToolMessage = createToolMessage;
  static readonly listMessages = listMessages;
  static readonly createMessage = createMessage;
  static readonly createGeneratedMediaMessage = createGeneratedMediaMessage;
}

/** Events of threads that run on another instance. */
export class MessagesRemoteRepository {
  static readonly applyRemoteMessageCreated = applyRemoteMessageCreated;
  static readonly applyRemoteError = applyRemoteError;
  static readonly applyRemoteContentDone = applyRemoteContentDone;
  static readonly applyRemoteContentDelta = applyRemoteContentDelta;
  static readonly applyRemoteReasoningDelta = applyRemoteReasoningDelta;
  static readonly applyRemoteReasoningDone = applyRemoteReasoningDone;
  static readonly applyRemoteToolResult = applyRemoteToolResult;
  static readonly applyRemoteToolResultUpdated = applyRemoteToolResultUpdated;
  static readonly applyRemoteTokensUpdated = applyRemoteTokensUpdated;
  static readonly applyRemoteStreamFinished = applyRemoteStreamFinished;
  static readonly applyRemoteStreamingStateChanged =
    applyRemoteStreamingStateChanged;
}
