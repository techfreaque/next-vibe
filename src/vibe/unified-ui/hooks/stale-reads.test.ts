import { afterEach, expect, test } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import offsetCreate from "@/payment/offsetting/create/definition";

import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { markReadsOutOfDate } from "./stale-reads";

const client = new QueryClient();
const signedIn: JwtPayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const guest: JwtPayloadType = {
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
};
const outOfDate = (key: string): boolean | undefined =>
  client.getQueryState([key])?.isInvalidated;

afterEach(() => client.clear());

test("a save makes lists of other areas read again, chats stay as they are", () => {
  client.setQueryData(["query-payment-invoice-list-GET"], 1);
  client.setQueryData(["query-agent-chat-threads-GET"], 1);

  markReadsOutOfDate(client, offsetCreate.POST, signedIn);

  expect(outOfDate("query-payment-invoice-list-GET")).toBe(true);
  expect(outOfDate("query-agent-chat-threads-GET")).toBe(false);
});

test("a guest's form does not make the public pages load again", () => {
  client.setQueryData(["query-credits-GET"], 1);
  markReadsOutOfDate(client, offsetCreate.POST, guest);
  expect(outOfDate("query-credits-GET")).toBe(false);
});
