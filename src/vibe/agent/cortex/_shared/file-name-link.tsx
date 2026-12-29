"use client";

import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { useFileOpener } from "./file-opener";
import { readableFileName } from "./readable-file-name";
import { useCortexViewerOrigin } from "./use-viewer-origin";
import { cortexViewerHref } from "./viewer-link";

/** A file by its name. The path shows on hover. */
export function FileNameLink({
  path,
  className = "",
}: {
  path: string;
  className?: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const opener = useFileOpener();
  return (
    <Link
      href={cortexViewerHref(locale, path, useCortexViewerOrigin())}
      onNavigate={opener ? () => opener.open(path) : undefined}
      title={path}
      className={`underline underline-offset-2 [overflow-wrap:anywhere] ${className}`}
    >
      {opener?.nameOf(path) ?? readableFileName(path, locale)}
    </Link>
  );
}

/** A sentence that names a file, with the name as a link. */
export function TextWithFile({
  text,
  path,
}: {
  text: string;
  path: string | null | undefined;
}): JSX.Element {
  const at = path ? text.indexOf(path) : -1;
  return path && at !== -1 ? (
    <Span>
      {text.slice(0, at)}
      <FileNameLink path={path} />
      {text.slice(at + path.length)}
    </Span>
  ) : (
    <Span>{text}</Span>
  );
}
