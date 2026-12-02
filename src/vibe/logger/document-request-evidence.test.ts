import { expect, test } from "bun:test";
import { coreEnv } from "next-vibe/core/env";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";

import { describeDocumentRequest } from "./document-request-evidence";

test("keeps document correlation without logging the referrer URL or credentials", () => {
  const requestId = "00000000-0000-4000-8000-000000000001";
  const evidence = describeDocumentRequest(
    new Headers({
      [REQUEST_ID_HEADER_NAME]: requestId,
      referer: new URL(
        "/reset-password/fixture-secret",
        coreEnv.NEXT_PUBLIC_APP_URL,
      ).href,
      "sec-fetch-site": "same-origin",
      cookie: "session=fixture-credential",
    }),
  );
  expect(evidence).toEqual({
    requestId,
    documentRequestContext: {
      refererPresent: true,
      refererFromApp: true,
      fetchSite: "same-origin",
    },
  });
  expect(JSON.stringify(evidence)).not.toContain("fixture");
});

test("discards malformed edge correlation and unknown Fetch Metadata values", () => {
  expect(
    describeDocumentRequest(
      new Headers({
        [REQUEST_ID_HEADER_NAME]: "invalid request id",
        "sec-fetch-site": "invalid fetch site",
      }),
    ),
  ).toEqual({
    documentRequestContext: {
      refererPresent: false,
      refererFromApp: null,
      fetchSite: null,
    },
  });
});
