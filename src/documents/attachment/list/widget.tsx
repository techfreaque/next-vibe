"use client";

import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import {
  ControlPanelNewButton,
  ControlPanelPager,
} from "next-vibe/unified-ui/templates/control-panel";
import type { JSX, ReactNode } from "react";

import { archiveRoles } from "@/finance/document-archive/fields";
import { scopedTranslation as archiveTranslation } from "@/finance/document-archive/i18n";

import { AttachmentRecordType, AttachmentRecordTypeDB } from "../../enum";
import { ATTACHMENT_PAGE_SIZE, formatFileSize } from "../shared/limits";
import {
  AttachmentRecordLink,
  openAttachmentCustomerForm,
} from "../shared/record-link";
import type { AttachmentRecordTypeKey } from "../shared/record-resolver";
import { useCopyAttachmentAddress } from "../shared/share-attachment";
import { ATTACHMENTS_ALIAS } from "./constants";
import definition, { type AttachmentListItem } from "./definition";

export function AttachmentCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const copyAddress = useCopyAttachmentAddress();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const companyId = data?.selectedCompanyId;
  const { t: archiveT } = archiveTranslation.scopedT(locale);
  const canOpenArchive =
    interactive &&
    companyId &&
    permissionsRegistry.validateEndpointAccess(
      { allowedRoles: archiveRoles },
      user,
      platform,
    ).allowed;
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const folder = form.watch("folder");
  const saveDirectoryHistory = useDirectoryHistory(
    ATTACHMENTS_ALIAS,
    form.getValues,
  );
  return (
    <CollectionSlots
      wrapPresetTabs
      rowActions={({ id, deletedAt, recordType, canDelete }) =>
        interactive && typeof id === "string" && !deletedAt
          ? [
              ...(copyAddress
                ? [
                    {
                      id: "copy-address",
                      label: t("filing.copyAddress"),
                      placement: "button" as const,
                      showOnPhone: true as const,
                      run: () => void copyAddress(id),
                    },
                  ]
                : []),
              ...(companyId &&
              recordType === AttachmentRecordType.COMPANY &&
              canDelete === true
                ? [
                    {
                      id: "link-customer",
                      label: t("linkCustomer.title"),
                      placement: "button" as const,
                      showOnPhone: true as const,
                      run: () =>
                        openAttachmentCustomerForm(navigation, companyId, id),
                    },
                  ]
                : []),
            ]
          : []
      }
      buttons={
        <>
          {interactive && data?.canWrite && companyId && (
            <ControlPanelNewButton
              locale={locale}
              label={t("list.widget.upload")}
              onClick={() => {
                void import("../upload/definition").then(
                  ({ default: endpoint }) => {
                    saveDirectoryHistory();
                    return navigation.push(endpoint.POST, {
                      data: {
                        companyId,
                        folder,
                        recordType: AttachmentRecordType.COMPANY,
                      },
                    });
                  },
                );
              }}
            />
          )}
          {canOpenArchive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() =>
                void import("@/finance/document-archive/definition").then(
                  ({ default: endpoint }) =>
                    navigation.push(endpoint.GET, { data: { companyId } }),
                )
              }
            >
              {archiveT("list.title")}
            </Button>
          )}
        </>
      }
      renderCell={(column, value, row) => {
        if (column === "folder" && typeof value === "string" && interactive) {
          return (
            <Button
              type="button"
              variant="link"
              className="h-auto min-w-0 max-w-full justify-start whitespace-normal p-0 text-start wrap-anywhere"
              onClick={(event) => {
                event?.stopPropagation();
                form.setValue("folder", value, { shouldDirty: true });
                form.setValue("page", 1, { shouldDirty: true });
                onSubmit?.();
              }}
            >
              {value}
            </Button>
          );
        }
        if (column === "length" && typeof value === "number") {
          return (
            <Span className="tabular-nums">
              {formatFileSize(value, locale)}
            </Span>
          );
        }
        if (
          column === "recordLabel" &&
          typeof value === "string" &&
          typeof row.recordId === "string" &&
          typeof row.recordType === "string"
        ) {
          return (
            <AttachmentRecordLink
              recordId={row.recordId}
              recordType={row.recordType}
              label={value}
            />
          );
        }
        return undefined;
      }}
    >
      {children}
    </CollectionSlots>
  );
}

export function AttachmentListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const [recordType, recordId, search, tag, folder] = form
    ? form.watch(["recordType", "recordId", "search", "tag", "folder"])
    : [undefined, undefined, undefined, undefined, undefined];
  const recordMode = Boolean(recordId);
  const companyId = data?.selectedCompanyId ?? form?.watch("companyId");
  const filtered = Boolean(
    (!recordMode && recordType) || search?.trim() || tag?.trim() || folder,
  );

  // On a record: attach to that record. In the Documents app: upload and
  // pick the record in the dialog.
  const attach = (): void => {
    if (!companyId || (recordMode && !recordType)) {
      return;
    }
    void import("../upload/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data:
          recordMode && recordType && recordId
            ? { companyId, recordType, recordId }
            : { companyId, folder, recordType: AttachmentRecordType.COMPANY },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const download = (file: AttachmentListItem): void => {
    void import("../[attachmentId]/download/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          urlPathParams: { attachmentId: file.id },
          renderInModal: recordMode,
        }),
    );
  };
  const remove = (file: AttachmentListItem): void => {
    void import("../[attachmentId]/delete/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { attachmentId: file.id },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const fileCell = (file: AttachmentListItem): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      {interactive ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-semibold [overflow-wrap:anywhere]"
          onClick={() => download(file)}
        >
          {file.filename}
        </Button>
      ) : (
        <Span className="font-semibold [overflow-wrap:anywhere]">
          {file.filename}
        </Span>
      )}
      {file.folder && (
        <Span className="text-sm text-muted-foreground wrap-anywhere">
          {t("filing.inFolder", { folder: file.folder })}
        </Span>
      )}
      {file.note ? (
        <Span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {file.note}
        </Span>
      ) : null}
      {file.tags.length > 0 || file.isEvidence || file.deletedAt ? (
        <Div className="flex flex-wrap gap-1">
          {file.isEvidence && (
            <Badge variant="secondary">{t("list.widget.evidence")}</Badge>
          )}
          {file.deletedAt && (
            <Badge variant="destructive">{t("list.widget.deleted")}</Badge>
          )}
          {file.tags.map((value) => (
            <Badge key={value} variant="outline">
              {value}
            </Badge>
          ))}
        </Div>
      ) : null}
    </Div>
  );
  const recordCell = (file: AttachmentListItem): JSX.Element => (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Span className="text-sm text-muted-foreground">
        {t(file.recordType)}
      </Span>
      <AttachmentRecordLink
        recordId={file.recordId}
        recordType={file.recordType}
        label={file.recordLabel}
      />
    </Div>
  );
  const uploadedCell = (file: AttachmentListItem): JSX.Element => (
    <Div className="flex flex-col gap-0.5 text-sm">
      <Span>{formatDocDate(file.createdAt, locale)}</Span>
      {file.uploadedBy ? (
        <Span className="text-muted-foreground">
          {t("list.widget.by", { name: file.uploadedBy })}
        </Span>
      ) : null}
    </Div>
  );
  const actionsCell = (file: AttachmentListItem): JSX.Element | null =>
    interactive ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => download(file)}
        >
          {t("list.widget.download")}
        </Button>
        {file.canDelete && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => remove(file)}
          >
            {t("list.widget.delete")}
          </Button>
        )}
      </Div>
    ) : null;

  const files = data?.attachments ?? [];
  const ready = data !== undefined && !read?.isLoadingFresh;
  const countText = ready
    ? data.total === 1
      ? t("list.widget.countOne")
      : t("list.widget.count", { count: data.total })
    : undefined;
  const title = recordMode ? t("list.widget.panelTitle") : t("list.title");
  const goToPage = (page: number): void => {
    form?.setValue("page", page, { shouldDirty: true });
  };

  const compact = (
    <Div className="divide-y rounded-sm border">
      {files.map((file) => (
        <Div key={file.id} className="flex flex-col gap-1.5 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            {fileCell(file)}
            <Span className="shrink-0 tabular-nums text-muted-foreground">
              {formatFileSize(file.length, locale)}
            </Span>
          </Div>
          {!recordMode && recordCell(file)}
          <Div className="flex flex-wrap items-center justify-between gap-2">
            {uploadedCell(file)}
            {actionsCell(file)}
          </Div>
        </Div>
      ))}
    </Div>
  );

  const rows = files.map((file) => ({
    id: file.id,
    cells: {
      file: fileCell(file),
      record: recordCell(file),
      size: formatFileSize(file.length, locale),
      uploaded: uploadedCell(file),
      actions: actionsCell(file),
    },
  }));

  if (responseOnly) {
    return (
      <WidgetShell layout="compact">
        <Span className="font-semibold">
          {title}
          {countText ? ` (${countText})` : ""}
        </Span>
        {files.map((file) => (
          <Span key={file.id}>
            {`${file.filename} | ${t(file.recordType)} ${file.recordLabel} | ${formatFileSize(file.length, locale)} | ${formatDocDate(file.createdAt, locale)}${file.deletedAt ? ` | ${t("list.widget.deleted")}` : ""} | ${file.id}`}
          </Span>
        ))}
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout={recordMode ? "compact" : "page"}>
      <WidgetHeader
        size={recordMode ? "section" : "page"}
        title={title}
        subtitle={countText}
        backButton={
          !recordMode &&
          interactive &&
          navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="size-4" />
              {t("list.widget.back")}
            </Button>
          )
        }
        actions={
          interactive &&
          data?.canWrite &&
          companyId &&
          // An empty record shows the button in its empty state instead.
          (!recordMode || files.length > 0) && (
            <Button type="button" size="sm" onClick={attach}>
              {recordMode ? t("list.widget.attach") : t("list.widget.upload")}
            </Button>
          )
        }
      />
      {!recordMode && interactive && (
        <Div className="flex flex-wrap items-center gap-1">
          {[undefined, ...AttachmentRecordTypeDB].map(
            (value: AttachmentRecordTypeKey | undefined) => (
              <Button
                type="button"
                key={value ?? "all"}
                aria-pressed={value === recordType}
                variant={value === recordType ? "secondary" : "ghost"}
                size="sm"
                onClick={() =>
                  form?.setValue("recordType", value, { shouldDirty: true })
                }
              >
                {value ? t(value) : t("list.widget.allTypes")}
                {value && data?.countsByType[value]
                  ? ` (${data.countsByType[value]})`
                  : ""}
              </Button>
            ),
          )}
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? {
                  label: t("list.widget.retry"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      ) : !ready ? (
        <LoadingBlock message={t("list.widget.loading")} />
      ) : !data.selectedCompanyId ? (
        <EmptyBlock title={t("list.widget.noCompany")} />
      ) : files.length === 0 ? (
        <EmptyBlock
          title={
            recordMode
              ? t("list.widget.emptyRecord")
              : filtered
                ? t("list.widget.emptyFiltered")
                : t("list.widget.empty")
          }
          action={
            interactive && recordMode && data.canWrite
              ? {
                  label: t("list.widget.attach"),
                  onClick: attach,
                  variant: "outline",
                }
              : interactive && filtered
                ? {
                    label: t("list.widget.clearFilters"),
                    onClick: () => {
                      form?.setValue("recordType", undefined, {
                        shouldDirty: true,
                      });
                      form?.setValue("search", undefined, {
                        shouldDirty: true,
                      });
                      form?.setValue("tag", undefined, { shouldDirty: true });
                      form?.setValue("folder", undefined, {
                        shouldDirty: true,
                      });
                    },
                  }
                : interactive && data.canWrite
                  ? { label: t("list.widget.upload"), onClick: attach }
                  : undefined
          }
        />
      ) : recordMode ? (
        compact
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "file", label: t("list.widget.colFile") },
            { id: "record", label: t("list.widget.colRecord") },
            { id: "size", label: t("list.widget.colSize"), numeric: true },
            { id: "uploaded", label: t("list.widget.colUploaded") },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
        />
      )}
      {interactive && ready && data && files.length > 0 && (
        <ControlPanelPager
          locale={locale}
          paging={data}
          rowCount={files.length}
          onPage={goToPage}
        />
      )}
    </WidgetShell>
  );
}

/**
 * The paperclip panel for a record page: the files attached to one record,
 * with upload, download and delete. Record widgets render it in the form
 * view's chatter slot (or under the sheet). Web and native only: CLI and
 * agent callers reach the files through the `attachments` tool.
 */
export function RecordAttachmentsPanel({
  companyId,
  recordType,
  recordId,
}: {
  companyId: string;
  recordType: AttachmentRecordTypeKey;
  recordId: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  if (responseOnly || isCliPlatform(platform) || isAgentPlatform(platform)) {
    return null;
  }
  return (
    <EndpointsPage
      endpoint={definition}
      locale={locale}
      user={user}
      logger={logger}
      platform={platform}
      endpointOptions={{
        read: {
          initialState: {
            companyId,
            recordType,
            recordId,
            page: 1,
            pageSize: ATTACHMENT_PAGE_SIZE,
          },
        },
      }}
    />
  );
}
