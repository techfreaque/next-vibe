/**
 * Cortex Save Media Widget (Web)
 * Form (file to keep, destination, title) and the saved copy with a preview.
 */

"use client";

import {
  StoredAudio,
  StoredVideo,
} from "next-vibe/agent/chat/storage/stored-media";
import { Badge } from "next-vibe/ui/components/badge";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Save } from "next-vibe/ui/components/icons/Save";
import { Image } from "next-vibe/ui/components/image";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import { CortexNav } from "../_shared/cortex-nav";
import { formatBytes } from "../_shared/format-bytes";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function CortexSaveMediaWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const src = value?.mediaUrl ? resolveMediaSrc(value.mediaUrl) : undefined;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav
        path={value?.responsePath}
        actions={value ? ["list", "read", "move", "delete"] : ["list"]}
        actionData={
          value
            ? {
                list: { path: value.responsePath },
                read: { path: value.responsePath },
                move: { from: value.responsePath },
                delete: { path: value.responsePath },
              }
            : {}
        }
      />

      {!isDisabled && !value && (
        <Div className="flex flex-col gap-3 p-4 border rounded-lg bg-card mx-4">
          <TextFieldWidget fieldName="source" field={children.source} />
          <Div className="grid grid-cols-12 gap-4">
            <Div className="col-span-12 sm:col-span-7">
              <TextFieldWidget fieldName="path" field={children.path} />
            </Div>
            <Div className="col-span-12 sm:col-span-5">
              <TextFieldWidget fieldName="title" field={children.title} />
            </Div>
          </Div>
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "post.submitButton.label",
                loadingText: "post.submitButton.loadingText",
                icon: "save",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}

      {value && (
        <Div className="px-4 pb-4">
          <Card className="border-green-500/20 bg-green-500/5">
            <CardContent className="flex flex-col gap-3 p-4">
              <Div className="flex items-center gap-3">
                <Div className="rounded-full bg-green-500/10 p-2">
                  <Save className="h-4 w-4 text-green-600" />
                </Div>
                <Span className="flex-1 min-w-0 truncate font-mono text-sm font-medium">
                  {value.responsePath}
                </Span>
                <Badge variant="outline" className="shrink-0">
                  {formatBytes(value.size)}
                </Badge>
              </Div>
              {src && value.mimeType.startsWith("image/") && (
                <Image
                  src={src}
                  alt={value.responsePath}
                  width={640}
                  height={480}
                  unoptimized
                  className="h-auto max-h-80 w-auto self-start rounded-lg border object-contain"
                />
              )}
              {src && value.mimeType.startsWith("audio/") && (
                <StoredAudio controls src={src} className="h-10 w-full" />
              )}
              {src && value.mimeType.startsWith("video/") && (
                <StoredVideo
                  controls
                  playsInline
                  preload="metadata"
                  src={src}
                  className="w-full max-h-80 rounded-lg border bg-black"
                />
              )}
              <Span className="text-xs text-muted-foreground">
                {t("post.widget.keptHint")} {t("post.widget.deleteHint")}
              </Span>
            </CardContent>
          </Card>
        </Div>
      )}
    </Div>
  );
}
