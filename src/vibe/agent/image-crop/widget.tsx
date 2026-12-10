"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Frame } from "next-vibe/ui/components/icons/Frame";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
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
import type { JSX } from "react";

import { resolveMediaSrc } from "../chat/storage/media-src";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function ImageCropContainer({ field }: CustomWidgetProps): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const isSubmitting = useWidgetIsSubmitting();
  const children = field.children;
  const src = result?.imageUrl ? resolveMediaSrc(result.imageUrl) : undefined;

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
            <TextFieldWidget
              fieldName="inputMediaUrl"
              field={children.inputMediaUrl}
            />
            <Div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <IntFieldWidget fieldName="x" field={children.x} />
              <IntFieldWidget fieldName="y" field={children.y} />
              <IntFieldWidget
                fieldName="cropWidth"
                field={children.cropWidth}
              />
              <IntFieldWidget
                fieldName="cropHeight"
                field={children.cropHeight}
              />
            </Div>
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextFieldWidget
                fieldName="aspectRatio"
                field={children.aspectRatio}
              />
              <SelectFieldWidget fieldName="fit" field={children.fit} />
              <IntFieldWidget
                fieldName="targetWidth"
                field={children.targetWidth}
              />
              <IntFieldWidget
                fieldName="targetHeight"
                field={children.targetHeight}
              />
              <TextFieldWidget
                fieldName="background"
                field={children.background}
              />
              <SelectFieldWidget fieldName="format" field={children.format} />
            </Div>
            <Div className="flex items-center gap-2">
              <NavigateButtonWidget field={children.backButton} />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "square",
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
              {t("widget.cropping")}
            </Span>
          </Div>
        )}

        {!isSubmitting && src && result && (
          <Div className="flex flex-col gap-3">
            <ExternalLink
              href={src}
              title={t("widget.open")}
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
                {t("widget.size", {
                  width: result.width,
                  height: result.height,
                })}
              </Badge>
              <Span className="text-xs tabular-nums text-muted-foreground">
                {t("widget.from", {
                  width: result.sourceWidth,
                  height: result.sourceHeight,
                })}
              </Span>
              <Badge variant="outline" className="text-xs">
                {t("widget.free")}
              </Badge>
              <ExternalLink
                href={src}
                download={true}
                className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium hover:bg-muted"
              >
                <Download className="h-4 w-4" />
                {t("widget.download")}
              </ExternalLink>
            </Div>
          </Div>
        )}
      </Div>
    </Div>
  );
}
