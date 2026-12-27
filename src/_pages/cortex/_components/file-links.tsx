import type readDefinitions from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { CortexRevisionOperation } from "next-vibe/agent/cortex/revisions/enum";
import { scopedTranslation as revisionsTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

import { baseName } from "./workspace-types";

interface FileLinksProps {
  locale: CountryLanguage;
  links: (typeof readDefinitions.GET.types.ResponseOutput)["links"];
  usedIn: (typeof readDefinitions.GET.types.ResponseOutput)["usedIn"];
  onOpenFile: (path: string) => void;
}

/** What a file points at and what points at it, each one click away. */
export function FileLinks({
  locale,
  links = [],
  usedIn = [],
  onOpenFile,
}: FileLinksProps): JSX.Element | null {
  const { t } = readTranslation.scopedT(locale);
  const { t: tr } = revisionsTranslation.scopedT(locale);
  if (links.length === 0 && usedIn.length === 0) {
    return null;
  }
  return (
    <Div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-muted/30 px-3 py-1 text-xs">
      {links.length > 0 ? (
        <Div className="flex flex-wrap items-center gap-1">
          <Span className="text-muted-foreground">
            {t("get.response.links.content")}
          </Span>
          {links.map((link) =>
            link.deletedRevisionId ? (
              <Span
                key={link.link}
                title={link.path}
                className="flex items-center gap-1 px-2 text-muted-foreground"
              >
                {link.title}
                <StatusPill
                  status={CortexRevisionOperation.DELETE}
                  label={tr(CortexRevisionOperation.DELETE)}
                  variant="muted"
                />
              </Span>
            ) : (
              <Button
                key={link.link}
                type="button"
                variant="link"
                size="xs"
                title={link.path}
                onClick={() => onOpenFile(link.path)}
              >
                {link.title}
              </Button>
            ),
          )}
        </Div>
      ) : null}
      {usedIn.length > 0 ? (
        <Div className="flex flex-wrap items-center gap-1">
          <Span className="text-muted-foreground">
            {t("get.response.usedIn.content")}
          </Span>
          {usedIn.map((path) => (
            <Button
              key={path}
              type="button"
              variant="link"
              size="xs"
              title={path}
              onClick={() => onOpenFile(path)}
            >
              {baseName(path)}
            </Button>
          ))}
        </Div>
      ) : null}
    </Div>
  );
}
