"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import member from "./[memberId]/definition";

export function useCompanyMemberLabel(
  companyId: string,
  memberId: string,
): string | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId, memberId },
        queryOptions: { enabled: Boolean(companyId && memberId) },
      },
    }),
    [companyId, memberId],
  );
  const { read } = useEndpoint(member, options, logger, user);
  return read?.data?.name ?? read?.data?.email ?? undefined;
}
