"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DREAM_LOG, FROM_OTHERS } from "../dream/paths";
import { scopedTranslation } from "../i18n";
import { templateFileName } from "../seeds/templates";
import { useFileOpener } from "./file-opener";
import { isOwnCortexPath, readableName } from "./roots";
import { useCortexViewerOrigin } from "./use-viewer-origin";
import { cortexViewerHref } from "./viewer-link";

const LOG_FILE = new RegExp(
  `^${DREAM_LOG}/(\\d{4}-\\d{2}-\\d{2})(-week)?\\.md$`,
);

/**
 * "/documents/moving-plan.md" as a person says it: "Moving plan". Our own
 * files have a name in the viewer's language.
 */
export function readableFileName(
  path: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (path === FROM_OTHERS) {
    return t("dream.others.title");
  }
  const template = templateFileName(path, locale);
  if (template) {
    return template;
  }
  const [, day, week] = LOG_FILE.exec(path) ?? [];
  if (day) {
    const date = new Intl.DateTimeFormat(stableIntlLocale(locale), {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(day));
    return t(week ? "dream.names.week" : "dream.names.night", { date });
  }
  const file = path.split("/").findLast(Boolean) ?? path;
  if (isOwnCortexPath(path) && /\.(?!md$)[a-z0-9]{1,8}$/i.test(file)) {
    // An uploaded file is known by the name it came with.
    return file;
  }
  return readableName(
    file
      .replace(/\.md$/, "")
      // Chats and made media carry their id behind the name.
      .replace(/-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, ""),
  );
}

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
