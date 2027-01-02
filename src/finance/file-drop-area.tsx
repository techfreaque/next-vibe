"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useRef, useState } from "react";

/** The place to put a document: drop it, or press the button to choose it. */
export function FileDropArea({
  accept,
  compact = false,
  chooseLabel,
  replaceLabel,
  hint,
  fileName,
  error,
  disabled,
  onFile,
  onFiles,
}: {
  accept: string;
  compact?: boolean;
  chooseLabel: string;
  replaceLabel?: string;
  hint: string;
  fileName?: string;
  error?: string;
  disabled?: boolean;
  onFile?: (file: File | undefined) => void;
  /** For documents that come as several files: takes them all. */
  onFiles?: (files: File[]) => void;
}): JSX.Element {
  const input = useRef<InputRefObject>(null);
  const [over, setOver] = useState(false);
  const Icon = fileName ? FileText : Upload;
  const take = (files: FileList | null | undefined): void => {
    if (onFiles) {
      onFiles([...(files ?? [])]);
    } else {
      onFile?.(files?.[0]);
    }
  };
  return (
    <Div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 text-center transition-colors",
        compact
          ? "py-3 @md:flex-row @md:text-left"
          : fileName
            ? "py-5"
            : "py-10",
        over && "border-primary bg-primary/5",
        error && "border-destructive",
      )}
      onDragOver={(event) => {
        if (!disabled && event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (!disabled) {
          take(event.dataTransfer.files);
        }
      }}
    >
      <Icon
        className="size-6 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      {fileName && <P className="break-all text-sm font-medium">{fileName}</P>}
      <Button
        type="button"
        variant={fileName && !error ? "outline" : "default"}
        disabled={disabled}
        onClick={() => input.current?.click?.()}
      >
        {fileName ? (replaceLabel ?? chooseLabel) : chooseLabel}
      </Button>
      <Input
        ref={input}
        type="file"
        accept={accept}
        multiple={Boolean(onFiles)}
        aria-label={chooseLabel}
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          take(event.target.files);
          if (input.current) {
            input.current.value = "";
          }
        }}
      />
      {error ? (
        <P className="text-sm text-destructive">{error}</P>
      ) : (
        !fileName && (
          <P className="max-w-md text-xs text-muted-foreground">{hint}</P>
        )
      )}
    </Div>
  );
}
