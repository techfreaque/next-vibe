"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import employeeList from "@/hr/employee/list/definition";
import { HrStatusFilter } from "@/hr/enum";

/** The active employees of a company, once it is known. */
export function useCompanyEmployees(
  companyId: string | undefined,
): { id: string; name: string }[] | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 200,
        },
        queryOptions: { enabled: Boolean(companyId) },
      },
    }),
    [companyId],
  );
  return useEndpoint(employeeList, options, logger, user).read?.data?.employees;
}
