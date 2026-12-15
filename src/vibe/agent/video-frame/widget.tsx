"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Frame } from "next-vibe/ui/components/icons/Frame";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Video as VideoIcon } from "next-vibe/ui/components/icons/Video";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { resolveMediaSrc } from "../chat/storage/media-src";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";
import { formatFrameTimestamp } from "./plan";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function VideoFrameContainer({ field }: CustomWidgetProps): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const isSubmitting = useWidgetIsSubmitting();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const children = field.children;
  const src = result?.imageUrl ? resolveMediaSrc(result.imageUrl) : undefined;
  const position = form?.watch("position");

  const startNextClip = (imageUrl: string): void => {
    void (async (): Promise<void> => {
      const videoGeneration = await import("../video-generation/definition");
      navigation.push(videoGeneration.default.POST, {
        data: { frameReferences: [{ url: imageUrl, role: "first" }] },
      });
    })();
  };

  return (
    <Div className="flex flex-col gap-0">
      <Div className="flex items-center gap-2 px-4 pb-3 pt-4">
        <Div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Frame className="h-3.5 w-3.5 text-primary" />
        </Div>
        <H2 className="border-0 pb-0 text-sm font-semibold">
          {t("post.title")}
        </H2>
      </Div>

      <Div className="flex flex-col gap-4 px-4 pb-4">
        <FormAlertWidget field={{}} />
        {form && (
          <>
            <TextFieldWidget fieldName="videoUrl" field={children.videoUrl} />
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectFieldWidget
                fieldName="position"
                field={children.position}
              />
              {position === "timestamp" && (
                <TextFieldWidget
                  fieldName="timestamp"
                  field={children.timestamp}
                />
              )}
              <SelectFieldWidget fieldName="format" field={children.format} />
            </Div>
            <Div className="flex items-center gap-2">
              <NavigateButtonWidget field={children.backButton} />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "image",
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
              {t("widget.extracting")}
            </Span>
          </Div>
        )}

        {!isSubmitting && src && result && (
          <Div className="flex flex-col gap-3">
            <ExternalLink
              href={src}
              title={t("widget.download")}
              className="block overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={src}
                alt={t("post.response.imageUrl")}
                width={768}
                height={768}
                unoptimized
                className="max-h-[28rem] w-full object-contain"
              />
            </ExternalLink>
            <Div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-xs tabular-nums">
                {t("widget.takenAt", {
                  timestamp: formatFrameTimestamp(result.timestampSeconds),
                  duration: formatFrameTimestamp(result.videoDurationSeconds),
                })}
              </Badge>
              <Span className="text-xs tabular-nums text-muted-foreground">
                {t("widget.size", {
                  width: result.width,
                  height: result.height,
                })}
              </Span>
              <Badge variant="outline" className="text-xs">
                {t("widget.free")}
              </Badge>
              <Div className="ml-auto flex items-center gap-1">
                {interactive && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="min-h-9 gap-1.5"
                    onClick={() => startNextClip(result.imageUrl)}
                  >
                    <VideoIcon className="h-4 w-4" />
                    {t("widget.useAsStart")}
                  </Button>
                )}
                <ExternalLink
                  href={src}
                  download={true}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium hover:bg-muted"
                >
                  <Download className="h-4 w-4" />
                  {t("widget.download")}
                </ExternalLink>
              </Div>
            </Div>
          </Div>
        )}
      </Div>
    </Div>
  );
}
