/**
 * Cortex Audit Widget (Web)
 * How many files are checked, what is open, and the findings.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";

import type definition from "./definition";

export function CortexAuditWidget(): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();

  return (
    <Div className="flex flex-col gap-3 p-4">
      <FormAlertWidget field={{}} />
      {value ? (
        <>
          <Div className="flex flex-wrap items-center gap-2">
            <Badge variant={value.complete ? "default" : "outline"}>
              {`${value.filesDone}/${value.filesTotal}`}
            </Badge>
            <Span className="text-sm text-muted-foreground">
              {value.complete
                ? t("post.state.complete", { total: value.filesTotal })
                : t("post.state.open", {
                    done: value.filesDone,
                    total: value.filesTotal,
                    open: value.filesTotal - value.filesDone,
                  })}
            </Span>
          </Div>
          {value.toCheck.map((file) => (
            <Div key={file.path} className="flex items-center gap-2">
              <Span className="min-w-0 flex-1 break-all font-mono text-xs">
                {file.path}
              </Span>
              {file.read ? (
                <Badge variant="outline" className="text-xs">
                  {t("post.response.read.text")}
                </Badge>
              ) : null}
            </Div>
          ))}
          {[
            ...value.rejected.map(({ path, state }) => ({
              path,
              text: t(`post.rejected.${state}`),
            })),
            ...value.allFindings.map(({ path, finding }) => ({
              path,
              text: finding,
            })),
          ].map((item) => (
            <Div
              key={`${item.path}:${item.text}`}
              className="flex flex-col gap-1 rounded-lg border border-border/60 bg-muted/20 px-4 py-3"
            >
              <Span className="break-all font-mono text-xs">{item.path}</Span>
              <Span className="text-sm">{item.text}</Span>
            </Div>
          ))}
        </>
      ) : null}
    </Div>
  );
}
