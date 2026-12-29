"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Activity } from "next-vibe/ui/components/icons/Activity";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { FOLLOW_END } from "./cursor";
import type definition from "./definition";
import type { AgentFollowRequest, AgentFollowResponse } from "./definition";

type AgentEvent = AgentFollowResponse["events"][number];

const POLL_MS = 2000;

export function FollowWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const platform = useWidgetPlatform();
  const isMcp = useIsMcp();
  const disabled = useWidgetDisabled();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (!responseOnly && !disabled && !isMcp && !isCliPlatform(platform)) {
    return <LiveEvents field={field} />;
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
      <EventList events={value?.events ?? []} />
      {value && (
        <Span className="text-muted-foreground">
          {`${t("follow.nextCursor")}: ${value.nextCursor}`}
          {value.hasMore && ` · ${t("follow.more")}`}
        </Span>
      )}
    </Div>
  );
}

function EventList({ events }: { events: AgentEvent[] }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  return (
    <>
      {events.map((event) => (
        <Div key={event.cursor} className="flex flex-col gap-1">
          <Span className="font-semibold [overflow-wrap:anywhere]">
            {`${event.name === event.threadId ? event.title : event.name} · ${t(event.type)}`}
          </Span>
          <Span className="text-muted-foreground">
            {formatTimestamp(`${event.at}Z`, locale)}
          </Span>
          {event.text && (
            <Span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              {event.text}
            </Span>
          )}
        </Div>
      ))}
    </>
  );
}

/** A message that is written again, for its result or its search data, is no news. */
function withNewEvents(shown: AgentEvent[], read: AgentEvent[]): AgentEvent[] {
  const keyOf = ({ cursor, type }: AgentEvent): string =>
    `${cursor.split("_")[1] ?? ""}:${type}`;
  const known = new Set(shown.map(keyOf));
  const added = read.filter((event) => !known.has(keyOf(event)));
  return added.length > 0 ? [...shown, ...added] : shown;
}

/** The page: opens at the newest events and stays there while new ones arrive. */
function LiveEvents({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const [request, setRequest] = useState<AgentFollowRequest>(() => ({
    name: form.getValues("name") || undefined,
    since: form.getValues("since") || undefined,
  }));
  const [events, setEvents] = useState<AgentEvent[]>();
  const [earlier, setEarlier] = useState<string>();
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [error, setError] = useState<string>();

  const read = async (
    data: AgentFollowRequest,
  ): ReturnType<typeof apiClient.mutate<typeof definition.POST>> => {
    const { default: endpoints } = await import("./definition");
    return apiClient.mutate(
      endpoints.POST,
      logger,
      user,
      data,
      undefined,
      locale,
    );
  };

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cursor = request.since;
    const next = async (): Promise<void> => {
      const result = await read(
        cursor === undefined
          ? { name: request.name, before: FOLLOW_END }
          : { name: request.name, since: cursor },
      );
      if (!active) {
        return;
      }
      setError(result.success ? undefined : result.message);
      if (result.success) {
        if (cursor === undefined) {
          setEarlier(result.data.earlierCursor);
        }
        cursor = result.data.nextCursor;
        setEvents((shown = []) => withNewEvents(shown, result.data.events));
      }
      timer = setTimeout(
        () => void next(),
        result.success && result.data.hasMore ? 0 : POLL_MS,
      );
    };
    void next();
    return (): void => {
      active = false;
      clearTimeout(timer);
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- a new request starts a new feed, nothing else does
  }, [request]);

  const follow = async (): Promise<void> => {
    if (await form.trigger()) {
      setEvents(undefined);
      setEarlier(undefined);
      setRequest({
        name: form.getValues("name") || undefined,
        since: form.getValues("since") || undefined,
      });
    }
  };

  const showEarlier = async (): Promise<void> => {
    setLoadingEarlier(true);
    const result = await read({ name: request.name, before: earlier });
    setLoadingEarlier(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setEarlier(result.data.earlierCursor);
    setEvents((shown = []) => [...result.data.events, ...shown]);
  };

  return (
    <Div className="flex flex-col gap-3 p-4">
      <TextFieldWidget fieldName="name" field={field.children.name} />
      <TextFieldWidget fieldName="since" field={field.children.since} />
      <Button type="button" className="gap-2" onClick={() => void follow()}>
        <Activity className="h-4 w-4" />
        {t("follow.events")}
      </Button>
      {error && (
        <Span className="text-destructive [overflow-wrap:anywhere]">
          {error}
        </Span>
      )}
      {events?.length === 0 && (
        <Span className="text-muted-foreground">{t("follow.noEvents")}</Span>
      )}
      {/* Reversed, so the browser itself holds the view at the end, which has
          to fit on the screen below the form. */}
      <Div className="flex max-h-[max(16rem,calc(100dvh-26rem))] flex-col-reverse overflow-y-auto">
        <Div className="flex flex-col gap-3">
          {earlier && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-center"
              disabled={loadingEarlier}
              onClick={() => void showEarlier()}
            >
              {t("follow.showEarlier")}
            </Button>
          )}
          <EventList events={events ?? []} />
        </Div>
      </Div>
    </Div>
  );
}

FollowWidget.cliWidget = true;
