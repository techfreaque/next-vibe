"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Image } from "next-vibe/ui/components/image";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  downloadBinaryFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import { openInNewTab } from "next-vibe/ui/lib/location";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { PREVIEWABLE_IMAGE_TYPES, PREVIEWABLE_PDF_TYPE } from "../../limits";
import { formatFileSize } from "../../list/widget";
import type definition from "./definition";

function decode(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function openPdf(base64: string, logger: EndpointLogger): void {
  const url = URL.createObjectURL(
    new Blob([decode(base64)], { type: PREVIEWABLE_PDF_TYPE }),
  );
  openInNewTab(url, logger);
  // The new tab keeps its own reference; release ours after it loaded.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function AttachmentDownloadWidget(): JSX.Element {
  const file = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  if (!file) {
    return (
      <WidgetShell layout="compact">
        <FormAlertWidget field={{}} />
      </WidgetShell>
    );
  }

  const size = formatFileSize(file.length, locale);
  if (responseOnly || !interactive) {
    return (
      <WidgetShell layout="compact">
        <Span>
          {`${file.filename} | ${file.mimeType} | ${size} | ${t(file.recordType)} ${file.recordLabel} | ${formatDocDate(file.createdAt, locale)}`}
        </Span>
        {file.note ? <Span>{file.note}</Span> : null}
        {file.bytesNote ? <Span>{file.bytesNote}</Span> : null}
      </WidgetShell>
    );
  }

  const content = supportsTextFileDownload ? file.contentBase64 : null;
  const isImage = PREVIEWABLE_IMAGE_TYPES.includes(file.mimeType);
  const isPdf = file.mimeType === PREVIEWABLE_PDF_TYPE;

  return (
    <WidgetShell layout="compact">
      <WidgetHeader
        size="section"
        title={file.filename}
        subtitle={`${t(file.recordType)} ${file.recordLabel}`}
        backButton={
          navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="size-4" />
              {t("download.widget.back")}
            </Button>
          )
        }
        actions={
          content && (
            <Div className="flex flex-wrap gap-1">
              {isPdf && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openPdf(content, logger)}
                >
                  {t("download.widget.openPdf")}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  downloadBinaryFile(
                    file.filename,
                    decode(content),
                    file.mimeType,
                  )
                }
              >
                <Download className="size-4" />
                {t("download.widget.download")}
              </Button>
            </Div>
          )
        }
      />
      {(file.isEvidence || file.deletedAt || file.tags.length > 0) && (
        <Div className="flex flex-wrap gap-1">
          {file.isEvidence && (
            <Badge variant="secondary">{t("list.widget.evidence")}</Badge>
          )}
          {file.deletedAt && (
            <Badge variant="destructive">{t("list.widget.deleted")}</Badge>
          )}
          {file.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </Div>
      )}
      <DetailGrid>
        <DetailField label={t("response.mimeType")} value={file.mimeType} />
        <DetailField label={t("response.length")} value={size} />
        <DetailField
          label={t("response.createdAt")}
          value={formatDocDate(file.createdAt, locale)}
        />
        {file.note ? (
          <DetailField label={t("response.note")} value={file.note} />
        ) : null}
        <DetailField label={t("response.sha256")} value={file.sha256} />
      </DetailGrid>
      {content && isImage ? (
        <Div className="relative h-[min(60vh,32rem)] w-full overflow-hidden rounded-md border bg-muted">
          <Image
            src={`data:${file.mimeType};base64,${content}`}
            alt={t("download.widget.previewAlt", { filename: file.filename })}
            fill
            unoptimized
            className="object-contain"
          />
        </Div>
      ) : content && !isPdf ? (
        <P className="text-sm text-muted-foreground">
          {t("download.widget.noPreview")}
        </P>
      ) : null}
      {!content && (
        <P className="text-sm text-muted-foreground">
          {file.bytesNote ?? t("download.widget.webOnly")}
        </P>
      )}
    </WidgetShell>
  );
}
