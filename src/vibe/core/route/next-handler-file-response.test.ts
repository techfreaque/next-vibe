import { expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";
import trackingDefinitions from "@/leads/tracking/definition";

import { AuthRepository } from "../../identity/auth/repository";
import { EngagementTypes } from "../../identity/lead/enum";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createNextHandler } from "./next-handler";
import { createFileResponse } from "./response.schema";

it.each(["buffer", "blob"])(
  "returns file bytes and a known length without iterating or materializing a %s",
  async (kind) => {
    const locale = "en-US";
    const leadId = "00000000-0000-4000-8000-000000000001";
    const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue({
      isPublic: true,
      leadId,
      roles: [UserPermissionRole.PUBLIC],
    });
    const view = Buffer.from([251, 17, 33, 248]).subarray(1, 3);
    const iterator = mock(() => new Uint8Array([17, 33])[Symbol.iterator]());
    view[Symbol.iterator] = iterator;
    const blob = new Blob([new Uint8Array([17, 33])]);
    const materialize = spyOn(blob, "arrayBuffer");
    const route = createNextHandler<CreateApiEndpointAny>({
      endpoint: trackingDefinitions.POST,
      handler: () => Promise.resolve(
        createFileResponse(kind === "buffer" ? view : blob, "video/mp4"),
      ),
    });
    try {
      const response = await route(
        new NextRequest("https://example.test/api/en-US/leads/tracking", {
          method: "POST",
          headers: {
            cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf; ${LEAD_ID_COOKIE_NAME}=${leadId}`,
            [CSRF_TOKEN_HEADER_NAME]: "fixture-csrf",
            "content-type": "application/json",
            "sec-fetch-site": "same-origin",
          },
          body: JSON.stringify({ engagementType: EngagementTypes.WEBSITE_VISIT }),
        }),
        { params: Promise.resolve({ locale }) },
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("content-length")).toBe("2");
      expect(response.headers.get("content-type")).toBe("video/mp4");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
      expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([17, 33]);
      expect(iterator).not.toHaveBeenCalled();
      expect(materialize).not.toHaveBeenCalled();
    } finally {
      materialize.mockRestore();
      auth.mockRestore();
    }
  },
);
