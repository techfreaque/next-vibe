"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Span } from "next-vibe/ui/components/span";
import {
  Textarea,
  type TextareaRefObject,
} from "next-vibe/ui/components/textarea";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import {
  type JSX,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useWidgetLogger } from "../../_shared/use-widget-context";

const subscribeNever = (): (() => void) => () => undefined;

/** Text box with a send button; `onSend` resolves to an error text or null. */
export function ConversationComposer({
  placeholder,
  sendLabel,
  hint,
  onSend,
  beforeActions,
  extra,
  sendDisabled = false,
  maxLength,
  shortMessageError,
  validate,
  focusOnOpen = false,
  draftKey,
}: {
  placeholder: string;
  sendLabel: string;
  hint?: string;
  onSend: (body: string) => Promise<string | null>;
  beforeActions?: ReactNode;
  extra?: ReactNode;
  sendDisabled?: boolean;
  maxLength: number;
  shortMessageError?: string;
  validate?: () => boolean;
  focusOnOpen?: boolean;
  /** Stable record and actor key for restoring unsent text in this tab. */
  draftKey?: string;
}): JSX.Element {
  const logger = useWidgetLogger();
  const errorId = useId();
  const input = useRef<TextareaRefObject>(null);
  const [editedBody, setEditedBody] = useState<string>();
  const restoredBody = useSyncExternalStore(
    subscribeNever,
    () => (draftKey ? getSessionItem(draftKey, logger) : null),
    () => null,
  );
  const body = editedBody ?? restoredBody ?? "";
  const draftText = useRef("");
  const storeDraft = (value: string): void => {
    draftText.current = value;
    setEditedBody(value);
    if (draftKey) {
      if (value) {
        setSessionItem(draftKey, value, logger);
      } else {
        removeSessionItem(draftKey, logger);
      }
    }
  };
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (focusOnOpen) {
      input.current?.focus();
    }
  }, [focusOnOpen]);
  const trimmed = body.trim();
  const send = (): void => {
    if (sending || sendDisabled) {
      return;
    }
    const draft = input.current?.value ?? body;
    const message = draft.trim();
    if (message.length < 2) {
      setError(shortMessageError ?? null);
      return;
    }
    setError(null);
    if (validate && !validate()) {
      return;
    }
    storeDraft(draft);
    setSending(true);
    void onSend(message)
      .then((failure) => {
        if (failure) {
          setError(failure);
          return failure;
        }
        if (draftText.current === draft) {
          storeDraft("");
        }
        return null;
      })
      .finally(() => setSending(false));
  };
  return (
    <Div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      <Textarea
        ref={input}
        value={body}
        onChangeText={(text) => {
          storeDraft(text);
          setError(null);
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={maxLength}
        rows={4}
        className="min-h-24 resize-y border-0 bg-transparent p-1 shadow-none focus-visible:ring-0"
      />
      {error && (
        <Span id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </Span>
      )}
      {beforeActions}
      <Div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
          {extra}
          {hint && (
            <Span className="text-xs text-muted-foreground">{hint}</Span>
          )}
        </Div>
        <Button
          type="button"
          size="sm"
          onClick={send}
          disabled={
            sendDisabled ||
            sending ||
            (!shortMessageError && trimmed.length < 2)
          }
          className="h-auto min-h-9 min-w-0 max-w-full gap-1.5 whitespace-normal text-start"
        >
          {sending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-3.5" aria-hidden="true" />
          )}
          {sendLabel}
        </Button>
      </Div>
    </Div>
  );
}
