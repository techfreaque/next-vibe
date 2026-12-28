"use client";

import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ListWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const platform = useWidgetPlatform();
  const disabled = useWidgetDisabled();
  const submitting = useWidgetIsSubmitting();
  const canBrowse =
    !!onSubmit &&
    !disabled &&
    !responseOnly &&
    !isCliPlatform(platform) &&
    platform !== Platform.MCP;
  const showingDetails =
    value?.tail !== undefined || !!value?.lastMessage || !!value?.lastError;
  const browse = (name: string | undefined): void => {
    form.setValue("name", name);
    onSubmit?.();
  };
  return (
    <Div className="flex flex-col gap-4 p-4">
      {!responseOnly && (
        <>
          <FormAlertWidget field={{}} />
          <TextFieldWidget fieldName="name" field={field.children.name} />
          <NumberFieldWidget fieldName="lines" field={field.children.lines} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "codingAgent.list.post.titleShort", icon: "list" }}
          />
          {canBrowse && showingDetails && (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => browse(undefined)}
            >
              {t("codingAgent.list.post.fields.agents.label")}
            </Button>
          )}
        </>
      )}
      {value?.agents.length === 0 && (
        <Span>{t("codingAgent.list.post.fields.noAgents.label")}</Span>
      )}
      {value?.agents.map((agent) => {
        const label = t("codingAgent.list.post.fields.summary", {
          name: agent.name,
          provider: t(agent.provider),
          status: t(agent.status),
        });
        return (
          <Div key={agent.name} className="flex flex-col gap-1">
            {canBrowse && !showingDetails ? (
              <Button
                type="button"
                variant="ghost"
                className="h-auto min-h-10 justify-start whitespace-normal text-start font-semibold [overflow-wrap:anywhere]"
                disabled={submitting}
                onClick={() => browse(agent.name)}
              >
                {label}
              </Button>
            ) : (
              <Span className="font-semibold">{label}</Span>
            )}
            {agent.cwd && (
              <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                {agent.cwd}
              </Span>
            )}
            {agent.threadId && (
              <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                {agent.threadId}
              </Span>
            )}
          </Div>
        );
      })}
      {value?.lastError && (
        <Div className="flex flex-col gap-1">
          <Span className="font-semibold">
            {t("codingAgent.list.post.fields.lastError.label")}
          </Span>
          <Span className="text-destructive [overflow-wrap:anywhere]">
            {value.lastError}
          </Span>
        </Div>
      )}
      {value?.lastMessage && (
        <Div className="flex flex-col gap-1">
          <Span className="font-semibold">
            {t("codingAgent.list.post.fields.lastMessage.label")}
          </Span>
          <Span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {value.lastMessage}
          </Span>
        </Div>
      )}
      {value?.tail && (
        <Div className="flex flex-col gap-2">
          <Span className="font-semibold">
            {t("codingAgent.list.post.fields.tail.label")}
          </Span>
          <Span className="whitespace-pre-wrap font-mono [overflow-wrap:anywhere]">
            {value.tail}
          </Span>
        </Div>
      )}
    </Div>
  );
}

ListWidget.cliWidget = true as const;
