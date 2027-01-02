"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Image } from "next-vibe/ui/components/image";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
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
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import {
  formatFileSize,
  PREVIEWABLE_IMAGE_TYPES,
  PREVIEWABLE_PDF_TYPE,
} from "../../shared/limits";
import { AttachmentRecordLink } from "../../shared/record-link";
import { ShareAttachmentButton } from "../../shared/share-attachment";
import type definition from "./definition";

const TEXT_PREVIEW_BYTES = 48 * 1024;
const PREVIEWABLE_TEXT_TYPES = new Set([
  "text/plain",
  "text/csv",
  "application/csv",
  "application/xml",
  "text/xml",
]);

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
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  if (!file || response?.success === false) {
    return (
      <WidgetShell layout="compact">
        {response?.success === false ? (
          <FormAlertWidget field={{}} />
        ) : (
          <LoadingBlock message={t("list.widget.loading")} />
        )}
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
  const textPreview =
    content && PREVIEWABLE_TEXT_TYPES.has(file.mimeType)
      ? new TextDecoder().decode(
          decode(content.slice(0, (TEXT_PREVIEW_BYTES / 3) * 4)),
          {
            stream: file.length > TEXT_PREVIEW_BYTES,
          },
        )
      : null;

  return (
    <WidgetShell layout="compact">
      <WidgetHeader
        size="page"
        // The corner of a window holds its close button.
        className={navigation.current?.renderInModal ? "pe-8" : undefined}
        title={file.filename}
        subtitle={`${size} · ${formatDocDate(file.createdAt, locale)}`}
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
              <ShareAttachmentButton attachmentId={file.id} primary />
              {isPdf && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => openPdf(content, logger)}
                >
                  {t("download.widget.openPdf")}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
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
      {file.folder && (
        <Span className="text-sm text-muted-foreground wrap-anywhere">
          {t("filing.inFolder", { folder: file.folder })}
        </Span>
      )}
      {file.recordLabel && (
        <Div className="flex flex-wrap items-baseline gap-2 text-sm">
          <Span className="text-muted-foreground">{t(file.recordType)}</Span>
          <AttachmentRecordLink
            recordId={file.recordId}
            recordType={file.recordType}
            label={file.recordLabel}
          />
        </Div>
      )}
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
      ) : textPreview !== null ? (
        <Div className="flex min-w-0 flex-col gap-2">
          <P className="m-0 max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-md border p-4 font-mono text-sm [overflow-wrap:anywhere]">
            {textPreview}
          </P>
          {file.length > TEXT_PREVIEW_BYTES ? (
            <P className="text-sm text-muted-foreground">
              {t("download.widget.previewExcerpt")}
            </P>
          ) : null}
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
      {file.note ? <P className="wrap-anywhere">{file.note}</P> : null}
      <Details className="rounded-md border px-3 py-2">
        <Summary className="cursor-pointer text-sm font-medium">
          {t("download.widget.details")}
        </Summary>
        <Div className="flex flex-col gap-2 pt-2 [overflow-wrap:anywhere]">
          <DetailField
            label={t("filing.fileFormat")}
            value={file.filename.split(".").at(-1)?.toUpperCase()}
          />
          <Details>
            <Summary className="cursor-pointer text-sm text-muted-foreground">
              {t("filing.technicalDetails")}
            </Summary>
            <Div className="pt-2">
              <DetailGrid>
                <DetailField
                  label={t("filing.formatCode")}
                  value={file.mimeType}
                />
                <DetailField
                  label={t("filing.checkValue")}
                  value={file.sha256}
                />
              </DetailGrid>
            </Div>
          </Details>
        </Div>
      </Details>
    </WidgetShell>
  );
}
