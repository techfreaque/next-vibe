"use client";

import { StoredFileLink } from "next-vibe/agent/chat/storage/stored-media";
import { withMediaResult } from "next-vibe/agent/media/shared/media-result-view";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Maximize } from "next-vibe/ui/components/icons/Maximize";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId } from "react";
import { useWatch } from "react-hook-form";

import { formatCreditPrice } from "@/products/credit-money";

import { ImageResultPreview } from "../../chat/storage/image-result-preview";
import { resolveMediaSrc } from "../../chat/storage/media-src";
import { SourceImagePreview } from "../../chat/storage/source-image-preview";
import {
  isDamagedStorageUrl,
  mediaUrlSchema,
} from "../../chat/storage/storage-url";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";
import {
  DEFAULT_UPSCALE_FACTOR,
  UPSCALE_FACTORS,
  upscaleCredits,
} from "./models";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

const dirty = { shouldDirty: true };

/** 2x / 4x buttons with their price, bound to the upscale form. */
export function UpscaleFactorPicker(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const widgetDisabled = useWidgetDisabled();
  const submitting = useWidgetIsSubmitting();
  const scale =
    useWatch({ control: form?.control, name: "scale" }) ??
    DEFAULT_UPSCALE_FACTOR;
  return (
    <Div className="flex flex-col gap-2">
      <Span className="text-sm font-medium">{t("post.scale.label")}</Span>
      <Div className="grid grid-cols-2 gap-2">
        {UPSCALE_FACTORS.map((factor) => (
          <Button
            key={factor}
            type="button"
            variant={factor === scale ? "default" : "outline"}
            aria-pressed={factor === scale}
            disabled={widgetDisabled || submitting}
            className="flex h-auto min-h-12 flex-col gap-0.5 rounded-lg py-2"
            onClick={() => form?.setValue("scale", factor, dirty)}
          >
            <Span className="text-sm font-semibold">
              {t(factor === 2 ? "post.scale.x2" : "post.scale.x4")}
            </Span>
            <Span className="text-xs font-normal tabular-nums opacity-80">
              {t("widget.perImage", {
                amount: formatCreditPrice(upscaleCredits(factor), locale),
              })}
            </Span>
          </Button>
        ))}
      </Div>
      <Span className="text-xs leading-relaxed text-muted-foreground">
        {t("post.scale.description")}
      </Span>
    </Div>
  );
}

/** The upscaled image with its size and a download link. */
export function UpscaleResult({
  url,
  width,
  height,
  creditCost,
}: {
  url: string;
  width?: number;
  height?: number;
  creditCost?: number;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const src = resolveMediaSrc(url);
  return (
    <Div className="flex flex-col gap-3">
      <ImageResultPreview
        key={src}
        src={src}
        alt={t("post.response.imageUrl")}
        title={t("widget.open")}
        locale={locale}
      />
      <Div className="flex flex-wrap items-center gap-2">
        {width !== undefined && height !== undefined && (
          <Badge variant="secondary" className="text-xs tabular-nums">
            {t("widget.size", { width, height })}
          </Badge>
        )}
        {creditCost !== undefined && (
          <Badge variant="outline" className="text-xs">
            {t("post.response.creditCost")}:{" "}
            {formatCreditPrice(creditCost, locale)}
          </Badge>
        )}
        <StoredFileLink
          href={src}
          download={true}
          className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium hover:bg-muted"
        >
          <Download className="h-4 w-4" />
          {t("widget.download")}
        </StoredFileLink>
      </Div>
    </Div>
  );
}

/**
 * Check the same input shape as the form before rendering an image so text
 * such as "attachment" does not request a route relative to the chat.
 */
function shownSource(source: string): string | undefined {
  const src = resolveMediaSrc(source);
  return mediaUrlSchema.safeParse(src).success && !isDamagedStorageUrl(src)
    ? src
    : undefined;
}

function ImageUpscaleContainerView({ field }: CustomWidgetProps): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const isSubmitting = useWidgetIsSubmitting();
  const children = field.children;
  const source = useWatch({ control: form?.control, name: "inputMediaUrl" });
  const previewFallbackId = useId();

  return (
    <Div className="flex flex-col gap-0">
      <Div className="flex items-center gap-2 px-4 pb-3 pt-4">
        <Div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Maximize className="h-3.5 w-3.5 text-primary" />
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
              fieldName="inputMediaUrl"
              field={children.inputMediaUrl}
            />
            {source && !result?.imageUrl && (
              <SourceImagePreview
                src={shownSource(source)}
                alt={t("post.inputMediaUrl.label")}
                failedText={t("post.inputMediaUrl.previewFailed")}
                fallbackId={previewFallbackId}
                className="max-h-48"
              />
            )}
            <UpscaleFactorPicker />
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <IntFieldWidget
                fieldName="targetWidth"
                field={children.targetWidth}
              />
              <IntFieldWidget
                fieldName="targetHeight"
                field={children.targetHeight}
              />
              <SelectFieldWidget fieldName="format" field={children.format} />
            </Div>
            <Div className="flex gap-2">
              <NavigateButtonWidget field={children.backButton} />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "maximize",
                  variant: "primary",
                }}
              />
            </Div>
          </>
        )}
        {isSubmitting && (
          <Div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <Span className="text-sm text-muted-foreground">
              {t("widget.creating")}
            </Span>
          </Div>
        )}
        {!isSubmitting && result?.imageUrl && (
          <UpscaleResult
            url={result.imageUrl}
            width={result.width}
            height={result.height}
            creditCost={result.creditCost}
          />
        )}
      </Div>
    </Div>
  );
}

export const ImageUpscaleContainer = withMediaResult(
  "image",
  ImageUpscaleContainerView,
);
