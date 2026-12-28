import { expect, it } from "bun:test";

import { parseError } from "./parse-error";

it("extracts a provider error message without serializing the rest of the response", () => {
  const error = { error: { message: "Invalid format", request: { body: "sample text" } } };
  expect(parseError(error).message).toBe("Invalid format");
});

it("surfaces the causes of a connection aggregate without a headline", () => {
  const aggregate = new AggregateError([
    new Error("connect ECONNREFUSED ::1:5433"),
    new Error("connect ECONNREFUSED 127.0.0.1:5433"),
  ]);
  expect(parseError(aggregate).message).toContain("connect ECONNREFUSED");
  expect(parseError(aggregate).cause).toBe(aggregate);
});
