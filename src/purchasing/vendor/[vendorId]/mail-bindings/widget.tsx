"use client";

import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import definition from "./definition";
import type { VendorMailBinding } from "./fields";

function useAddSender(): { label: string; onClick: () => void } {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return {
    label: t("widget.add"),
    onClick: () => {
      if (data?.canWrite) {
        push(definition.POST, {
          urlPathParams: { vendorId: data.selectedVendorId },
          data: { companyId: data.companyId },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        });
      }
    },
  };
}

export function VendorMailBindingControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const main = useAddSender();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={main}
      renderCell={(id, value) => {
        if (id === "autoDraft" && typeof value === "boolean") {
          return t(value ? "widget.automatic" : "widget.reviewFirst");
        }
        if (id === "isActive" && typeof value === "boolean") {
          return (
            <StatusPill
              status={value ? "active" : "inactive"}
              variant={value ? "success" : "muted"}
              label={t(value ? "widget.active" : "widget.inactive")}
            />
          );
        }
        if (id === "recipient" && !value) {
          return t("widget.anyRecipient");
        }
        return typeof value === "string" &&
          (id === "providerSender" || id === "providerSubjectPrefix") ? (
          <Span className="[overflow-wrap:anywhere]">{value}</Span>
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function VendorMailBindingsWidget(): JSX.Element {
  const response = useWidgetResponse();
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const add = useAddSender();

  if (!data) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("widget.panelTitle")} />
        {response?.success === false ? (
          <EmptyBlock
            title={t("widget.loadFailed")}
            message={response.message}
            action={
              read && interactive
                ? {
                    label: t("widget.retry"),
                    onClick: () => void read.refetch(),
                  }
                : undefined
            }
          />
        ) : (
          <LoadingBlock message={t("widget.loading")} />
        )}
      </WidgetShell>
    );
  }

  const canWrite = interactive && data.canWrite;
  function openAction(
    binding: VendorMailBinding,
    action: "PATCH" | "DELETE",
  ): void {
    if (!data?.canWrite) {
      return;
    }
    const urlPathParams = {
      vendorId: data.selectedVendorId,
      bindingId: binding.id,
    };
    void (async (): Promise<void> => {
      const { default: endpoint } = await import("./[bindingId]/definition");
      const options = {
        urlPathParams,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      };
      if (action === "DELETE") {
        push(endpoint.DELETE, options);
      } else {
        push(endpoint.PATCH, {
          ...options,
          data: { ...binding, companyId: data.companyId },
        });
      }
    })();
  }

  const rowActions = (row: VendorMailBinding): JSX.Element => (
    <Div className="flex flex-wrap items-center gap-1">
      {!row.isActive && (
        <StatusPill
          status="inactive"
          variant="muted"
          label={t("widget.inactive")}
        />
      )}
      {canWrite && (
        <>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => openAction(row, "PATCH")}
          >
            {t("widget.edit")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => openAction(row, "DELETE")}
          >
            {t("widget.remove")}
          </Button>
        </>
      )}
    </Div>
  );

  return (
    <>
      {canWrite && (
        <Div className="flex justify-end">
          <Button type="button" onClick={add.onClick}>
            {add.label}
          </Button>
        </Div>
      )}
      <CollectionResult
        title={t("widget.panelTitle")}
        description={t("widget.panelHint")}
        empty={t("widget.empty")}
        emptyHint=""
        rows={data.bindings.map((row) => ({
          id: row.id,
          title: row.sender,
          facts: [
            row.recipient ?? t("widget.anyRecipient"),
            row.debitAccountName,
            t(row.autoDraft ? "widget.automatic" : "widget.reviewFirst"),
            row.costDocument && t(`enums.costDocument.${row.costDocument}`),
            row.providerSender,
            row.providerSubjectPrefix,
          ],
          badges: rowActions(row),
        }))}
      />
    </>
  );
}

/**
 * The mail senders of one vendor, embedded in its record page. Web and native
 * only; the CLI and AI read the list endpoint.
 */
export function RecordVendorMailBindingsPanel({
  vendorId,
}: {
  vendorId: string;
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
        read: { urlPathParams: { vendorId } },
        create: { urlPathParams: { vendorId } },
      }}
    />
  );
}
