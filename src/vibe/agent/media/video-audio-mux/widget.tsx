"use client";

import {
  StoredFileLink,
  StoredVideo,
} from "next-vibe/agent/chat/storage/stored-media";
import { withMediaResult } from "next-vibe/agent/media/shared/media-result-view";
import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Film } from "next-vibe/ui/components/icons/Film";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import { formatClipLength } from "../shared/clip-length";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

function VideoAudioMuxContainerView({ field }: CustomWidgetProps): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const isSubmitting = useWidgetIsSubmitting();
  const children = field.children;
  const src = result?.videoUrl ? resolveMediaSrc(result.videoUrl) : undefined;
  const audioMode = form?.watch("audioMode");

  return (
    <Div className="flex flex-col gap-0">
      <Div className="flex items-center gap-2 px-4 pb-3 pt-4">
        <Div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Film className="h-3.5 w-3.5 text-primary" />
        </Div>
        <H2 className="border-0 pb-0 text-sm font-semibold">
          {t("post.title")}
        </H2>
      </Div>

      <Div className="flex flex-col gap-4 px-4 pb-4">
        <FormAlertWidget field={{}} />
        {form && (
          <>
            <TextFieldWidget
              fieldName="inputVideoUrl"
              field={children.inputVideoUrl}
            />
            <TextFieldWidget fieldName="audioUrl" field={children.audioUrl} />
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectFieldWidget
                fieldName="audioMode"
                field={children.audioMode}
              />
              <SelectFieldWidget
                fieldName="audioFit"
                field={children.audioFit}
              />
              <NumberFieldWidget
                fieldName="audioVolume"
                field={children.audioVolume}
              />
              {audioMode === "mix" && (
                <NumberFieldWidget
                  fieldName="videoAudioVolume"
                  field={children.videoAudioVolume}
                />
              )}
            </Div>
            <Div className="flex items-center gap-2">
              <NavigateButtonWidget field={children.backButton} />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "film",
                  variant: "primary",
                }}
              />
              <Span className="ml-auto text-xs font-medium text-muted-foreground">
                {t("widget.free")}
              </Span>
            </Div>
          </>
        )}

        {isSubmitting && (
          <Div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <Span className="text-sm text-muted-foreground">
              {t("widget.working")}
            </Span>
          </Div>
        )}

        {!isSubmitting && src && result && (
          <Div className="flex flex-col gap-3 rounded-xl border bg-gradient-to-br from-primary/5 via-background to-muted/30 p-4">
            <Div className="flex items-center gap-3">
              <Div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                <Film className="h-5 w-5 text-primary" />
              </Div>
              <Div className="min-w-0 flex-1">
                <Span className="block truncate text-sm font-medium">
                  {t("post.success.description")}
                </Span>
                <Span className="block text-xs tabular-nums text-muted-foreground">
                  {t(
                    "widget.duration",
                    formatClipLength(result.durationSeconds),
                  )}
                </Span>
              </Div>
              <StoredFileLink
                href={src}
                download={true}
                title={t("widget.download")}
                aria-label={t("widget.download")}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md hover:bg-muted"
              >
                <Download className="h-4 w-4" />
              </StoredFileLink>
            </Div>
            <StoredVideo
              controls
              playsInline
              preload="metadata"
              src={src}
              className="w-full max-h-[420px] rounded-lg border bg-black"
            />
            <Div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {t("widget.size", {
                  width: String(result.width),
                  height: String(result.height),
                })}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {result.mixedExistingAudio
                  ? t("widget.mixed")
                  : t("widget.replaced")}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {t("widget.free")}
              </Badge>
            </Div>
          </Div>
        )}
      </Div>
    </Div>
  );
}

export const VideoAudioMuxContainer = withMediaResult(
  "video",
  VideoAudioMuxContainerView,
);
