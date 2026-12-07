import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";

import { VendorCreditStatus, VendorCreditStatusDB } from "./enum";
import type { VendorCreditT } from "./i18n";

const statusVariants = {
  [VendorCreditStatus.DRAFT]: "muted",
  [VendorCreditStatus.POSTED]: "success",
  [VendorCreditStatus.VOIDED]: "muted",
} satisfies Record<(typeof VendorCreditStatusDB)[number], StatusPillVariant>;

export function vendorCreditStatus(
  status: string,
  t: VendorCreditT,
): { label: string; variant: StatusPillVariant } {
  const known = VendorCreditStatusDB.find((key) => key === status);
  return known
    ? { label: t(known), variant: statusVariants[known] }
    : { label: status, variant: "muted" };
}
