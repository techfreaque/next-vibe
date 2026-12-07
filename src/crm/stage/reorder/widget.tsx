"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { CrmFormPage } from "../../shared/form-page";
import stageListDefinition from "../list/definition";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CrmStageReorderWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = form?.watch("companyId") ?? "";
  const chosen = form?.watch("stageIds");
  const listOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId },
        queryOptions: { enabled: companyId !== "" },
        formOptions: { autoSubmit: true, debounceMs: 0, persistForm: false },
      },
    }),
    [companyId],
  );
  const stages =
    useEndpoint(stageListDefinition, listOptions, logger, user).read?.data
      ?.stages ?? [];
  const byId = new Map(stages.map((stage) => [stage.id, stage]));
  const order =
    chosen &&
    chosen.length === stages.length &&
    chosen.every((id) => byId.has(id))
      ? chosen
      : stages.map((stage) => stage.id);
  const move = (index: number, offset: -1 | 1): void => {
    const target = index + offset;
    if (target < 0 || target >= order.length) {
      return;
    }
    const next = [...order];
    [next[index], next[target]] = [next[target] ?? "", next[index] ?? ""];
    form?.setValue("stageIds", next, { shouldDirty: true });
  };

  return (
    <CrmFormPage
      title={t("stageReorder.title")}
      description={t("stageReorder.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.stages !== undefined}
      doneTitle={t("stageReorder.success.title")}
      doneMessage={t("stageReorder.success.description")}
    >
      <Div className="divide-y rounded-sm border">
        {order.map((id, index) => (
          <Div
            key={id}
            className="flex flex-row items-center justify-between gap-2 px-3 py-2 text-sm"
          >
            <Span className="font-medium">{byId.get(id)?.name ?? id}</Span>
            <Div className="flex gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={index === 0}
                aria-label={t("stageList.widget.moveUp")}
                onClick={() => move(index, -1)}
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={index === order.length - 1}
                aria-label={t("stageList.widget.moveDown")}
                onClick={() => move(index, 1)}
              >
                <ArrowDown className="size-4" />
              </Button>
            </Div>
          </Div>
        ))}
      </Div>
    </CrmFormPage>
  );
}
