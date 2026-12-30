"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type EndpointReturn,
  useEndpoint,
} from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import member from "./[memberId]/definition";

export function useCompanyMember(
  companyId: string,
  memberId: string,
): EndpointReturn<typeof member>["read"] {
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
  return read;
}
