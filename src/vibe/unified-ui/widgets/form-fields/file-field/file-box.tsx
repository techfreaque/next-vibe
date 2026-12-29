"use client";

import { Div } from "next-vibe/ui/components/div";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import {
  Input,
  type InputProps,
  type InputRefObject,
} from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { type ForwardedRef, type JSX, useState } from "react";

import { cn } from "../../../_shared/cn";
import { useWidgetLocale } from "../../../_shared/use-widget-context";
import { scopedTranslation } from "../../../hooks/i18n";

/**
 * A file input in the reader's language. The browser writes its own button in
 * its own language, so the real input lies invisible on top: click, drop and
 * keyboard stay.
 */
export function FileBox({
  className,
  empty,
  onFiles,
  ...input
}: Pick<
  InputProps<"file">,
  | "accept"
  | "aria-describedby"
  | "aria-invalid"
  | "aria-label"
  | "disabled"
  | "id"
  | "multiple"
  | "name"
  | "onBlur"
> & {
  className?: string;
  ref?: ForwardedRef<InputRefObject>;
  /** The form holds no file any more, whatever was chosen here before. */
  empty?: boolean;
  onFiles: (files: readonly File[]) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const [names, setNames] = useState<readonly string[]>([]);
  const chosen = empty ? [] : names;
  return (
    <Div
      className={cn(
        className,
        "relative flex h-10 min-w-0 items-center gap-2 rounded-md border bg-background px-3 text-sm shadow-xs focus-within:ring-2 focus-within:ring-ring",
        input.disabled && "opacity-50",
      )}
    >
      <Upload className="size-4 shrink-0 text-muted-foreground" />
      <Span
        className={cn(
          "block min-w-0 truncate",
          chosen.length === 0 && "text-muted-foreground",
        )}
      >
        {chosen.length > 0
          ? chosen.join(", ")
          : t("widgets.formFields.common.chooseFile")}
      </Span>
      <Input
        {...input}
        type="file"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          setNames(files.map(({ name }) => name));
          onFiles(files);
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
    </Div>
  );
}
