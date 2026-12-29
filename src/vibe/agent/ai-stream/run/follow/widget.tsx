"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function FollowWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <Div className="flex flex-col gap-3 p-4">
      {!responseOnly && (
        <>
          <FormAlertWidget field={{}} />
          <TextFieldWidget fieldName="name" field={field.children.name} />
          <TextFieldWidget fieldName="since" field={field.children.since} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "follow.events", icon: "activity" }}
          />
        </>
      )}
      {value?.events.map((event) => (
        <Div key={event.cursor} className="flex flex-col gap-1">
          <Span className="font-semibold">
            {`${event.name === event.threadId ? event.title : event.name} · ${t(event.type)}`}
          </Span>
          <Span className="text-muted-foreground">
            {formatTimestamp(`${event.at}Z`, locale)}
          </Span>
          {event.text && (
            <Span className="whitespace-pre-wrap">{event.text}</Span>
          )}
        </Div>
      ))}
      {value && (
        <Span className="text-muted-foreground">
          {`${t("follow.nextCursor")}: ${value.nextCursor}`}
          {value.hasMore && ` · ${t("follow.more")}`}
        </Span>
      )}
    </Div>
  );
}

FollowWidget.cliWidget = true;
