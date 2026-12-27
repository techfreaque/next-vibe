"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Iframe } from "next-vibe/ui/components/iframe";
import { Image } from "next-vibe/ui/components/image";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import {
  downloadBinaryFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useEffect, useRef, useState } from "react";

import { scopedTranslation } from "./i18n";
import archiveOriginal from "./original/definition";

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

export function BillOriginalPreview({
  companyId,
  billId,
  original,
}: {
  companyId: string;
  billId: string;
  original: { id: string; filename: string; mimeType: string };
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const load = useApiMutation(archiveOriginal.POST, logger, user);
  const objectUrl = useRef<string | undefined>(undefined);
  const active = useRef(false);
  const [preview, setPreview] = useState<{
    url: string;
    mimeType: string;
    contents: string;
  }>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    active.current = true;
    return (): void => {
      active.current = false;
      if (objectUrl.current) {
        URL.revokeObjectURL(objectUrl.current);
      }
    };
  }, []);
  const open = async (): Promise<void> => {
    setError(undefined);
    const result = await load.mutateAsync({
      requestData: { companyId, billId, id: original.id },
    });
    if (!active.current) {
      return;
    }
    if (!result.success) {
      setError(result.message);
      return;
    }
    const { original: verified, contents } = result.data;
    const bytes = Uint8Array.from(atob(contents), (char) => char.charCodeAt(0));
    const url = URL.createObjectURL(
      new Blob([bytes], { type: verified.mimeType }),
    );
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
    }
    objectUrl.current = url;
    setPreview({ url, mimeType: verified.mimeType, contents });
  };
  return (
    <SectionGroup title={original.filename}>
      {!supportsTextFileDownload ? (
        <P>{t("actions.browserFiles")}</P>
      ) : preview ? (
        <Div className="flex flex-col items-start gap-3">
          {preview.mimeType === "application/pdf" && (
            <Iframe
              width="100%"
              height="560"
              title={original.filename}
              src={preview.url}
              sandbox={null}
              className="rounded border"
            />
          )}
          {(preview.mimeType === "image/png" ||
            preview.mimeType === "image/jpeg") && (
            <Div className="relative min-h-80 w-full">
              <Image
                alt={original.filename}
                src={preview.url}
                fill
                unoptimized
                className="object-contain"
              />
            </Div>
          )}
          <ArchiveDownload
            filename={original.filename}
            contents={preview.contents}
            mimeType={preview.mimeType}
          />
        </Div>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={load.isPending}
          onClick={() => void open()}
        >
          {t("original.title")}
        </Button>
      )}
      {error && (
        <P role="alert" className="text-sm text-destructive">
          {error}
        </P>
      )}
    </SectionGroup>
  );
}
