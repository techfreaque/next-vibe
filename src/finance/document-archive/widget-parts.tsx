"use client";

import { Button } from "next-vibe/ui/components/button";
import { P } from "next-vibe/ui/components/typography";
import {
  downloadBinaryFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

export function ArchiveBackButton(): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const navigation = useWidgetNavigation();
  return navigation.canGoBack ? (
    <Button type="button" variant="ghost" onClick={() => navigation.pop()}>
      {t("actions.back")}
    </Button>
  ) : null;
}

export function ArchiveDownload({
  filename,
  contents,
  mimeType,
}: {
  filename: string;
  contents: string;
  mimeType: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return supportsTextFileDownload ? (
    <Button
      type="button"
      onClick={() => {
        const decoded = atob(contents);
        const bytes = Uint8Array.from(decoded, (value) => value.charCodeAt(0));
        downloadBinaryFile(filename, bytes, mimeType);
      }}
    >
      {t("actions.download")}
    </Button>
  ) : (
    <P>{t("actions.browserFiles")}</P>
  );
}
