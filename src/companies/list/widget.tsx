"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { type JSX, type ReactNode, useEffect, useState } from "react";

import { useWorkspaceCompany } from "../_shared/workspace-company-context";
import { scopedTranslation as companiesScopedTranslation } from "../i18n";
import type definition from "./definition";

export function CompanyListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const user = useWidgetUser();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const workspace = useWorkspaceCompany();
  const { push } = useWidgetNavigation();
  const submit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const includeAll = form.watch("includeAll");

  useEffect(() => {
    if (data && !isSubmitting && isAdmin && includeAll === undefined) {
      form.setValue("includeAll", true);
      submit?.();
    }
  }, [data, form, includeAll, isAdmin, isSubmitting, submit]);

  const create = (): void => {
    void Promise.all([
      import("../create/definition"),
      import("../[companyId]/get/definition"),
    ]).then(([{ default: action }, { default: record }]) =>
      push(action.POST, {
        renderInModal: true,
        replaceOnSuccess: {
          endpoint: record.GET,
          getUrlPathParams: ({ result }) => ({ companyId: result.id }),
        },
      }),
    );
  };

  return (
    <CollectionButtons
      allowed={!user.isPublic}
      main={{ label: t("get.widget.create"), onClick: create }}
      renderCell={(column, value, row) => {
        if (column === "role" && !value) {
          return t("get.widget.noMembership");
        }
        if (column === "country" && typeof value === "string") {
          return formatCountryDisplayName(value, locale);
        }
        if (column === "isActive" && value === false) {
          return (
            <StatusPill
              status="inactive"
              label={t("get.widget.inactive")}
              variant="muted"
            />
          );
        }
        if (column === "isActive" && row.id === workspace?.active?.id) {
          return (
            <StatusPill
              status="active-workspace"
              label={t("get.widget.selectedWorkspace")}
              variant="info"
            />
          );
        }
        return column === "isActive" ? null : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

function CompanyPickerControls(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const page = form.watch("page") ?? 1;
  const pageSize = data?.pageSizeApplied ?? 20;
  const total = data?.total ?? 0;
  const [query, setQuery] = useState(form.getValues("search") ?? "");

  useEffect(() => {
    const next = query.trim() || undefined;
    if (next === form.getValues("search")) {
      return undefined;
    }
    const timer = setTimeout(() => {
      form.setValue("search", next);
      form.setValue("page", 1);
    }, 200);
    return (): void => clearTimeout(timer);
  }, [form, query]);

  return (
    <Div className="flex flex-wrap gap-2 p-4">
      <Input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("get.widget.searchPlaceholder")}
        aria-label={t("get.widget.searchPlaceholder")}
      />
      {total > pageSize && (
        <>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => form.setValue("page", page - 1)}
          >
            {t("get.widget.previous")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page * pageSize >= total}
            onClick={() => form.setValue("page", page + 1)}
          >
            {t("get.widget.next")}
          </Button>
        </>
      )}
    </Div>
  );
}

export function CompanyListContainer(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: tCompanies } = companiesScopedTranslation.scopedT(locale);
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const form = useWidgetForm<typeof definition.GET>();
  const hasSearch = Boolean(form.watch("search"));

  return (
    <>
      {onPick && <CompanyPickerControls />}
      <CollectionResult
        title={t("get.widget.title")}
        description={t("get.description")}
        empty={
          hasSearch
            ? t("get.errors.notFound.title")
            : t("get.widget.empty.title")
        }
        emptyHint={
          hasSearch
            ? t("get.errors.notFound.description")
            : t("get.widget.empty.hint")
        }
        rows={(data?.companies ?? []).map(
          ({ id, name, role, type, country, currency, isActive }) => ({
            id,
            title: name,
            facts: [
              role ? tCompanies(role) : t("get.widget.noMembership"),
              tCompanies(type),
              formatCountryDisplayName(country, locale),
              currency,
              isActive ? undefined : t("get.widget.inactive"),
            ],
            onClick: onPick ? () => onPick({ id, name }) : undefined,
          }),
        )}
      />
    </>
  );
}
