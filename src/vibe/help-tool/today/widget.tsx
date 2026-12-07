"use client";

import type { JSX } from "react";

import { AdminRoleToday, type AdminTodayProps } from "../admin-task-today";
import type { LibraryCatalog } from "../library/schema";
import { AccountToday, type AccountTodayPlanSnapshot } from "./account";
import { scopedTranslation } from "./i18n";
import { getTodaySource } from "./model";
import type { TodayViewer } from "./read";
import { TodayHeading } from "./sections";

export function ToolsToday({
  preview,
  ...props
}: TodayViewer &
  AdminTodayProps & {
    preview: boolean;
    companyHome?: boolean;
    accountCatalog?: LibraryCatalog;
    planSnapshot?: AccountTodayPlanSnapshot | null;
  }): JSX.Element | null {
  const { locale, user, platform } = props;
  if (user.isPublic) {
    return null;
  }

  const source = getTodaySource(user, platform, preview);
  if (source === "operations") {
    return <AdminRoleToday {...props} viewer={props} />;
  }
  if (!preview && props.companyHome && props.company) {
    const view = props.view === "support" ? "support" : "accountant";
    return <AdminRoleToday {...props} view={view} viewer={props} />;
  }
  if (source === "account") {
    return (
      <AccountToday
        viewer={props}
        accountCatalog={props.accountCatalog}
        planSnapshot={props.planSnapshot}
        onAttentionCount={props.onAttentionCount}
      />
    );
  }
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <TodayHeading
      question={t("title")}
      detail={t(preview ? "preview" : "unavailable")}
    />
  );
}
