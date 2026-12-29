"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useId, useRef, useState } from "react";

import type definition from "./definition";

export function SystemMailInboxContainer({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const { children } = field;
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const read = useWidgetEndpointMutations()?.read;
  const saveDirectoryHistory = useDirectoryHistory(
    "system-mail-inbox",
    form.getValues,
  );
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const browsing = interactive && !responseOnly;
  const searchId = useId();
  const search = form?.watch("search") ?? "";
  const folder = form?.watch("folder");
  const unreadOnly = form?.watch("unreadOnly");
  const before = form?.watch("beforeUid");
  const last = useRef({ search, folder, unreadOnly });
  const [cursors, setCursors] = useState<(number | undefined)[]>([]);
  useEffect(() => {
    const current = last.current;
    if (
      search !== current.search ||
      folder !== current.folder ||
      unreadOnly !== current.unreadOnly
    ) {
      last.current = { search, folder, unreadOnly };
      setCursors([]);
      form.setValue("beforeUid", undefined, { shouldDirty: true });
    }
  }, [folder, form, search, unreadOnly]);

  function openMessage(uid: number, uidValidity: number): void {
    void import("../message/definition").then(({ default: message }) => {
      saveDirectoryHistory();
      return navigation.push(message.GET, {
        data: { messageUid: uid, uidValidity, folder: data?.selectedFolder },
      });
    });
  }

  return (
    <WidgetShell className="gap-4">
      {data && (
        <WidgetHeader
          title={data.address}
          actions={
            browsing && (
              <SubmitButtonWidget<typeof definition.GET>
                field={{
                  text: "inbox.widget.submit",
                  loadingText: "inbox.widget.submitting",
                  icon: "refresh-cw",
                  variant: "ghost",
                  size: "sm",
                }}
              />
            )
          }
        />
      )}
      {browsing && (
        <>
          <Div className="grid items-end gap-3 @2xl:grid-cols-[minmax(12rem,2fr)_minmax(10rem,1fr)_auto]">
            <Div className="flex flex-col gap-1">
              <Label htmlFor={searchId}>{t("inbox.widget.search")}</Label>
              <Input
                id={searchId}
                value={search}
                onChangeText={(text) =>
                  form.setValue("search", text, { shouldDirty: true })
                }
                maxLength={200}
              />
            </Div>
            <SelectFieldWidget fieldName="folder" field={children.folder} />
            <BooleanFieldWidget
              fieldName="unreadOnly"
              field={children.unreadOnly}
            />
          </Div>
          <FormAlertWidget field={{}} />
        </>
      )}
      {read?.isLoading && !data && <LoadingBlock />}
      {data && data.messages.length === 0 && (
        <EmptyBlock
          icon={<Mail className="size-6" />}
          title={t("inbox.widget.empty")}
          message={
            search.trim() || unreadOnly
              ? undefined
              : t("inbox.widget.emptyDescription")
          }
          action={
            browsing && (search.trim() || unreadOnly)
              ? {
                  label: t("inbox.widget.clearFilters"),
                  onClick: () => {
                    form.setValue("search", "", { shouldDirty: true });
                    form.setValue("unreadOnly", false, { shouldDirty: true });
                  },
                }
              : undefined
          }
        />
      )}
      {data && data.messages.length > 0 && (
        <Div className="flex flex-col divide-y overflow-hidden rounded-lg border">
          {data.messages.map((message) => (
            <ListItem
              key={message.uid}
              title={message.subject || t("inbox.widget.noSubject")}
              subtitle={
                message.forwardedFrom
                  ? t("inbox.response.messages.forwardedFrom", {
                      sender: message.forwardedFrom,
                    })
                  : message.from
              }
              badges={
                <>
                  {message.answered && (
                    <StatusPill
                      status="answered"
                      variant="success"
                      label={t("replyProtection.answered")}
                    />
                  )}
                  {message.unread && (
                    <StatusPill
                      status="unread"
                      variant="info"
                      label={t("inbox.widget.unread")}
                    />
                  )}
                </>
              }
              meta={[formatTimestamp(message.date, locale), message.snippet]
                .filter(Boolean)
                .join(" · ")}
              onClick={
                browsing
                  ? () => openMessage(message.uid, data.uidValidity)
                  : undefined
              }
            />
          ))}
        </Div>
      )}
      {browsing && (cursors.length > 0 || data?.nextBeforeUid) && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={cursors.length === 0}
            onClick={() => {
              form.setValue("beforeUid", cursors.at(-1), { shouldDirty: true });
              setCursors((pages) => pages.slice(0, -1));
            }}
          >
            {t("inbox.widget.previousPage")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!data?.nextBeforeUid}
            onClick={() => {
              form.setValue("beforeUid", data?.nextBeforeUid, {
                shouldDirty: true,
              });
              setCursors((pages) => [
                ...pages,
                typeof before === "number" ? before : undefined,
              ]);
            }}
          >
            {t("inbox.widget.nextPage")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
