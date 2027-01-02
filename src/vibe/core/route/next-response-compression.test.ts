/**
 * Every API answer of the Next build leaves through Next's `sendResponse` and
 * its compression middleware, which reads Content-Type as a string only.
 * Guards our patch of next/dist/server/base-http: unpatched, the header is a
 * list and nothing gets compressed.
 */

import { expect, it } from "bun:test";
import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";

import {
  NodeNextRequest,
  NodeNextResponse,
} from "next/dist/server/base-http/node";
import { sendResponse } from "next/dist/server/send-response";

it("keeps a route handler's content type a string", async () => {
  const request = new IncomingMessage(new Socket());
  request.method = "HEAD";
  const response = new ServerResponse(request);
  await sendResponse(
    new NodeNextRequest(request),
    new NodeNextResponse(response),
    Response.json({ ok: true }),
  );
  expect(response.getHeader("content-type")).toStartWith("application/json");
  expect(typeof response.getHeader("content-type")).toBe("string");
});
