import { coreEnv } from "next-vibe/core/env";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";

import { readEdgeRequestId } from "../realtime/core/proxy-timing";

/** Correlate a direct document request without logging its URL or credentials. */
export function describeDocumentRequest(headers: Pick<Headers, "get">): {
  requestId?: string;
  documentRequestContext: {
    refererPresent: boolean;
    refererFromApp: boolean | null;
    fetchSite: string | null;
  };
} {
  const requestId = readEdgeRequestId(
    headers.get(REQUEST_ID_HEADER_NAME) ?? undefined,
  );
  const referer = headers.get("referer");
  const referringOrigin = referer ? URL.parse(referer)?.origin : undefined;
  const fetchSite = headers.get("sec-fetch-site");
  return {
    ...(requestId ? { requestId } : {}),
    documentRequestContext: {
      refererPresent: referer !== null,
      refererFromApp: referringOrigin
        ? referringOrigin === URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin
        : null,
      fetchSite:
        ["same-origin", "same-site", "cross-site", "none"].find(
          (site) => site === fetchSite,
        ) ?? null,
    },
  };
}
