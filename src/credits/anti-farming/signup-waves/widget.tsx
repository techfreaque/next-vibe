"use client";

import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function SignupWavesWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();
  const title = t(result?.dryRunResult ? "result.preview" : "success.title");
  const totals = result
    ? [
        { label: t("result.pooled"), value: result.pooled },
        { label: t("result.released"), value: result.released },
        { label: t("result.undone"), value: result.undone },
      ]
    : [];
  const isEmpty =
    result !== undefined &&
    result !== null &&
    result.waves.length === 0 &&
    result.undone === 0;

  if (responseOnly && (isCliPlatform(platform) || isAgentPlatform(platform))) {
    return (
      <Pre>
        {result
          ? [
              title,
              ...(isEmpty ? [t("result.none")] : []),
              ...result.waves.flatMap((wave) => [
                "",
                wave.label,
                `  ${wave.wave}`,
                `  ${t("result.accounts")}: ${wave.accounts}`,
                `  ${t("result.inUse")}: ${wave.inUse}`,
                `  ${t("result.alreadyShared")}: ${wave.alreadyShared}`,
                `  ${t("result.toPool")}: ${wave.toPool}`,
              ]),
              "",
              ...totals.map(({ label, value }) => `${label}: ${value}`),
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={<SubmitButtonWidget field={children.submit} />}
      result={
        result ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant={result.dryRunResult ? "info" : "success"}
              title={title}
            >
              {isEmpty ? (
                t("result.none")
              ) : (
                <DetailGrid>
                  {totals.map(({ label, value }) => (
                    <DetailField
                      key={label}
                      label={label}
                      value={String(value)}
                    />
                  ))}
                </DetailGrid>
              )}
            </ResultBanner>
            {result.waves.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("result.wave")}</TableHead>
                    <TableHead className="text-right">
                      {t("result.accounts")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("result.inUse")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("result.alreadyShared")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("result.toPool")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.waves.map((wave) => (
                    <TableRow key={wave.wave}>
                      <TableCell>
                        <Span className="block font-medium">{wave.label}</Span>
                        <Span className="block font-mono text-xs text-muted-foreground">
                          {wave.wave}
                        </Span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {wave.accounts}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {wave.inUse}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {wave.alreadyShared}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {wave.toPool}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Div>
        ) : undefined
      }
    >
      <BooleanFieldWidget
        fieldName="dryRun"
        field={withValue(children.dryRun, undefined, null)}
      />
      <IntFieldWidget
        fieldName="lookbackDays"
        field={withValue(children.lookbackDays, undefined, null)}
      />
      <TextFieldWidget
        fieldName="undo"
        field={withValue(children.undo, undefined, null)}
      />
    </AdminForm>
  );
}
