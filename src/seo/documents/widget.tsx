"use client";

import { Pre } from "next-vibe/ui/components/pre";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useWidgetValue } from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type { createPublicDocument } from "./definition-options";

export function PublicDocumentWidget(): JSX.Element {
  const document = useWidgetValue<ReturnType<typeof createPublicDocument>["GET"]>();
  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {document && <Pre className="whitespace-pre-wrap">{document.body}</Pre>}
    </WidgetShell>
  );
}
