import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "../../../../enum";

const roleVariants: Record<typeof CompanyMemberRoleValue, StatusPillVariant> = {
  [CompanyMemberRole.OWNER]: "warning",
  [CompanyMemberRole.ADMIN]: "info",
  [CompanyMemberRole.ACCOUNTANT]: "default",
  [CompanyMemberRole.BOOKS_VIEWER]: "default",
  [CompanyMemberRole.MEMBER]: "muted",
  [CompanyMemberRole.VIEWER]: "muted",
};

export function memberRolePill(
  role: typeof CompanyMemberRoleValue,
  label: string,
): JSX.Element {
  return (
    <StatusPill status={role} label={label} variant={roleVariants[role]} />
  );
}
