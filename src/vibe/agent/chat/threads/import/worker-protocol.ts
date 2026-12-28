import type { ImportTextResult } from "./archive";
import type {
  ChatImportSourceValue,
  ParsedChatMessage,
  ParsedConversation,
  ParseExportResult,
} from "./parser";

export type ImportWorkerInput = ({ bytes: Uint8Array } | { text: string }) & {
  labels: {
    image: string;
    attachmentTemplate: string;
    attachmentUnnamed: string;
    truncated: string;
  };
};

export const ATTACHMENT_NAME_PLACEHOLDER = "\ufdd0";

export type ImportWorkerEvent =
  | {
      type: "ready";
      source: ChatImportSourceValue;
      conversationCount: number;
      skipped: Array<{ title: string; position: number }>;
    }
  | { type: "conversation"; details: Omit<ParsedConversation, "messages"> }
  | { type: "messages"; messages: ParsedChatMessage[] }
  | { type: "conversation-end" }
  | { type: "done" }
  | {
      type: "invalid-file";
      failure: Exclude<ImportTextResult | ParseExportResult, { ok: true }>;
    }
  | { type: "worker-failed" };
