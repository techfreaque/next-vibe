"use client";

import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { useCortexViewerOrigin } from "./use-viewer-origin";
import { cortexViewerHref } from "./viewer-link";

/** "/documents/moving-plan.md" as a person says it: "Moving plan". */
export function readableFileName(path: string): string {
  const name = (path.split("/").findLast((part) => part !== "") ?? path)
    .replace(/\.md$/, "")
    // The hyphens of a date stay.
    .replaceAll(/(?<!\d)[-_]+|[-_]+(?!\d)/g, " ")
    .trim();
  return name === "" ? path : name.charAt(0).toUpperCase() + name.slice(1);
}

/** A file by its name. The path shows on hover. */
export function FileNameLink({
  path,
  className = "",
}: {
  path: string;
  className?: string;
}): JSX.Element {
  return (
    <Link
      href={cortexViewerHref(useWidgetLocale(), path, useCortexViewerOrigin())}
      title={path}
      className={`underline underline-offset-2 [overflow-wrap:anywhere] ${className}`}
    >
      {readableFileName(path)}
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
