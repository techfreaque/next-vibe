/**
 * Custom hook for message editor logic
 * Handles content state, loading state, and action handlers
 * Includes autosave functionality to persist drafts across page refreshes
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { DivRefObject } from "next-vibe/ui/components/div";
import type {
  TextareaKeyboardEvent,
  TextareaRefObject,
} from "next-vibe/ui/components/textarea";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { useTouchDevice } from "next-vibe/ui/hooks/use-touch-device";
import { useWidgetUser } from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { withdrawTurn } from "../../../../../ai-stream/stream/hooks/given-back";
import {
  clearDraft,
  loadDraft,
  saveDraft,
} from "../../../../../ai-stream/stream/hooks/use-input-autosave";
import type { ChatMessage } from "../../../../db";
import { scopedTranslation } from "../i18n";
import { EditorFiles, expectedFiles } from "./editor-files";
import { loadMessageAttachments } from "./load-message-attachments";

export type EditorActionType = "branch" | null;

export interface UseMessageEditorOptions {
  message: ChatMessage;
  onBranch: (
    messageId: string,
    content: string,
    audioInput: { file: File } | undefined,
    attachments: File[] | undefined,
  ) => Promise<boolean>;
  onCancel: () => void;
  logger: EndpointLogger;
  locale: CountryLanguage;
}

export interface UseMessageEditorReturn {
  // State
  content: string;
  attachments: File[];
  isLoading: boolean;
  actionType: EditorActionType;

  // Refs
  editorRef: React.RefObject<DivRefObject | null>;
  textareaRef: React.RefObject<TextareaRefObject | null>;

  // Handlers
  setContent: (content: string) => void;
  setAttachments: (attachments: File[] | ((prev: File[]) => File[])) => void;
  handleBranch: () => Promise<void>;
  handleBranchAudio: (file: File) => Promise<void>;
  handleKeyDown: (e: TextareaKeyboardEvent) => void;
  handleCancel: () => void;
}

/** Delay for message editor focus (ms) */
const MESSAGE_EDITOR_FOCUS_DELAY = 100;

/**
 * Hook for managing message editor state and actions
 */
export function useMessageEditor({
  message,
  onBranch,
  onCancel,
  logger,
  locale,
}: UseMessageEditorOptions): UseMessageEditorReturn {
  const user = useWidgetUser();
  const [content, setContent] = useState(message.content ?? "");
  const [attachments, setShownAttachments] = useState<File[]>([]);
  const [files] = useState(() => new EditorFiles(setShownAttachments));
  const [isLoading, setIsLoading] = useState(false);
  const [actionType, setActionType] = useState<EditorActionType>(null);
  const editorRef = useRef<DivRefObject>(null);
  const textareaRef = useRef<TextareaRefObject>(null);

  const draftKey = `message-editor-draft:${message.id}`;

  const messageContent = message.content ?? "";
  const messageContentRef = useRef(messageContent);
  useLayoutEffect(() => {
    messageContentRef.current = messageContent;
  });

  // Load draft on mount or when message ID changes
  // Don't re-run when message.content changes to avoid overriding user input
  useEffect(() => {
    const loadDraftForMessage = async (): Promise<void> => {
      const draft = await loadDraft(draftKey, logger);
      // Prioritize draft over original content - if user typed something, keep it
      if (draft) {
        setContent(draft);
      } else {
        setContent(messageContentRef.current);
      }
    };
    void loadDraftForMessage();
  }, [draftKey, logger]);

  useEffect(() => {
    files.load(expectedFiles(message), () =>
      loadMessageAttachments(message, logger),
    );
  }, [files, message, logger]);

  const setAttachments = useCallback(
    (next: File[] | ((prev: File[]) => File[])): void => files.update(next),
    [files],
  );

  /** The files to send, or null when one is missing and the person must know. */
  const filesToSend = useCallback(async (): Promise<{
    files: File[] | undefined;
  } | null> => {
    const ready = await files.ready();
    if (ready.missing > 0) {
      toast({
        description: scopedTranslation
          .scopedT(locale)
          .t("widget.messageEditor.filesMissing"),
        variant: "destructive",
      });
      return null;
    }
    return { files: ready.files.length > 0 ? ready.files : undefined };
  }, [files, locale]);

  // Wrapper function to save content and draft together
  const setContentAndSaveDraft = useCallback(
    (newContent: string) => {
      setContent(newContent);
      void saveDraft(draftKey, newContent, logger);
    },
    [draftKey, logger],
  );

  // Scroll into view and focus when editor mounts
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    // Focus textarea after a short delay to ensure it's rendered
    const timeoutId = setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Select all text for easy editing
        textareaRef.current.select();
      }
    }, MESSAGE_EDITOR_FOCUS_DELAY);

    return (): void => clearTimeout(timeoutId);
  }, []);

  const handleBranch = useCallback(async (): Promise<void> => {
    const trimmedContent = content.trim();
    if (!trimmedContent || isLoading) {
      return;
    }

    setActionType("branch");
    setIsLoading(true);
    try {
      const sent = await filesToSend();
      if (!sent) {
        return;
      }
      if (
        !(await onBranch(message.id, trimmedContent, undefined, sent.files))
      ) {
        // Not sent: the text and files stay in the editor and its draft.
        return;
      }
      // Clear draft after successful branch
      await clearDraft(draftKey, logger);
      setAttachments([]);
      // Close the editor after successful branch
      onCancel();
    } catch (error) {
      logger.error("Failed to branch message", parseError(error));
      // Error is logged, no need to throw
    } finally {
      setIsLoading(false);
      setActionType(null);
    }
  }, [
    content,
    filesToSend,
    setAttachments,
    isLoading,
    message.id,
    onBranch,
    logger,
    draftKey,
    onCancel,
  ]);

  const handleBranchAudio = useCallback(
    async (file: File): Promise<void> => {
      const sent = await filesToSend();
      if (sent) {
        await onBranch(message.id, "", { file }, sent.files);
      }
    },
    [filesToSend, message.id, onBranch],
  );

  const isTouch = useTouchDevice();
  /** Closed without sending: a copy that was lost before is not wanted. */
  const closeEditor = useCallback(() => {
    withdrawTurn(message.threadId, message.parentId, { user, locale, logger });
    onCancel();
  }, [message.threadId, message.parentId, user, locale, logger, onCancel]);

  const handleKeyDown = useCallback(
    (e: TextareaKeyboardEvent): void => {
      // Enter without Shift = submit (branch). On touch there is no Shift key,
      // so Enter must insert a newline instead (the send button submits).
      if (e.key === "Enter" && !e.shiftKey && !isTouch) {
        e.preventDefault();
        void handleBranch();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeEditor();
      }
      // Shift+Enter (or Enter on touch) = new line (default textarea behavior)
    },
    [handleBranch, isTouch, closeEditor],
  );

  const handleCancel = useCallback(() => {
    if (!isLoading) {
      // Don't clear draft - keep it for next time editor opens
      closeEditor();
    }
  }, [isLoading, closeEditor]);

  return {
    content,
    attachments,
    isLoading,
    actionType,
    editorRef,
    textareaRef,
    setContent: setContentAndSaveDraft,
    setAttachments,
    handleBranch,
    handleBranchAudio,
    handleKeyDown,
    handleCancel,
  };
}
