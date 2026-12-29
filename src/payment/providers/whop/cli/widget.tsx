"use client";

import { Span } from "next-vibe/ui/components/span";
import { useWidgetValue } from "next-vibe/unified-ui/_shared/use-widget-context";

import type definition from "./definition";

export function WhopListenerWidget(): React.JSX.Element | null {
  const result = useWidgetValue<typeof definition.POST>();
  return result ? <Span>{result.message}</Span> : null;
}

WhopListenerWidget.cliWidget = true as const;
