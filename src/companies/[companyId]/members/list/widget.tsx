"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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
import { type JSX, type ReactNode, useEffect } from "react";
import { z } from "zod";

import { CompanyMemberRole } from "../../../enum";
import { memberRolePill } from "../[memberId]/shared/role-pill";
import type definition from "./definition";
import type { MembersListGetResponseOutput } from "./definition";

type Member = MembersListGetResponseOutput["members"][number];
const roleSchema = z.enum(CompanyMemberRole);

export function MembersListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const user = useWidgetUser();
  const companyId = form.watch("companyId");
  const pageSize = form.watch("pageSize");

  useEffect(() => {
    if (data && !isSubmitting && companyId && pageSize === undefined) {
      form.setValue("pageSize", 25);
      submit?.();
    }
  }, [companyId, data, form, isSubmitting, pageSize, submit]);

  const invite = (): void => {
    void import("../invite/definition").then(({ default: action }) =>
      push(action.POST, {
        urlPathParams: { companyId },
        data: { role: CompanyMemberRole.BOOKS_VIEWER },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={Boolean(data && companyId)}
      main={{ label: t("get.widget.invite"), onClick: invite }}
      rowTitle={({ name, email, role, userId }) => {
        if (typeof name === "string" && name) {
          return user.id && userId === user.id
            ? t("get.widget.you", { name })
            : name;
        }
        const parsed = roleSchema.safeParse(role);
        return typeof email === "string" && email
          ? email
          : parsed.success
            ? t(parsed.data)
            : undefined;
      }}
      renderCell={(column, value, row) => {
        if (column === "name" && user.id && row.userId === user.id) {
          return typeof value === "string" && value
            ? t("get.widget.you", { name: value })
            : undefined;
        }
        if (column === "role") {
          const parsed = roleSchema.safeParse(value);
          return parsed.success
            ? memberRolePill(parsed.data, t(parsed.data))
            : undefined;
        }
        if (column === "isActive" && typeof value === "boolean") {
          return (
            <StatusPill
              status={value ? "active" : "inactive"}
              label={t(value ? "get.widget.active" : "get.widget.inactive")}
              variant={value ? "success" : "muted"}
            />
          );
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function MembersListWidget(): JSX.Element {
  const members = useWidgetValue<typeof definition.GET>()?.members ?? [];
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const onPick = usePickerCallback<Member>();

  return (
    <CollectionResult
      title={t("get.widget.title")}
      description={t("get.description")}
      empty={t("get.widget.empty.title")}
      emptyHint={t("get.widget.empty.hint")}
      rows={members.map((member) => ({
        id: member.id,
        title: member.name ?? member.email ?? t(member.role),
        facts: [
          member.name ? member.email : undefined,
          t(member.isActive ? "get.widget.active" : "get.widget.inactive"),
          formatDocDate(member.joinedAt, locale),
        ],
        badges: memberRolePill(member.role, t(member.role)),
        onClick: onPick ? () => onPick(member) : undefined,
      }))}
    />
  );
}
