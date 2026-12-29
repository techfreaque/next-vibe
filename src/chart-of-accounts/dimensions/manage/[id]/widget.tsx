"use client";

import { Span } from "next-vibe/ui/components/span";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useState } from "react";

import manage, { type DimensionsSaveRequest } from "../definition";
import type definitions from "./definition";

export function DimensionRecordWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const { push, pop } = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [actionError, setActionError] = useState<string>();
  const mutation = useApiMutation(
    manage.POST,
    logger,
    user,
    manage.POST.options?.mutationOptions,
  );
  const dimension = data?.dimension;
  const rule = data?.rule;
  const row = dimension ?? rule;
  if (!row) {
    return (
      <AdminRecordDetail
        title={t("manage.titleShort")}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("manage.titleShort") }
        }
      />
    );
  }

  const editable = interactive && data?.canWrite;
  const edit = (): void => {
    const request = dimension
      ? {
          action: "UPDATE_DIMENSION" as const,
          dimensionId: dimension.id,
          dimensionType: dimension.dimensionType,
          code: dimension.code,
          name: dimension.name,
          description: dimension.description,
          isActive: dimension.isActive,
        }
      : {
          action: "UPDATE_RULE" as const,
          ruleId: rule?.id,
          dimensionId: rule?.dimensionId,
          accountId: rule?.accountId,
          keywordPattern: rule?.keywordPattern,
          priority: rule?.priority,
          isActive: rule?.isActive,
        };
    push(manage.POST, {
      data: { companyId: row.companyId, ...request },
      popNavigationOnSuccess: 1,
    });
  };
  const change = async (
    request: DimensionsSaveRequest,
    close = false,
  ): Promise<void> => {
    setActionError(undefined);
    const result = await mutation.mutateAsync({ requestData: request });
    if (!result.success) {
      setActionError(result.message);
    } else if (close) {
      pop();
    }
  };
  const facts = dimension
    ? [
        { key: "code", label: t("fields.code"), value: dimension.code },
        {
          key: "description",
          label: t("fields.description"),
          value: dimension.description,
        },
        {
          key: "bookings",
          label: t("widget.colAllocations"),
          value: dimension.allocationCount,
        },
        { key: "rules", label: t("fields.rules"), value: dimension.ruleCount },
      ]
    : rule
      ? [
          {
            key: "dimension",
            label: t("fields.dimensionId"),
            value: rule.dimensionCode,
          },
          {
            key: "account",
            label: t("widget.colAccount"),
            value: rule.accountCode
              ? `${rule.accountCode} ${rule.accountName ?? ""}`
              : t("widget.anyAccount"),
          },
          {
            key: "keyword",
            label: t("widget.colKeyword"),
            value: rule.keywordPattern ?? t("widget.anyKeyword"),
          },
          {
            key: "priority",
            label: t("widget.colPriority"),
            value: rule.priority,
          },
        ]
      : [];
  return (
    <AdminRecordDetail
      title={dimension?.name ?? rule?.dimensionName ?? t("manage.titleShort")}
      subtitle={
        dimension
          ? t(`dimensionType.${dimension.dimensionType}`)
          : t("widget.rulesSection")
      }
      status={{
        status: row.isActive ? "active" : "inactive",
        variant: row.isActive ? "success" : "muted",
        label: t(row.isActive ? "widget.active" : "widget.inactive"),
      }}
      facts={facts}
      feedback={
        actionError ? (
          <Span role="alert" className="text-destructive">
            {actionError}
          </Span>
        ) : undefined
      }
      primaryAction={
        editable
          ? { key: "edit", label: t("widget.editBtn"), onClick: edit }
          : undefined
      }
      moreActions={
        !editable
          ? []
          : dimension
            ? [
                {
                  key: "toggle",
                  label: t(
                    dimension.isActive
                      ? "widget.deactivateBtn"
                      : "widget.reactivateBtn",
                  ),
                  disabled: mutation.isPending,
                  onClick: () =>
                    void change({
                      companyId: row.companyId,
                      dimensionId: dimension.id,
                      action: dimension.isActive
                        ? "DEACTIVATE_DIMENSION"
                        : "UPDATE_DIMENSION",
                      isActive: !dimension.isActive,
                    }),
                },
              ]
            : [
                {
                  key: "delete",
                  label: t("widget.deleteRuleBtn"),
                  disabled: mutation.isPending,
                  destructive: true,
                  confirm: {
                    title: t("manageActions.DELETE_RULE"),
                    confirmLabel: t("widget.deleteRuleBtn"),
                  },
                  onClick: () =>
                    void change(
                      {
                        companyId: row.companyId,
                        ruleId: rule?.id,
                        action: "DELETE_RULE",
                      },
                      true,
                    ),
                },
              ]
      }
    />
  );
}
