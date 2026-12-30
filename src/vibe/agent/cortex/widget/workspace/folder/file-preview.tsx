"use client";

import { CortexMediaPreview } from "next-vibe/agent/cortex/_shared/media-preview";
import { besideMedia } from "next-vibe/agent/cortex/_shared/text-utils";
import readDefinitions from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation as readTranslation } from "next-vibe/agent/cortex/read/i18n";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo } from "react";

import { FileText } from "../file/file-content";

/** What a file of the list says, beside the list. */
export function FilePreview({
  path,
  name,
  short,
  locale,
  user,
  logger,
  onOpen,
}: {
  path: string;
  name: string;
  /** Others stand below: only how it begins. */
  short: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onOpen: () => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: readT } = readTranslation.scopedT(locale);
  const read = useEndpoint(
    readDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { path },
          queryOptions: { refetchOnWindowFocus: false },
        },
      }),
      [path],
    ),
    logger,
    user,
  ).read;
  const data = read?.data;
  // The one before stays until this one is here.
  if (!data) {
    return null;
  }
  const media = data.mediaPreview;
  const text = media ? besideMedia(data.content) : data.content;
  return (
    <Div className="flex flex-col gap-4">
      <Div className="flex items-start justify-between gap-3 border-b pb-3">
        <P className="m-0 min-w-0 pt-1 text-base font-semibold [overflow-wrap:anywhere]">
          {name}
        </P>
        <Button type="button" variant="outline" size="sm" onClick={onOpen}>
          {t("folder.open")}
        </Button>
      </Div>
      <Div
        className={cn(
          "flex flex-col gap-4",
          short && "max-h-80 overflow-hidden",
        )}
      >
        {media ? (
          <CortexMediaPreview
            key={media.url}
            media={media}
            name={name}
            path={path}
          />
        ) : null}
        {text.trim() !== "" ? (
          <FileText path={path} title={name} content={text} locale={locale} />
        ) : media ? null : (
          <P className="m-0 text-sm text-muted-foreground">
            {readT("get.emptyFile")}
          </P>
        )}
      </Div>
    </Div>
  );
}
