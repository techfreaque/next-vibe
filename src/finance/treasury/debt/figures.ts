import type { DebtFacilityStatus, ShownInstalmentStatus } from "./enum";
import { formatCents, parseDecimalStringToCents } from "./schedule";

interface InstalmentAmounts {
  dueDate: string;
  principalPayment: string;
  interestPayment: string;
  totalPayment: string;
  status: ShownInstalmentStatus;
}

/** Nobody pays the open instalments of a contract that ended early. */
export function shownInstalmentStatus(
  status: ShownInstalmentStatus,
  facilityStatus: DebtFacilityStatus,
): ShownInstalmentStatus {
  return status !== "SCHEDULED" || facilityStatus === "ACTIVE"
    ? status
    : facilityStatus === "CANCELLED"
      ? "CANCELLED"
      : "SKIPPED";
}

/** What is paid, what is left and what comes next, from the instalments in order. */
export function facilityFigures(
  facilityStatus: DebtFacilityStatus,
  instalments: readonly InstalmentAmounts[],
): {
  postedCount: number;
  scheduledCount: number;
  remainingPrincipalCents: number;
  remainingInterestCents: number;
  remainingPrincipal: string;
  remainingInterest: string;
  remainingPayments: string;
  nextDueDate: string | null;
  nextPayment: string | null;
} {
  const open = instalments.filter(
    ({ status }) =>
      shownInstalmentStatus(status, facilityStatus) === "SCHEDULED",
  );
  const sum = (field: "principalPayment" | "interestPayment"): number =>
    open.reduce(
      (cents, row) => cents + parseDecimalStringToCents(row[field]),
      0,
    );
  const remainingPrincipalCents = sum("principalPayment");
  const remainingInterestCents = sum("interestPayment");
  return {
    postedCount: instalments.filter(({ status }) => status === "POSTED").length,
    scheduledCount: open.length,
    remainingPrincipalCents,
    remainingInterestCents,
    remainingPrincipal: formatCents(remainingPrincipalCents),
    remainingInterest: formatCents(remainingInterestCents),
    remainingPayments: formatCents(
      remainingPrincipalCents + remainingInterestCents,
    ),
    nextDueDate: open[0]?.dueDate ?? null,
    nextPayment: open[0]?.totalPayment ?? null,
  };
}
