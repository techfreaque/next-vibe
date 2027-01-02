"use client";

import { withMediaResult } from "next-vibe/agent/media/shared/media-result-view";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { Video } from "next-vibe/ui/components/video";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";
import { useState } from "react";

import { formatCreditPrice } from "@/products/credit-money";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import { useSignedChatFileUrl } from "../../chat/storage/use-signed-file-url";
import type definition from "./definition";

type Endpoint = typeof definition.POST;

function VideoUpscaleWidgetView({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const t = useWidgetTranslation<Endpoint>();
  const locale = useWidgetLocale();
  const { submitAndWait, onSubmit } = useWidgetContext();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const busy = useWidgetIsSubmitting() === true;
  const source = form.watch("inputVideoUrl");
  const resolution = form.watch("resolution");
  const [quoted, setQuoted] = useState<{
    source: string | undefined;
    resolution: string | undefined;
  }>();
  const quoteIsCurrent =
    quoted?.source === source && quoted?.resolution === resolution;
  const outputUrl = result?.videoUrl
    ? resolveMediaSrc(result.videoUrl)
    : undefined;
  const src = useSignedChatFileUrl(outputUrl);

  const run = async (maxCredits?: number): Promise<void> => {
    form.setValue("maxCredits", maxCredits, { shouldDirty: true });
    setQuoted(undefined);
    try {
      if (submitAndWait) {
        const accepted = await submitAndWait();
        if (accepted && maxCredits === undefined) {
          setQuoted({ source, resolution });
        }
      } else {
        onSubmit?.();
      }
    } finally {
      form.setValue("maxCredits", undefined, { shouldDirty: true });
    }
  };

  return (
    <WidgetShell className="gap-4 p-4">
      {!responseOnly && (
        <WidgetHeader title={t("title")} subtitle={t("description")} />
      )}
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-col gap-3">
          <TextFieldWidget
            fieldName="inputVideoUrl"
            field={{ ...field.children.inputVideoUrl, disabled: busy }}
          />
          <SelectFieldWidget
            fieldName="resolution"
            field={{ ...field.children.resolution, disabled: busy }}
          />
          <Button
            type="button"
            disabled={busy || !source}
            onClick={() => void run()}
          >
            {busy ? t("running") : t("preview")}
          </Button>
        </Div>
      )}
      {!busy && result && !outputUrl && (!interactive || quoteIsCurrent) && (
        <Div className="flex flex-col items-start gap-3">
          <P>
            {t("quoted", {
              credits: formatCreditPrice(result.quotedCredits, locale),
            })}
          </P>
          {!result.available && <P>{t("unavailable")}</P>}
          {interactive && result.available && (
            <Button
              type="button"
              onClick={() => void run(result.quotedCredits)}
            >
              {t("confirm")}
            </Button>
          )}
        </Div>
      )}
      {!busy && outputUrl && result && (
        <Div className="flex flex-col items-start gap-3">
          {src ? (
            <Video
              src={src}
              controls
              playsInline
              preload="metadata"
              className="w-full max-h-[400px] object-contain"
            />
          ) : (
            <P>{t(src === null ? "resultUnavailable" : "running")}</P>
          )}
          {result.width !== undefined && result.height !== undefined && (
            <P>
              {t("dimensions", { width: result.width, height: result.height })}
            </P>
          )}
          <P>
            {t("charged", {
              credits: formatCreditPrice(result.chargedCredits, locale),
            })}
          </P>
          {src && (
            <ExternalLink href={src} download="upscaled-video.mp4">
              {t("download")}
            </ExternalLink>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}

export const VideoUpscaleWidget = withMediaResult(
  "video",
  VideoUpscaleWidgetView,
);
