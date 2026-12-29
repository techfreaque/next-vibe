"use client";

import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { memberRolePill } from "./shared/role-pill";

export function MemberRecordWidget(): JSX.Element {
  const member = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();

  if (!member) {
    return (
      <AdminRecordDetail
        title={t("record.title")}
        state={{ kind: "loading", label: t("record.title") }}
        feedback={<FormAlertWidget field={{}} />}
      />
    );
  }
  const urlPathParams = {
    companyId: form.getValues("companyId"),
    memberId: form.getValues("memberId"),
  };
  const changeRole = (): void => {
    void import("./update-role/definition").then(({ default: update }) =>
      push(update.PATCH, { urlPathParams, popNavigationOnSuccess: 1 }),
    );
  };
  const removeMember = (): void => {
    void import("./remove/definition").then(({ default: remove }) =>
      push(remove.POST, { urlPathParams, popNavigationOnSuccess: 2 }),
    );
  };
  return (
    <AdminRecordDetail
      title={member.name ?? member.email ?? t(member.role)}
      titleAccessory={memberRolePill(member.role, t(member.role))}
      primaryAction={
        interactive
          ? {
              key: "role",
              label: t("get.widget.updateRole"),
              onClick: changeRole,
            }
          : undefined
      }
      moreActions={
        interactive
          ? [
              {
                key: "remove",
                label: t("get.widget.remove"),
                onClick: removeMember,
              },
            ]
          : undefined
      }
      facts={[
        { key: "email", label: t("get.response.email"), value: member.email },
        {
          key: "joinedAt",
          label: t("get.response.joinedAt"),
          value: formatDocDate(member.joinedAt, locale),
        },
      ]}
    />
  );
}
