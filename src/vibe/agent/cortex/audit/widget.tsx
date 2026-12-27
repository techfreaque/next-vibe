/**
 * Cortex Audit Widget (Web)
 * How far the check is, what was found with file and text, and what is open.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";

import type definition from "./definition";

function FileNote({
  path,
  text,
}: {
  path: string;
  text: string;
}): React.JSX.Element {
  return (
    <Div className="flex flex-col gap-1 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
      <Span className="break-all font-mono text-xs">{path}</Span>
      <Span className="whitespace-pre-wrap break-words text-sm">{text}</Span>
    </Div>
  );
}

export function CortexAuditWidget(): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const sent = form.watch("findings") ?? [];

  if (!value) {
    return (
      <Div className="p-4">
        <FormAlertWidget field={{}} />
      </Div>
    );
  }
  const refused = new Set(value.rejected.map(({ path }) => path));
  // The last step holds the findings of the whole check, the others their own.
  const findings = value.complete
    ? value.allFindings
    : sent.flatMap(({ path, status, finding }) =>
        status === "finding" && finding && !refused.has(path)
          ? [{ path, finding }]
          : [],
      );
  const open = value.filesTotal - value.filesDone;
  const unnamed = open - value.toCheck.length;

  return (
    <Div className="flex flex-col gap-4 p-4">
      <FormAlertWidget field={{}} />
      <Div className="flex flex-wrap items-center gap-2">
        <Span className="text-base font-semibold">
          {value.complete
            ? t("post.view.complete", { total: value.filesTotal })
            : t("post.view.open", {
                done: value.filesDone,
                total: value.filesTotal,
              })}
        </Span>
        <Badge variant="outline" className="font-mono text-xs">
          {value.folder}
        </Badge>
      </Div>
      {findings.length > 0 ? (
        <Div className="flex flex-col gap-2">
          <Span className="text-sm font-medium">
            {`${t(value.complete ? "post.view.findings" : "post.view.findingsOfStep")} (${findings.length})`}
          </Span>
          {findings.map(({ path, finding }) => (
            <FileNote key={path} path={path} text={finding} />
          ))}
        </Div>
      ) : value.complete ? (
        <Span className="text-sm text-muted-foreground">
          {t("post.view.noFindings")}
        </Span>
      ) : null}
      {value.rejected.map(({ path, state }) => (
        <FileNote key={path} path={path} text={t(`post.rejected.${state}`)} />
      ))}
      {open > 0 ? (
        <Div className="flex flex-col gap-1">
          <Span className="text-sm font-medium">
            {`${t("post.view.notChecked")} (${open})`}
          </Span>
          {value.toCheck.map(({ path }) => (
            <Span
              key={path}
              className="break-all font-mono text-xs text-muted-foreground"
            >
              {path}
            </Span>
          ))}
          {unnamed > 0 ? (
            <Span className="text-xs text-muted-foreground">
              {t("post.view.more", { count: unnamed })}
            </Span>
          ) : null}
        </Div>
      ) : null}
    </Div>
  );
}
