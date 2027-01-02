"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import {
  RecordChatter,
  type RecordChatterEvent,
  type RecordChatterPlanned,
} from "next-vibe/unified-ui/templates/record/chatter";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
  RecordSmartButtons,
} from "next-vibe/unified-ui/templates/record/form-view";
import { RecordNextStep } from "next-vibe/unified-ui/templates/record/next-step";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useState } from "react";

import { ContactTicketActivity } from "@/contact/tickets/admin/list/widget";
import { supportTicketEvents } from "@/crm/activity/shared/support-ticket-events";
import { EstimateStatus } from "@/payment/enum";
import { SaleStepKind } from "@/sales/enum";
import { SaleTrail } from "@/sales/trail/widget";

import { CrmActivityKind, OpportunityStatus } from "../../../enum";
import { refreshCrm } from "../../../shared/refresh";
import { opportunityTone } from "../../shared/status";
import type definition from "./definition";

export function CrmOpportunityGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();
  const [pendingStage, setPendingStage] = useState<string | undefined>();
  const [moveError, setMoveError] = useState<string | undefined>();
  const [doneId, setDoneId] = useState<string | undefined>();

  if (!data?.id) {
    return (
      <Div className="flex w-full max-w-2xl flex-col gap-4">
        <EntityPickerFieldWidget
          fieldName="opportunityId"
          field={field.children.opportunityId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "opportunityGet.widget.select" }}
        />
      </Div>
    );
  }

  const opportunityId = data.id;
  const isOpen = data.status === OpportunityStatus.OPEN;
  const canWrite = interactive && data.canWrite;
  const money = (amount: number | null): string | null =>
    amount === null ? null : formatMoney(amount, data.currency, locale);
  const actionOptions = {
    urlPathParams: { opportunityId },
    renderInModal: true,
    popNavigationOnSuccess: 1,
  };
  const markWon = (): void => {
    void import("../won/definition").then((def) =>
      navigation.push(def.default.POST, actionOptions),
    );
  };
  const markLost = (): void => {
    void import("../lost/definition").then((def) =>
      navigation.push(def.default.POST, actionOptions),
    );
  };
  const reopen = (): void => {
    void import("../reopen/definition").then((def) =>
      navigation.push(def.default.POST, actionOptions),
    );
  };
  // The full quote form with everything the deal already knows; saving it
  // opens the quote.
  const createQuote = (): void => {
    void import("@/payment/estimate/create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: {
          companyId: data.companyId,
          opportunityId,
          partnerId: data.partnerId ?? undefined,
          customerName: data.partnerId
            ? undefined
            : (data.customer ?? undefined),
          customerEmail: data.partnerId ? undefined : (data.email ?? undefined),
          title: data.title,
          currency: CurrenciesArr.find((code) => code === data.currency),
        },
      }),
    );
  };
  const edit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { opportunityId },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const scheduleActivity = (): void => {
    void import("../../../activity/create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: { opportunityId },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const recordCall = (completedActivityId?: string): void => {
    void import("../../../activity/create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: {
          opportunityId,
          completedActivityId,
          completedCallNote: "",
          kind: CrmActivityKind.CALL,
          summary: data.title,
        },
      }),
    );
  };
  const openQuote = (): void => {
    const estimateId = data.estimate?.id;
    if (!estimateId) {
      return;
    }
    void import("@/payment/estimate/[estimateId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { estimateId } }),
    );
  };
  const move = (stageId: string): void => {
    setMoveError(undefined);
    setPendingStage(stageId);
    void import("../move/definition")
      .then((def) =>
        apiClient.mutate(
          def.default.POST,
          logger,
          user,
          { stageId, probability: undefined },
          { opportunityId },
          locale,
        ),
      )
      .then(async (result) => {
        if (!result.success) {
          setMoveError(result.message);
        }
        await refreshCrm(logger, opportunityId);
        await read?.refetch?.();
        setPendingStage(undefined);
        return undefined;
      });
  };
  const markDone = (activityId: string): void => {
    setDoneId(activityId);
    void import("../../../activity/[activityId]/done/definition")
      .then((def) =>
        apiClient.mutate(
          def.default.POST,
          logger,
          user,
          undefined,
          { activityId },
          locale,
        ),
      )
      .then(async () => {
        await refreshCrm(logger, opportunityId);
        await read?.refetch?.();
        setDoneId(undefined);
        return undefined;
      });
  };

  const nextCall = data.activities.find(
    (activity) =>
      activity.kind === CrmActivityKind.CALL &&
      activity.doneAt === null &&
      activity.dueDate !== null,
  );
  const nextCallDate = nextCall?.dueDate;
  const needsFollowUp = isOpen && nextCall === undefined;
  const next =
    !canWrite || data.status === OpportunityStatus.LOST
      ? undefined
      : !data.estimate
        ? {
            detail: t("opportunityGet.widget.nextQuote"),
            label: t("opportunityGet.widget.createQuote"),
            onClick: createQuote,
          }
        : data.estimate.status === EstimateStatus.DRAFT ||
            data.estimate.status === EstimateStatus.SENT
          ? {
              detail:
                data.estimate.status === EstimateStatus.DRAFT
                  ? t("opportunityGet.widget.nextSend")
                  : t("opportunityGet.widget.nextAnswer"),
              label: t("opportunityGet.widget.openQuote"),
              onClick: openQuote,
            }
          : undefined;

  const quoteAction = next ? (
    <Button type="button" size="sm" variant="outline" onClick={next.onClick}>
      {next.label}
    </Button>
  ) : null;
  const buttons: ReactNode = canWrite ? (
    <>
      {isOpen && (
        <>
          {needsFollowUp && (
            <Button type="button" size="sm" onClick={scheduleActivity}>
              {t("inquiry.scheduleCall")}
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={needsFollowUp ? "outline" : "default"}
            onClick={() => {
              const today = new Date().toISOString().slice(0, 10);
              recordCall(
                nextCall?.overdue || nextCallDate === today
                  ? nextCall?.id
                  : undefined,
              );
            }}
          >
            {t("inquiry.recordCall")}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={markWon}>
            {t("opportunityGet.widget.markWon")}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={markLost}>
            {t("opportunityGet.widget.markLost")}
          </Button>
        </>
      )}
      {!isOpen && (
        <Button type="button" size="sm" variant="outline" onClick={reopen}>
          {t("opportunityGet.widget.reopen")}
        </Button>
      )}
      <Button type="button" size="sm" variant="ghost" onClick={edit}>
        {t("opportunityGet.widget.edit")}
      </Button>
      {nextCallDate && quoteAction}
    </>
  ) : null;

  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={data.stages.map((stage) => ({
        value: stage.id,
        label: stage.name,
      }))}
      value={data.stageId}
      onSelect={
        canWrite && data.status !== OpportunityStatus.LOST ? move : undefined
      }
      pendingValue={pendingStage}
      error={moveError !== undefined}
      errorMessage={moveError}
    />
  );

  const planned: RecordChatterPlanned[] = data.activities
    .filter((activity) => activity.doneAt === null)
    .map((activity) => ({
      id: activity.id,
      label: `${t(activity.kind)}: ${activity.summary}`,
      detail: [
        activity.dueDate ? formatDocDate(activity.dueDate, locale) : null,
        activity.overdue ? t("opportunityGet.widget.overdue") : null,
        activity.assignedName,
        activity.note,
      ]
        .filter(Boolean)
        .join(" · "),
      action: canWrite ? (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void import("../../../activity/[activityId]/update/definition").then(
                ({ default: endpoint }) =>
                  navigation.push(endpoint.PATCH, {
                    urlPathParams: { activityId: activity.id },
                    renderInModal: true,
                    popNavigationOnSuccess: 1,
                  }),
              );
            }}
          >
            {t("activityUpdate.titleShort")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="self-start"
            disabled={doneId === activity.id}
            onClick={() => markDone(activity.id)}
          >
            {t("opportunityGet.widget.markDone")}
          </Button>
        </Div>
      ) : undefined,
    }));
  const events: RecordChatterEvent[] = [
    ...supportTicketEvents(data.supportTickets ?? [], locale),
    ...data.activities.flatMap((activity) =>
      activity.doneAt
        ? [
            {
              id: activity.id,
              date: new Date(activity.doneAt),
              label:
                activity.kind === CrmActivityKind.CALL
                  ? t("inquiry.callSaved")
                  : `${t(activity.kind)}: ${activity.summary}`,
              detail:
                activity.kind === CrmActivityKind.CALL &&
                activity.summary !== t("inquiry.nextCall") &&
                activity.summary !== data.title
                  ? [activity.note, activity.summary]
                      .filter(Boolean)
                      .join(" · ")
                  : (activity.note ?? undefined),
              tone: "success" as const,
            },
          ]
        : [],
    ),
    {
      id: "created",
      date: new Date(data.createdAt),
      label: t("opportunityCreate.success.title"),
    },
    ...(data.wonAt
      ? [
          {
            id: "won",
            date: new Date(data.wonAt),
            label: t("opportunityWon.success.title"),
            tone: "success" as const,
          },
        ]
      : []),
    ...(data.lostAt
      ? [
          {
            id: "lost",
            date: new Date(data.lostAt),
            label: t("opportunityLost.success.title"),
            detail: data.lostReason ?? undefined,
            tone: "danger" as const,
          },
        ]
      : []),
  ];
  const chatter = (
    <Div className="flex min-w-0 flex-col gap-2">
      {canWrite && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="self-start"
          onClick={scheduleActivity}
        >
          {t("opportunityGet.widget.scheduleActivity")}
        </Button>
      )}
      {data.partnerId && (
        <ContactTicketActivity
          key={data.partnerId}
          partnerId={data.partnerId}
        />
      )}
      <RecordChatter
        locale={locale}
        title={t("opportunityGet.widget.activities")}
        planned={planned}
        events={events}
        empty={
          <Span className="text-sm text-muted-foreground">
            {t("opportunityGet.widget.noActivities")}
          </Span>
        }
      />
    </Div>
  );

  const sheet = (
    <Div className="@container flex min-w-0 flex-col gap-4">
      {(nextCallDate || next) && (
        <RecordNextStep
          locale={locale}
          detail={
            nextCallDate
              ? t("inquiry.callDate", {
                  date: formatDocDate(nextCallDate, locale),
                })
              : next?.detail
          }
          action={nextCallDate ? null : quoteAction}
        />
      )}
      <SaleTrail recordType={SaleStepKind.DEAL} recordId={data.id} />
      <RecordSheet>
        <RecordSheetTitle
          title={data.title}
          subtitle={data.customer ?? undefined}
          badges={
            <StatusPill
              status={data.status}
              variant={opportunityTone(data.status)}
              label={t(data.status)}
            />
          }
          smartButtons={
            <RecordSmartButtons
              locale={locale}
              items={[
                {
                  id: "quote",
                  label: t("opportunityGet.widget.quote"),
                  value: data.estimate
                    ? data.estimate.estimateNumber
                    : t("opportunityGet.widget.noValue"),
                  icon: <FileText />,
                  onClick: data.estimate && interactive ? openQuote : undefined,
                },
              ]}
            />
          }
        />
        <RecordFieldGroups>
          <RecordFieldGroup
            title={t("opportunityGet.widget.deal")}
            empty={t("opportunityGet.widget.noValue")}
            fields={[
              {
                id: "revenue",
                label: t("response.expectedRevenue"),
                value: money(data.expectedRevenue),
              },
              {
                id: "weighted",
                label: t("response.weightedRevenue"),
                value: money(data.weightedRevenue),
              },
              {
                id: "probability",
                label: t("response.probability"),
                value: `${data.probability} %`,
              },
              {
                id: "close",
                label: t("response.expectedCloseDate"),
                value: data.expectedCloseDate
                  ? formatDocDate(data.expectedCloseDate, locale)
                  : null,
              },
              {
                id: "owner",
                label: t("response.ownerName"),
                value: data.ownerName,
              },
              {
                id: "source",
                label: t("response.source"),
                value: data.source,
              },
              {
                id: "tags",
                label: t("response.tags"),
                value: data.tags.length ? data.tags.join(", ") : null,
              },
              ...(data.lostReason
                ? [
                    {
                      id: "lostReason",
                      label: t("response.lostReason"),
                      value: data.lostReason,
                    },
                  ]
                : []),
            ]}
          />
          <RecordFieldGroup
            title={t("opportunityGet.widget.customer")}
            empty={t("opportunityGet.widget.noValue")}
            fields={[
              {
                id: "company",
                label: t("response.companyName"),
                value: data.companyName,
              },
              {
                id: "contact",
                label: t("response.contactName"),
                value: data.contactName,
              },
              { id: "email", label: t("response.email"), value: data.email },
              { id: "phone", label: t("response.phone"), value: data.phone },
            ]}
          />
        </RecordFieldGroups>
        {data.description ? (
          <Span className="border-t pt-2 text-sm whitespace-pre-line text-muted-foreground">
            {data.description}
          </Span>
        ) : null}
      </RecordSheet>
    </Div>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.title}
        buttons={buttons}
        statusbar={statusbar}
        chatter={chatter}
      >
        {sheet}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="gap-3">
      {isInteractive && navigation.canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => navigation.pop()}
        >
          {t("widget.back")}
        </Button>
      )}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {sheet}
      {chatter}
    </WidgetShell>
  );
}
