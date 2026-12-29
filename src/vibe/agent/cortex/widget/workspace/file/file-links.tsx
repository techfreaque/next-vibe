import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import type { CortexReadResponseOutput } from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { CortexRevisionOperation } from "next-vibe/agent/cortex/revisions/enum";
import { scopedTranslation as revisionsTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";

/** Below the text: the files it links to, and the files that link here. */
export function FileLinks({
  file: { links = [], usedIn = [] },
  locale,
  onOpenFile,
}: {
  file: CortexReadResponseOutput;
  locale: CountryLanguage;
  onOpenFile: (path: string) => void;
}): JSX.Element | null {
  const { t } = readTranslation.scopedT(locale);
  const { t: tr } = revisionsTranslation.scopedT(locale);
  if (links.length === 0 && usedIn.length === 0) {
    return null;
  }
  /** Its heading, else its name as it reads everywhere else. */
  const nameOf = ({ title, path }: (typeof links)[number]): string =>
    path.endsWith(`/${title}`) ? readableFileName(path, locale) : title;
  return (
    <Div className="flex flex-wrap gap-x-12 gap-y-4 border-t pt-4">
      {links.length > 0 ? (
        <Group title={t("get.response.links.content")}>
          {links.map((link) =>
            link.deletedRevisionId ? (
              <Span key={link.link} className="text-sm text-muted-foreground">
                {`${nameOf(link)} (${tr(CortexRevisionOperation.DELETE)})`}
              </Span>
            ) : (
              <FileButton
                key={link.link}
                path={link.path}
                label={nameOf(link)}
                onOpen={onOpenFile}
              />
            ),
          )}
        </Group>
      ) : null}
      {usedIn.length > 0 ? (
        <Group title={t("get.response.usedIn.content")}>
          {usedIn.map((source) => (
            <FileButton
              key={source}
              path={source}
              label={readableFileName(source, locale)}
              onOpen={onOpenFile}
            />
          ))}
        </Group>
      ) : null}
    </Div>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      <Span className="text-xs font-medium text-muted-foreground">{title}</Span>
      {children}
    </Div>
  );
}

function FileButton({
  path,
  label,
  onOpen,
}: {
  path: string;
  label: string;
  onOpen: (path: string) => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="link"
      size="unset"
      onClick={() => onOpen(path)}
      className="self-start whitespace-normal text-left font-normal [overflow-wrap:anywhere]"
    >
      {label}
    </Button>
  );
}
