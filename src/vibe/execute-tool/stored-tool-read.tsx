"use client";

import type { ComponentProps, JSX } from "react";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import type { WidgetData } from "../core/utils/json";
import { EndpointRenderer } from "../unified-ui/renderers/web/EndpointRenderer";

export function StoredToolRead({
  result,
  ...props
}: Pick<
  ComponentProps<typeof EndpointRenderer<CreateApiEndpointAny>>,
  "endpoint" | "locale" | "user" | "logger" | "platform" | "data"
> & { result: WidgetData }): JSX.Element | null {
  if (result === null || result === undefined) {
    return null;
  }
  // Use only the stored response and keep history out of the live query cache.
  return (
    <EndpointRenderer
      {...props}
      response={{ success: true, data: result }}
      disabled
      responseOnly
    />
  );
}
