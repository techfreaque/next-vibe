"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import type { DispatchT } from "./i18n";
import type { SendBatchResponse } from "./send-batch/definition";

export function DispatchStats({
  rows,
}: {
  rows: [string, string | number][];
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-1">
      {rows.map(([label, value]) => (
        <Div key={label} className="flex items-start gap-2">
          <Span className="text-muted-foreground">{label}</Span>
          <Span className="font-medium tabular-nums">{value}</Span>
        </Div>
      ))}
    </Div>
  );
}

export function WaveSummary({
  result,
  t,
}: {
  result: SendBatchResponse;
  t: DispatchT;
}): JSX.Element {
  return (
    <DispatchStats
      rows={[
        [t("fields.result"), t(result.result)],
        [t("fields.queued"), result.queued],
        [t("fields.ready"), result.ready],
        [t("fields.sent"), result.sent],
        [t("fields.skipped"), result.skipped],
        [t("fields.held"), result.held],
        [t("fields.deferred"), result.deferred],
        [t("fields.sentCopyFailures"), result.sentCopyFailures],
        [t("fields.crmFailures"), result.crmFailures],
      ]}
    />
  );
}
