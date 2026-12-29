"use client";

import readDefinitions from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import {
  Textarea,
  type TextareaRefObject,
} from "next-vibe/ui/components/textarea";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  type JSX,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
} from "react";

import { splitHeader } from "../file/file-content";
import type { OpenFile, SaveState } from "../workspace-types";

/** The one note that is corrected where it stands. */
export interface Correction {
  file: OpenFile;
  save: SaveState;
  onDraft: (path: string, draft: string | undefined, base?: string) => void;
  onSave: () => void;
  /** Ends it. Nothing is kept. */
  onCancel: () => void;
  /** Goes on in the full editor, with what was typed. */
  onFull: () => void;
}

/** What stays as it is, the text to correct, and the end of the file. */
function splitText(
  content: string,
): [before: string, text: string, end: string] {
  const [header, body] = splitHeader(content);
  // The name of the note stands above already.
  const [heading = ""] = /^\s*# .*\n+(?=\S)/.exec(body) ?? [];
  const text = body.slice(heading.length);
  const [end = ""] = /\n*$/.exec(text) ?? [];
  return [`${header}${heading}`, text.slice(0, text.length - end.length), end];
}

/** The text of a note as a field that grows with it, and Save right below. */
export function CorrectInPlace({
  correction: { file, save, onDraft, onSave, onCancel, onFull },
  name,
  locale,
  user,
  logger,
}: {
  correction: Correction;
  name: string;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { path, draft, base } = file;
  const { data, response } =
    useEndpoint(
      readDefinitions,
      useMemo(
        () => ({
          read: {
            initialState: { path },
            queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
          },
        }),
        [path],
      ),
      logger,
      user,
    ).read ?? {};
  const field = useRef<TextareaRefObject | null>(null);
  const ready = data !== undefined;
  // Read only, or too long to be loaded at once: the full view says so.
  const elsewhere = data && (data.readonly || data.truncated);
  useEffect(() => {
    if (elsewhere) {
      onFull();
    } else if (ready) {
      field.current?.focus();
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once, when the text is there
  }, [ready]);

  if (!data) {
    return (
      <Div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
        {response?.success === false ? (
          <>
            {response.message}
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              {t("dialogs.cancel")}
            </Button>
          </>
        ) : (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
      </Div>
    );
  }

  const stored = data.content ?? "";
  const [before, text, end] = splitText(draft ?? stored);
  const saving = save.status === "saving";
  const isUnsaved = draft !== undefined;
  const conflict = isUnsaved && base !== undefined && base !== stored;
  return (
    <NoteField
      fieldRef={field}
      label={`${t("file.text")}: ${name}`}
      text={text}
      onText={(next) => {
        const content = `${before}${next}${end}`;
        onDraft(path, content === stored ? undefined : content, base ?? stored);
      }}
      isWritten={isUnsaved}
      saving={saving}
      canSave={!conflict}
      problem={
        conflict
          ? t("file.conflict")
          : save.status === "error"
            ? t("file.saveFailed", { message: save.message })
            : null
      }
      onSave={onSave}
      onCancel={onCancel}
      locale={locale}
    >
      <Button
        type="button"
        variant="link"
        size="unset"
        disabled={saving}
        onClick={onFull}
        className="ml-auto min-h-9 text-xs [@media(hover:none)]:min-h-11"
      >
        {t("start.fullEditor")}
      </Button>
    </NoteField>
  );
}

/** A note written where it stands: a field that grows, Save right below. */
export function NoteField({
  fieldRef,
  label,
  text,
  onText,
  isWritten,
  saving,
  canSave = true,
  problem,
  onSave,
  onCancel,
  locale,
  children,
}: {
  fieldRef: RefObject<TextareaRefObject | null>;
  label: string;
  text: string;
  onText: (text: string) => void;
  /** There is something to save, and to lose. */
  isWritten: boolean;
  saving: boolean;
  canSave?: boolean;
  problem: string | null;
  onSave: () => void;
  onCancel: () => void;
  locale: CountryLanguage;
  /** At the end of the line of buttons. */
  children?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  return (
    <Div className="flex flex-col gap-2 pb-2">
      <Textarea
        ref={fieldRef}
        value={text}
        minRows={1}
        maxRows={16}
        readOnly={saving}
        aria-label={label}
        onChangeText={onText}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            onSave();
          } else if (event.key === "Escape") {
            // Never closes the dialog around it, and never drops what was typed.
            event.preventDefault();
            event.stopPropagation();
            if (!isWritten) {
              onCancel();
            }
          }
        }}
        className="overflow-y-auto text-base leading-6 sm:text-sm"
      />
      {problem ? (
        <Span className="text-sm text-destructive">{problem}</Span>
      ) : connected ? null : (
        <Span className="text-sm text-muted-foreground">
          {t("needsConnection")}
        </Span>
      )}
      <Div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={!isWritten || saving || !canSave || !connected}
          onClick={onSave}
          className="[@media(hover:none)]:h-11 [@media(hover:none)]:px-5"
          title={t("done.saveKeys")}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {t("file.save")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={saving}
          onClick={onCancel}
          className="[@media(hover:none)]:h-11"
        >
          {t("dialogs.cancel")}
        </Button>
        {children}
      </Div>
    </Div>
  );
}
