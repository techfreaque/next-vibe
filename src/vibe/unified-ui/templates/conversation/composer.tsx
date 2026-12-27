"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { type JSX, type ReactNode, useState } from "react";

/** Text box with a send button; `onSend` resolves to an error text or null. */
export function ConversationComposer({
  placeholder,
  sendLabel,
  hint,
  onSend,
  extra,
  maxLength,
}: {
  placeholder: string;
  sendLabel: string;
  hint?: string;
  onSend: (body: string) => Promise<string | null>;
  extra?: ReactNode;
  maxLength: number;
}): JSX.Element {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = body.trim();
  const send = (): void => {
    if (trimmed.length < 2 || sending) {
      return;
    }
    setSending(true);
    setError(null);
    void onSend(trimmed)
      .then((failure) => {
        if (failure) {
          setError(failure);
          return failure;
        }
        setBody((current) => (current === body ? "" : current));
        return null;
      })
      .finally(() => setSending(false));
  };
  return (
    <Div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      <Textarea
        value={body}
        onChangeText={setBody}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={maxLength}
        rows={4}
        className="min-h-24 resize-y border-0 bg-transparent p-1 shadow-none focus-visible:ring-0"
      />
      {error && (
        <Span role="alert" className="text-sm text-destructive">
          {error}
        </Span>
      )}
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
          disabled={trimmed.length < 2 || sending}
          className="gap-1.5"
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
