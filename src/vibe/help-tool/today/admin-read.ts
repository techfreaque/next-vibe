"use client";

import operationsDefinition from "next-vibe/logger/operations-summary/definition";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo, useState } from "react";

import businessOverview from "@/analytics/business/overview/definition";
import { CompanyMemberRole } from "@/companies/enum";
import companyList from "@/companies/list/definition";
import bankList from "@/finance/bank/list/definition";
import { reportDay } from "@/finance/report-period";
import billList from "@/payment/bill/list/definition";
import { BillStatus } from "@/payment/enum";
import posDashboard from "@/pos/dashboard/definition";
import { SubscriptionStatusAdminFilter } from "@/subscription/admin/enum";
import subscriptionList from "@/subscription/admin/list/definition";

import type { AdminStartView } from "../admin-task-types";
import { getOperationsQueue } from "./model";
import {
  canReadToday,
  missingTodayRead,
  type TodayViewer,
  useTodayOptions,
} from "./read";

export const TODAY_RENEWAL_STATUS = SubscriptionStatusAdminFilter.PAST_DUE;
const renewalInput = {
  status: [TODAY_RENEWAL_STATUS],
  paginationInfo: { page: 1, limit: 5 },
};

export function useAdminTodayData(
  viewer: TodayViewer,
  view: AdminStartView,
  company: { id: string; name: string } | undefined,
): AdminTodayData {
  const { logger, user } = viewer;
  const [day] = useState(() => reportDay(new Date()));
  const [loadedAt, setLoadedAt] = useState(() => new Date().toISOString());
  const companyId = company?.id;
  const companyName = company?.name;
  const businessInput = useMemo(
    () => ({ range: AnalyticsRange.CUSTOM, from: day, to: day }),
    [day],
  );
  const companyInput = useMemo(() => ({ companyId }), [companyId]);
  const bankInput = useMemo(
    () =>
      ({ companyId, accountId: undefined, status: "open" }) satisfies Partial<
        typeof bankList.GET.types.RequestOutput
      >,
    [companyId],
  );
  const billInput = useMemo(
    () => ({
      companyId,
      status: BillStatus.RECEIVED,
      collection: undefined,
      pageSize: 5,
    }),
    [companyId],
  );

  const opsEnabled =
    view === "all" && canReadToday(operationsDefinition.GET, viewer);
  const businessEnabled =
    (view === "all" || view === "ceo") &&
    canReadToday(businessOverview.GET, viewer);
  const renewalsEnabled =
    view !== "accountant" && canReadToday(subscriptionList.GET, viewer);
  const bankEnabled =
    view === "accountant" && !!companyId && canReadToday(bankList.GET, viewer);
  const billsEnabled =
    view === "accountant" && !!companyId && canReadToday(billList.GET, viewer);
  const tillEnabled =
    view === "support" && !!companyId && canReadToday(posDashboard.GET, viewer);

  const ops = useEndpoint(
    operationsDefinition,
    useTodayOptions(viewer, "operations", undefined, opsEnabled),
    logger,
    user,
  ).read;
  const business = useEndpoint(
    businessOverview,
    useTodayOptions(viewer, "business", businessInput, businessEnabled, day),
    logger,
    user,
  ).read;
  const renewals = useEndpoint(
    subscriptionList,
    useTodayOptions(viewer, "renewals", renewalInput, renewalsEnabled),
    logger,
    user,
  ).read;
  const bank = useEndpoint(
    bankList,
    useTodayOptions(viewer, "bank", bankInput, bankEnabled, companyId),
    logger,
    user,
  ).read;
  const bills = useEndpoint(
    billList,
    useTodayOptions(viewer, "bills", billInput, billsEnabled, companyId),
    logger,
    user,
  ).read;
  const till = useEndpoint(
    posDashboard,
    useTodayOptions(viewer, "till", companyInput, tillEnabled, companyId),
    logger,
    user,
  ).read;

  const membershipInput = useMemo(
    () => ({
      includeAll: undefined,
      search: companyName,
      page: undefined,
      pageSize: 100,
    }),
    [companyName],
  );
  const membershipEnabled =
    tillEnabled &&
    till.data?.openSessionsCount === 0 &&
    till.data.terminals.some(({ isActive }) => isActive) &&
    canReadToday(companyList.GET, viewer);
  const membership = useEndpoint(
    companyList,
    useTodayOptions(
      viewer,
      "till-membership",
      membershipInput,
      membershipEnabled,
      companyId,
    ),
    logger,
    user,
  ).read;
  const memberCompany = membershipEnabled
    ? membership.data?.companies.find(({ id }) => id === companyId)
    : undefined;
  const canOpenTill =
    !!memberCompany?.isActive &&
    !!memberCompany.role &&
    memberCompany.role !== CompanyMemberRole.VIEWER;

  const hasAnyData = Boolean(
    ops.data ||
    business.data ||
    renewals.data ||
    bank.data ||
    bills.data ||
    till.data,
  );
  const resolvedAt = hasAnyData ? loadedAt : undefined;

  return collectAdminReads({
    day,
    companyId,
    resolvedAt,
    onRetryTimestamp: () => setLoadedAt(new Date().toISOString()),
    operations: { ...ops, enabled: opsEnabled },
    business: { ...business, enabled: businessEnabled },
    renewals: { ...renewals, enabled: renewalsEnabled },
    bank: { ...bank, enabled: bankEnabled },
    bills: { ...bills, enabled: billsEnabled },
    till: { ...till, enabled: tillEnabled },
    membership: { ...membership, enabled: membershipEnabled },
    canOpenTill,
  });
}

export type AdminRenewalSample =
  (typeof subscriptionList.GET.types.ResponseOutput.response.subscriptions)[number];
export type AdminBillSample =
  (typeof billList.GET.types.ResponseOutput.bills)[number];

interface AdminTodayData {
  day: string;
  updatedAt?: string;
  businessEnabled: boolean;
  businessData?: typeof businessOverview.GET.types.ResponseOutput;
  businessPending: boolean;
  retryBusiness: () => void;
  operationQueue?: ReturnType<typeof getOperationsQueue>;
  pastDue?: number;
  pastDueSamples?: readonly AdminRenewalSample[];
  banks?: (typeof bankList.GET.types.ResponseOutput)["accountStatuses"];
  bills?: number;
  billSamples?: readonly AdminBillSample[];
  tills?: typeof posDashboard.GET.types.ResponseOutput;
  canOpenTill: boolean;
  hasQueueReads: boolean;
  pending: boolean;
  partial: boolean;
  retryQueue: () => void;
}

interface TodayRead<T> {
  enabled: boolean;
  data?: T;
  isFetching: boolean;
  status: string;
  refetch: () => void;
}

function collectAdminReads({
  day,
  companyId,
  resolvedAt,
  onRetryTimestamp,
  operations,
  business,
  renewals,
  bank,
  bills,
  till,
  membership,
  canOpenTill,
}: {
  day: string;
  companyId?: string;
  resolvedAt?: string;
  onRetryTimestamp: () => void;
  operations: TodayRead<typeof operationsDefinition.GET.types.ResponseOutput>;
  business: TodayRead<typeof businessOverview.GET.types.ResponseOutput>;
  renewals: TodayRead<typeof subscriptionList.GET.types.ResponseOutput>;
  bank: TodayRead<typeof bankList.GET.types.ResponseOutput>;
  bills: TodayRead<typeof billList.GET.types.ResponseOutput>;
  till: TodayRead<typeof posDashboard.GET.types.ResponseOutput>;
  membership: TodayRead<typeof companyList.GET.types.ResponseOutput>;
  canOpenTill: boolean;
}): AdminTodayData {
  const operationQueue =
    operations.enabled && operations.data
      ? getOperationsQueue(operations.data.summary)
      : undefined;
  const businessData =
    business.enabled &&
    business.data?.window.from === day &&
    business.data.window.to === day
      ? business.data
      : undefined;
  const pastDue = renewals.enabled
    ? renewals.data?.paginationInfo?.totalCount
    : undefined;
  const pastDueSamples = renewals.enabled
    ? renewals.data?.response.subscriptions
    : undefined;
  const bankData =
    bank.enabled && bank.data?.selectedCompanyId === companyId
      ? bank.data
      : undefined;
  const billData =
    bills.enabled && bills.data?.selectedCompanyId === companyId
      ? bills.data
      : undefined;
  const tillData = till.enabled ? till.data : undefined;
  const queueReads = [
    { read: operations, usable: !!operationQueue && !operationQueue.partial },
    { read: renewals, usable: pastDue !== undefined },
    { read: bank, usable: bankData?.accountStatuses !== undefined },
    { read: bills, usable: !!billData },
    { read: till, usable: !!tillData },
    { read: membership, usable: !!membership.data },
  ];
  const pending = queueReads.some(
    ({ read, usable }) =>
      missingTodayRead(read.enabled, usable, read) === "pending",
  );
  const partial = queueReads.some(
    ({ read, usable }) =>
      missingTodayRead(read.enabled, usable, read) === "failed",
  );

  return {
    day,
    updatedAt: businessData?.generatedAt ?? resolvedAt,
    businessEnabled: business.enabled,
    businessData,
    businessPending:
      missingTodayRead(
        business.enabled,
        !!businessData?.money && !!businessData.acquisition,
        business,
      ) === "pending",
    retryBusiness: (): void => {
      onRetryTimestamp();
      void business.refetch();
    },
    operationQueue,
    pastDue,
    pastDueSamples,
    banks: bankData?.accountStatuses,
    bills: billData?.totalCount,
    billSamples: billData?.bills,
    tills: tillData,
    canOpenTill,
    hasQueueReads: queueReads.some(({ read }) => read.enabled),
    pending,
    partial,
    retryQueue: (): void => {
      onRetryTimestamp();
      for (const { read, usable } of queueReads) {
        if (read.enabled && !usable) {
          void read.refetch();
        }
      }
    },
  };
}
