"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { P } from "next-vibe/ui/components/typography";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import type { JSX } from "react";

import {
  CompanyMemberRole,
  CompanyMemberRoleDB,
  type CompanyMemberRoleValue,
} from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";

const HELP = {
  [CompanyMemberRole.OWNER]: "roleHelp.owner",
  [CompanyMemberRole.ADMIN]: "roleHelp.admin",
  [CompanyMemberRole.ACCOUNTANT]: "roleHelp.accountant",
  [CompanyMemberRole.MEMBER]: "roleHelp.member",
  [CompanyMemberRole.VIEWER]: "roleHelp.viewer",
  [CompanyMemberRole.BOOKS_VIEWER]: "roleHelp.booksViewer",
} as const satisfies Record<typeof CompanyMemberRoleValue, string>;

/** What the chosen role may do, and every role side by side on request. */
export function MemberRoleHelp({
  role,
}: {
  role: typeof CompanyMemberRoleValue | undefined;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <>
      {role ? (
        <P className="text-sm text-muted-foreground" aria-live="polite">
          {t(HELP[role])}
        </P>
      ) : null}
      <AdminFormMore title={t("roleHelp.compare")}>
        <DetailGrid columns={1} className="@lg:col-span-2">
          {CompanyMemberRoleDB.map((value) => (
            <DetailField key={value} label={t(value)} value={t(HELP[value])} />
          ))}
        </DetailGrid>
      </AdminFormMore>
    </>
  );
}
