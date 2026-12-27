/** The server half of private reads (core/definition/private-read.ts). */

import { expect, it, spyOn } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";

import loginOptions from "@/user/public/login/options/definition";

import { AuthRepository } from "../../identity/auth/repository";
import { UserPermissionRole } from "../../identity/roles/enum";
import { Methods } from "../definition/enums";
import {
  READ_IN_BODY_CONTENT_TYPE,
  READ_IN_BODY_HEADER,
} from "../definition/private-read";
import type { WidgetData } from "../utils/json";
import { endpointsHandler } from "./multi";
import { success } from "./response.schema";

const TEXT = "someone@example.com";
const LOCALE = "en-GLOBAL";
const guest = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

it("the route reads the body, and refuses any other POST", async () => {
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    guest,
  );
  const received: WidgetData[] = [];
  const { GET } = endpointsHandler({
    endpoint: loginOptions,
    [Methods.GET]: {
      handler: ({ data }) => {
        received.push(data);
        return Promise.resolve(
          success(loginOptions.GET.examples.responses.default),
        );
      },
    },
  });
  const post = (headers: Record<string, string>): Promise<Response> =>
    GET(
      new NextRequest("https://example.test/api/en-GLOBAL/x", {
        method: "POST",
        headers: { "content-type": READ_IN_BODY_CONTENT_TYPE, ...headers },
        body: `email=${encodeURIComponent(TEXT)}`,
      }),
      { params: Promise.resolve({ locale: LOCALE }) },
    );
  try {
    const read = await post({ [READ_IN_BODY_HEADER]: Methods.GET });
    expect(read.status).toBe(200);
    expect(received).toEqual([expect.objectContaining({ email: TEXT })]);
    expect((await post({})).status).toBe(405);
    expect(received).toHaveLength(1);
  } finally {
    auth.mockRestore();
  }
});
