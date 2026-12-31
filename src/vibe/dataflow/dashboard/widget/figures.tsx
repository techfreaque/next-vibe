"use client";

import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX } from "react";
import { z } from "zod";

import { getPreferredToolName } from "../../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { WidgetData } from "../../../core/utils/json";
import type {
  ConstrainedChildUsage,
  FieldUsageConfig,
  ObjectChildrenConstraint,
} from "../../../unified-ui/_shared/types";
import {
  useWidgetContext,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetSelector,
} from "../../../unified-ui/_shared/use-widget-context";
import { MultiWidgetRenderer } from "../../../unified-ui/renderers/web/MultiWidgetRenderer";
import { SubmitButtonWidget } from "../../../unified-ui/widgets/interactive/submit-button/widget";
import { senseResultSchema } from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import { displaysFor, type ShownBlock } from "../schema";
import { figureFieldsOf } from "../sources";
import { BlockGrid, useOpenLink } from "./dashboard";

const answerSchema = z.record(z.string(), z.unknown());

const readAnswer = (answer: WidgetData | undefined): WidgetData | undefined =>
  answer;

/** The screen of every figure source: its filters and all of its figures. */
export function SenseFiguresWidget({
  field,
}: {
  field: {
    children: ObjectChildrenConstraint<
      string,
      ConstrainedChildUsage<FieldUsageConfig>
    >;
  };
}): JSX.Element {
  const { endpoint, t: translate } = useWidgetContext();
  const answer = useWidgetSelector<CreateApiEndpointAny>()(readAnswer);
  const response = useWidgetResponse();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const embedded = useWidgetResponseOnly() === true;
  const showFilters = interactive && !embedded;
  const open = useOpenLink();
  const { t } = scopedTranslation.scopedT(locale);

  const tool = getPreferredToolName(endpoint);
  const values = answerSchema.safeParse(answer).data ?? {};
  const blocks = figureFieldsOf(endpoint).flatMap<ShownBlock>(
    ({ figure, shape, label }) => {
      const result = senseResultSchema.safeParse(values[figure]).data;
      const [display] = displaysFor(shape);
      return result && display
        ? [
            {
              id: figure,
              source: { tool, figure },
              display,
              width: display === "tile" ? 3 : 6,
              heading: label ? translate(label) : figure,
              result,
            },
          ]
        : [];
    },
  );
  // Numbers stand together, or every chart between them tears a hole.
  const groups = [
    blocks.filter(({ display }) => display === "tile"),
    blocks.filter(({ display }) => display !== "tile"),
  ].filter((group) => group.length > 0);
  // Every source has a period. Its other inputs are for dashboards, which
  // hand the filters of their own screen over.
  const { range } = field.children;
  return (
    <WidgetShell layout={showFilters ? "page" : "compact"}>
      {showFilters && range && (
        <Div className="flex flex-wrap items-end gap-3">
          <Div className="w-full @md:w-96">
            <MultiWidgetRenderer
              childrenSchema={{ range }}
              value={undefined}
              fieldName=""
            />
          </Div>
          <SubmitButtonWidget<CreateApiEndpointAny> field={{}} />
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : answer === undefined ? (
        response === undefined && <LoadingBlock />
      ) : groups.length > 0 ? (
        groups.map((group) => (
          <BlockGrid
            key={group[0]?.id}
            blocks={group}
            period={null}
            locale={locale}
            onOpen={interactive ? open : undefined}
          />
        ))
      ) : (
        <EmptyBlock title={t("view.empty")} />
      )}
    </WidgetShell>
  );
}
