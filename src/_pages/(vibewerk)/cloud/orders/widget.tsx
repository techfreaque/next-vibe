"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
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
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { CloudOrderStatusDB } from "../enum";
import {
  CloudBackButton,
  CloudStatusPill,
  useCloudTranslation,
} from "../shared/widget-parts";
import type definition from "./definition";

export function CloudOrdersWidget(): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const data = useWidgetValue<typeof definition.GET>();
  const orders = data?.orders ?? [];
  const status = form?.watch("status");

  const open = (orderId: string): void => {
    void import("./[orderId]/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { orderId } }),
    );
  };
  const setUpProducts = (): void => {
    void import("../products/definition").then((def) =>
      navigation.push(def.default.POST),
    );
  };

  const rows = orders.map((order) => {
    const orderStatus = (
      <Span className="flex flex-wrap items-center gap-2">
        <CloudStatusPill status={order.status} />
        {order.overdueSince && (
          <Span className="text-sm text-destructive">
            {t("list.overdue", {
              date: formatDocDate(order.overdueSince, locale),
            })}
          </Span>
        )}
      </Span>
    );
    return {
      id: order.id,
      onOpen: interactive ? (): void => open(order.id) : undefined,
      cells: {
        company: order.companyName,
        address: order.address,
        status: orderStatus,
        assignee: order.assigneeName ?? t("detail.unassigned"),
        createdAt: formatDocDate(order.createdAt, locale),
      },
    };
  });

  const compact = (
    <Div className="divide-y rounded-sm border">
      {orders.map((order, index) => (
        <Div key={order.id} className="flex flex-col gap-1.5 px-3 py-3 text-sm">
          {interactive ? (
            <Button
              type="button"
              variant="link"
              className="h-auto justify-start p-0 text-left font-semibold"
              onClick={() => open(order.id)}
            >
              {order.companyName}
            </Button>
          ) : (
            <Span className="font-semibold">{order.companyName}</Span>
          )}
          <Span className="text-muted-foreground">{order.address}</Span>
          {rows[index]?.cells.status}
        </Div>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={
          data
            ? t("list.count", { shown: orders.length, total: data.total })
            : undefined
        }
        backButton={interactive ? <CloudBackButton /> : undefined}
        actions={
          interactive ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={setUpProducts}
            >
              {t("list.products")}
            </Button>
          ) : undefined
        }
      />
      {interactive && (
        <Div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Div className="flex flex-wrap gap-1">
            {[undefined, ...CloudOrderStatusDB].map((value) => (
              <Button
                key={value ?? "all"}
                type="button"
                size="sm"
                aria-pressed={status === value}
                variant={status === value ? "secondary" : "ghost"}
                onClick={() =>
                  form?.setValue("status", value, { shouldDirty: true })
                }
              >
                {value ? t(value) : t("list.all")}
              </Button>
            ))}
          </Div>
          <Div className="w-full @2xl:max-w-xs">
            <Input
              type="text"
              aria-label={t("fields.search.label")}
              placeholder={t("fields.search.placeholder")}
              value={form?.watch("search") ?? ""}
              onChangeText={(value) =>
                form?.setValue("search", value, { shouldDirty: true })
              }
            />
          </Div>
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? { label: t("widget.retry"), onClick: () => void read.refetch() }
              : undefined
          }
        />
      ) : !data ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : orders.length === 0 ? (
        <EmptyBlock
          size="page"
          title={t("list.empty")}
          message={t("list.emptyHint")}
        />
      ) : (
        <RecordTable
          label={t("list.title")}
          columns={[
            { id: "company", label: t("fields.companyName.label") },
            { id: "address", label: t("response.address") },
            { id: "status", label: t("fields.status.label") },
            { id: "assignee", label: t("fields.assigneeUserId.label") },
            { id: "createdAt", label: t("response.createdAt") },
          ]}
          rows={rows}
          compact={compact}
        />
      )}
    </WidgetShell>
  );
}
