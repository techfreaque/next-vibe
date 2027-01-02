"use client";

import {
  MediaResult,
  type MediaResultType,
  type MediaShape,
} from "next-vibe/agent/chat/storage/media-result";
import { resolveMediaSrc } from "next-vibe/agent/chat/storage/media-src";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type ComponentType, type JSX } from "react";
import { z } from "zod";

const resultSchema = z.object({
  imageUrl: z.string().optional(),
  audioUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
});
const requestSchema = z.object({
  prompt: z.string().optional().catch(undefined),
  aspectRatio: z.string().optional().catch(undefined),
});

/** The shape of the file, so that its place is there before it has loaded. */
function readShape(
  { width, height }: z.infer<typeof resultSchema>,
  aspectRatio: string | undefined,
): MediaShape | undefined {
  if (width && height) {
    return { width, height };
  }
  const ratio = /^([1-9]\d*):([1-9]\d*)$/.exec(aspectRatio ?? "");
  return ratio
    ? { width: Number(ratio[1]), height: Number(ratio[2]) }
    : undefined;
}

/**
 * A media tool's view: its form and result, and where only the result is asked
 * for (the box in an answer), the file with its buttons.
 */
export function withMediaResult<TField>(
  type: MediaResultType,
  View: ComponentType<{ field: TField }>,
): (props: { field: TField }) => JSX.Element {
  return function MediaToolView(props: { field: TField }): JSX.Element {
    const resultOnly = useWidgetResponseOnly();
    const locale = useWidgetLocale();
    const form = useWidgetForm<CreateApiEndpointAny>();
    const result =
      resultSchema.safeParse(useWidgetValue<CreateApiEndpointAny>());
    const url = result.success ? result.data[`${type}Url`] : undefined;
    if (!resultOnly || !result.success || !url) {
      return <View {...props} />;
    }
    const request = requestSchema.safeParse(form?.getValues());
    return (
      <Div className="px-3 pb-3 pt-1">
        <MediaResult
          type={type}
          url={resolveMediaSrc(url)}
          prompt={request.data?.prompt}
          shape={readShape(result.data, request.data?.aspectRatio)}
          locale={locale}
        />
      </Div>
    );
  };
}
