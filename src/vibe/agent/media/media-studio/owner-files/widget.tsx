"use client";

/**
 * Admin: a user's or guest's generated files as metadata, and a 7-day link to
 * one of them on request. No preview and no prompt on any surface: support
 * hands files over, it does not look at them.
 */

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Link as LinkIcon } from "next-vibe/ui/components/icons/Link";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import type { MediaLinkResponseOutput, MediaOwnerFile } from "./definition";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

/** Plain-text surfaces: terminal output and tool results. */
function useIsTextOutput(): boolean {
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly() ?? false;
  return responseOnly && (isCliPlatform(platform) || isAgentPlatform(platform));
}

function useFormatters(): {
  dateTime: (value: Date | string) => string;
  size: (bytes: number) => string;
  charge: (file: MediaOwnerFile) => string;
} {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const intl = stableIntlLocale(locale);
  const dateTime = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
  const megabytes = new Intl.NumberFormat(intl, {
    style: "unit",
    unit: "megabyte",
    maximumFractionDigits: 2,
  });
  const credits = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  return {
    dateTime: (value) => dateTime.format(new Date(value)),
    size: (bytes) => megabytes.format(bytes / 1_000_000),
    charge: (file) =>
      file.credits === null
        ? "-"
        : [
            t("widget.credits", { credits: credits.format(file.credits) }),
            ...(file.chargeSource === "time" ? [t("widget.byTime")] : []),
          ].join(", "),
  };
}

function LinkResult({ link }: { link: MediaLinkResponseOutput }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const { dateTime } = useFormatters();
  const [copied, setCopied] = useState<"ok" | "failed" | null>(null);
  return (
    <ResultBanner
      variant="success"
      title={t("widget.validUntil", { date: dateTime(link.expiresAt) })}
      message={t("post.success.description")}
    >
      <Div className="mt-2 flex flex-col items-start gap-2">
        <Span className="select-all font-mono text-xs [overflow-wrap:anywhere]">
          {link.url}
        </Span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            void copyToClipboard(link.url, logger).then((ok) =>
              setCopied(ok ? "ok" : "failed"),
            );
          }}
        >
          <Copy className="size-4" />
          {copied === "ok" ? t("widget.copied") : t("widget.copy")}
        </Button>
        {copied === "failed" && (
          <Span className="text-xs text-destructive">
            {t("widget.copyFailed")}
          </Span>
        )}
      </Div>
    </ResultBanner>
  );
}

function FileRow({ file }: { file: MediaOwnerFile }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const { dateTime, size, charge } = useFormatters();
  const mutation = useApiMutation(definition.POST, logger, user);
  const [link, setLink] = useState<MediaLinkResponseOutput | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const create = async (): Promise<void> => {
    setFailure(null);
    const result = await mutation.mutateAsync({
      requestData: { owner: file.fileOwner, file: file.file },
    });
    if (result.success) {
      setLink(result.data);
    } else {
      setFailure(result.message);
    }
  };
  return (
    <Div className="flex flex-col gap-3 px-4 py-3">
      <Div className="flex flex-row flex-wrap items-center gap-2">
        <StatusPill
          status={file.kind}
          variant="muted"
          label={t(`widget.kind.${file.kind}`)}
        />
        <Span className="text-sm font-semibold">
          {file.modelName ?? file.model ?? t("widget.unknownModel")}
        </Span>
        <Span className="text-xs text-muted-foreground tabular-nums">
          {dateTime(file.createdAt)}
        </Span>
        {interactive && !link && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-auto"
            disabled={mutation.isPending}
            onClick={() => void create()}
          >
            <LinkIcon className="size-4" />
            {t("widget.createLink")}
          </Button>
        )}
      </Div>
      <DetailGrid columns={3}>
        <DetailField label={t("get.fields.size")} value={size(file.bytes)} />
        <DetailField label={t("get.fields.credits")} value={charge(file)} />
        <DetailField label={t("fields.file.label")} value={file.file} mono />
      </DetailGrid>
      {failure && <Span className="text-sm text-destructive">{failure}</Span>}
      {link && <LinkResult link={link} />}
    </Div>
  );
}

export function MediaOwnerFilesWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const busy = useWidgetEndpointMutations()?.read?.isFetching ?? false;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const textOutput = useIsTextOutput();
  const { dateTime, size, charge } = useFormatters();

  const files = value?.files ?? [];
  const sharedLeadIds = value?.sharedLeadIds ?? [];
  const owner = value?.ownerUserId ?? value?.ownerLeadId;
  const pageOf = value
    ? t("widget.pageOf", {
        page: value.currentPage,
        count: Math.max(value.pageCount, 1),
      })
    : "";
  const hidden = value?.hiddenFiles
    ? t("widget.hidden", { count: value.hiddenFiles })
    : null;

  if (textOutput) {
    return (
      <Pre>
        {value
          ? [
              `${t(`widget.lookup.${value.lookup}`)}: ${owner ?? "-"} · ${pageOf}`,
              ...files.map((file) =>
                [
                  dateTime(file.createdAt),
                  t(`widget.kind.${file.kind}`),
                  file.modelName ?? file.model ?? t("widget.unknownModel"),
                  size(file.bytes),
                  charge(file),
                  `${t("fields.file.label")} ${file.file}`,
                  `${t("fields.owner.label")} ${file.fileOwner}`,
                ].join(" · "),
              ),
              ...(files.length === 0
                ? [`${t("widget.empty.title")}. ${t("widget.empty.message")}`]
                : []),
              ...(sharedLeadIds.length > 0
                ? [`${t("widget.sharedHint")} ${sharedLeadIds.join(", ")}`]
                : []),
              ...(hidden ? [hidden] : []),
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  const search = (next: { owner?: string; page: number }): void => {
    if (next.owner) {
      form.setValue("owner", next.owner, { shouldDirty: true });
    }
    form.setValue("page", next.page, { shouldDirty: true });
    onSubmit?.();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={t("widget.privacy")}
      />
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-col gap-3">
          <TextFieldWidget fieldName="owner" field={field.children.owner} />
          <Button
            type="button"
            className="self-start"
            disabled={busy}
            onClick={() => search({ page: 1 })}
          >
            {t("widget.search")}
          </Button>
        </Div>
      )}
      {value && (
        <>
          <DetailGrid>
            <DetailField
              label={t("get.fields.lookup")}
              value={t(`widget.lookup.${value.lookup}`)}
            />
            <DetailField
              label={
                value.ownerUserId
                  ? t("get.fields.userId")
                  : t("get.fields.leadId")
              }
              value={owner ?? "-"}
              mono
            />
          </DetailGrid>
          {interactive &&
            owner &&
            (value.lookup === "charge" || value.lookup === "generation") && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="self-start"
                disabled={busy}
                onClick={() => search({ owner, page: 1 })}
              >
                {t("widget.allFiles")}
              </Button>
            )}
          {files.length > 0 ? (
            <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card">
              {files.map((file) => (
                <FileRow key={file.file} file={file} />
              ))}
            </Div>
          ) : (
            <EmptyBlock
              title={t("widget.empty.title")}
              message={t("widget.empty.message")}
            />
          )}
          {sharedLeadIds.length > 0 && (
            <ResultBanner variant="info" title={t("widget.sharedHint")}>
              <Span className="font-mono text-xs [overflow-wrap:anywhere]">
                {sharedLeadIds.join(", ")}
              </Span>
            </ResultBanner>
          )}
          {hidden && (
            <Span className="text-xs text-muted-foreground">{hidden}</Span>
          )}
          {interactive && value.pageCount > 1 && (
            <Div className="flex flex-row flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || value.currentPage <= 1}
                onClick={() => search({ page: value.currentPage - 1 })}
              >
                {t("widget.previous")}
              </Button>
              <Span className="text-sm text-muted-foreground tabular-nums">
                {pageOf}
              </Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || value.currentPage >= value.pageCount}
                onClick={() => search({ page: value.currentPage + 1 })}
              >
                {t("widget.next")}
              </Button>
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}

export function MediaLinkWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const value = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const textOutput = useIsTextOutput();
  const { dateTime } = useFormatters();

  if (textOutput) {
    return (
      <Pre>
        {value
          ? [
              value.url,
              t("widget.validUntil", { date: dateTime(value.expiresAt) }),
              t("post.success.description"),
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("post.title")}
        subtitle={t("post.description")}
      />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <UuidFieldWidget fieldName="owner" field={field.children.owner} />
          <TextFieldWidget fieldName="file" field={field.children.file} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "widget.createLink", icon: "link" }}
          />
        </Div>
      )}
      {value && <LinkResult link={value} />}
    </WidgetShell>
  );
}

MediaOwnerFilesWidget.cliWidget = true;
MediaLinkWidget.cliWidget = true;
