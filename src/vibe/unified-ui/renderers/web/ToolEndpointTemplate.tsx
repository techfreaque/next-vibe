"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Div } from "next-vibe/ui/components/div";
import type { ContextType, JSX, ReactNode } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { Methods } from "../../../core/definition/enums";
import type { UiKind } from "../../../core/definition/ui-metadata";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import type { WidgetData } from "../../../core/utils/json";
import { resolveUiMeta } from "../../../help-tool/ui-meta";
import {
  type AdminRecordContext,
  isOnDemandRead,
} from "../../_shared/admin-record-context";
import { formPageTitle } from "../../_shared/form-page-title";
import { usePickerCallback } from "../../_shared/picker-context";
import {
  type ToolPageWidth,
  useToolPageFrame,
} from "../../templates/control-panel/context";
import {
  ToolPageCaption,
  ToolPageFrame,
} from "../../templates/control-panel/frame";
import { ToolPageFrameReset } from "../../templates/control-panel/frame-reset";
import { endpointTemplates } from "../../templates/registry";
import {
  needsEndpointArgument,
  readLegacyQueueFacts,
} from "../../templates/states/legacy-facts";
import {
  readCollectionFacts,
  readSenseFreshness,
  resolveToolPageState,
} from "../../templates/states/model";
import { ToolReadCaption } from "../../templates/states/read-caption";
import {
  ToolReadCaptionContext,
  type ToolReadCaptionData,
} from "../../templates/states/read-caption-context";
import {
  hasInlineReadScope,
  readToolScope,
} from "../../templates/states/read-scope";
import { ToolPageStateView } from "../../templates/states/view";
import type { ResolvedReadOperation } from "./EndpointsPage";

export interface ToolEndpointTemplateProps {
  endpoint: CreateApiEndpointAny;
  locale: CountryLanguage;
  response?: ResponseType<WidgetData>;
  data: WidgetData;
  pathParams: WidgetData;
  initialRequest: WidgetData;
  values: WidgetData;
  read?: ResolvedReadOperation;
  resourceCanvas?: boolean;
  admin: NonNullable<ContextType<typeof AdminRecordContext>>;
  children: ReactNode;
}

// Collections, records and actions render a full-width control panel and
// size their own sheet; reports and dashboards keep a reading width.
// One page frame for every kind: records and actions sit on a centred
// sheet, lists, boards, reports and dashboards use the full width.
const pageWidths = {
  action: "sheet",
  collection: "full",
  dashboard: "full",
  record: "sheet",
  report: "full",
} satisfies Record<UiKind, ToolPageWidth>;

export function ToolEndpointTemplate({
  endpoint,
  locale,
  response,
  data,
  pathParams,
  initialRequest,
  values,
  read,
  resourceCanvas,
  admin,
  children,
}: ToolEndpointTemplateProps): JSX.Element {
  const queryClient = useQueryClient();
  const parentFrame = useToolPageFrame();
  const pickerMode = usePickerCallback() !== undefined;
  const toolCompanyId = useToolCompanyId();
  const workspace = useWorkspaceCompany();
  const ui = resolveUiMeta(endpoint);
  const Template = endpointTemplates[ui.kind];
  const readFailed = read?.status === "error";
  const showCache =
    readFailed && read.isCachedData && response?.success === true;
  const displayedData = read?.response?.success === true;
  const currentData = displayedData && !read.isLoadingFresh;
  const updatedAt =
    currentData && "cacheKey" in read && typeof read.cacheKey === "string"
      ? queryClient.getQueryState([read.cacheKey])?.dataUpdatedAt || undefined
      : undefined;
  const empty =
    !resourceCanvas && displayedData
      ? (readLegacyQueueFacts(endpoint.path, initialRequest, data) ??
        (ui.kind === "collection" ? readCollectionFacts(data) : undefined))
      : undefined;
  // The person starts this read from a form (export, search). The form shows
  // its progress and refusal itself; a page state would take the form away.
  const readOnDemand = isOnDemandRead(endpoint);
  const refreshing = !readOnDemand && read?.isFetching && displayedData;
  const state = resolveToolPageState({
    // The page state describes the record read. A failed action still
    // belongs to its form, so the user can see the refusal and correct it.
    response:
      readOnDemand && read?.response?.success === false
        ? undefined
        : read?.response,
    missingArgument:
      response?.success !== true &&
      needsEndpointArgument(endpoint, pathParams, values),
    pending: !readOnDemand && read?.isFetching && !displayedData,
    allowReadRetry:
      read !== undefined &&
      !readOnDemand &&
      !(ui.readError === "widget" && read.response?.success === false),
    readFailed,
    hasCachedData: showCache,
    cachedAt: showCache ? updatedAt : undefined,
    empty,
    sources: displayedData ? readSenseFreshness(data) : [],
  });
  const actions = {
    back: (state.kind === "unavailable" && state.recordMissing
      ? admin.recordBack(endpoint)
      : undefined) ?? { label: admin.browseLabel, onClick: admin.browse },
    retry: read ? (): void => void read.refetch() : undefined,
  };
  const endpointTranslator = endpoint.scopedTranslation.scopedT(locale);
  // The outermost tool page owns the frame; nested template pages render inline.
  const framed = (page: JSX.Element): JSX.Element =>
    parentFrame || pickerMode ? (
      <ToolPageFrameReset>{page}</ToolPageFrameReset>
    ) : (
      <ToolPageFrame
        locale={locale}
        title={
          formPageTitle(endpoint, locale) ??
          endpointTranslator.t(endpoint.titleShort ?? endpoint.title)
        }
        width={pageWidths[ui.canvas === "workspace" ? "collection" : ui.kind]}
        record={ui.kind === "record"}
      >
        {page}
      </ToolPageFrame>
    );
  if (state.kind === "unavailable") {
    return framed(
      <ToolPageStateView
        state={state}
        kind={ui.kind}
        title=""
        locale={locale}
        actions={actions}
      />,
    );
  }
  const content = (
    <Template
      endpoint={endpoint}
      ui={ui}
      locale={locale}
      state={state}
      refreshing={refreshing}
      actions={actions}
      data={data}
      pickerMode={pickerMode}
    >
      {children}
    </Template>
  );
  if (pickerMode) {
    return framed(content);
  }
  const scope = displayedData ? readToolScope(endpoint.path, data) : {};
  const boundCompany =
    ui.scope === "company" && toolCompanyId
      ? workspace?.companies.find(({ id }) => id === toolCompanyId)?.name
      : undefined;
  const caption: ToolReadCaptionData = {
    scope: { ...scope, company: scope.company ?? boundCompany },
    kind: ui.kind,
    scopeKind: ui.scope,
    basis: displayedData
      ? "read"
      : endpoint.method === Methods.GET
        ? "unread"
        : response?.success === true
          ? "action-result"
          : "draft",
    locale,
    updatedAt,
  };
  const inlineScope =
    ui.kind === "action" ||
    ui.kind === "collection" ||
    ui.kind === "record" ||
    (displayedData && hasInlineReadScope(endpoint.path));
  return framed(
    <Div className="flex w-full min-w-0 flex-1 flex-col">
      <ToolReadCaptionContext.Provider value={caption}>
        {!inlineScope && (
          // Scope and freshness of reports and dashboards: under the title.
          <ToolPageCaption>
            <ToolReadCaption />
          </ToolPageCaption>
        )}
        {content}
      </ToolReadCaptionContext.Provider>
    </Div>,
  );
}
