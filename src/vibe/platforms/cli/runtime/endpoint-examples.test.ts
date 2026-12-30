import { expect, test } from "bun:test";
import { z } from "zod";

import { pathToAliasMap } from "@/generated/endpoints/alias-map-dev";
import { getEndpoint } from "@/generated/endpoints/endpoint-dev";

import { getPreferredToolName } from "../../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { WidgetDataSchema } from "../../../core/utils/json";
import { formatCliExample } from "./cli-examples";
import { CliInputParser } from "./parsing";

const examplesSchema = z.record(
  z.string(),
  z.record(z.string(), WidgetDataSchema),
);

test("every endpoint example matches its schemas after CLI rendering", async () => {
  const endpoints = new Set<CreateApiEndpointAny>();
  for (const path of new Set([
    ...Object.values(pathToAliasMap),
    ...Object.keys(pathToAliasMap).filter((key) =>
      /_(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(key),
    ),
  ])) {
    const endpoint = await getEndpoint(path);
    expect(endpoint, path).not.toBeNull();
    if (endpoint) {
      endpoints.add(endpoint);
    }
  }

  const cases = [];
  const failures: string[] = [];
  function check(
    label: string,
    schema: z.ZodType,
    value: Parameters<z.ZodType["safeParse"]>[0],
  ): void {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      failures.push(
        ...parsed.error.issues.map(
          (issue) => `${label} ${issue.path.join(".")}: ${issue.message}`,
        ),
      );
    }
  }

  for (const endpoint of endpoints) {
    const tool = getPreferredToolName(endpoint);
    for (const [name, request] of Object.entries(
      endpoint.examples.requests ?? {},
    )) {
      check(`${tool}/${name}/request`, endpoint.requestSchema, request);
    }
    for (const [name, path] of Object.entries(
      endpoint.examples.urlPathParams ?? {},
    )) {
      check(`${tool}/${name}/path`, endpoint.requestUrlPathParamsSchema, path);
    }
    // Help publishes only serializable examples. Forms can also have File inputs.
    const requests =
      examplesSchema.safeParse(endpoint.examples.requests).data ?? {};
    const paths =
      examplesSchema.safeParse(endpoint.examples.urlPathParams).data ?? {};

    for (const name of new Set([
      ...Object.keys(requests),
      ...Object.keys(paths),
    ])) {
      cases.push({
        endpoint,
        tool,
        name,
        request: requests[name],
        path: paths[name],
      });
    }
    for (const [name, response] of Object.entries(
      endpoint.examples.responses ?? {},
    )) {
      check(`${tool}/${name}/response`, endpoint.responseSchema, response);
    }
  }

  // Let a shell interpret the displayed commands. Its vibe function captures
  // argv without dispatching endpoints or requiring their permissions.
  const shell = Bun.spawnSync({
    cmd: ["sh", "-s"],
    stdin: Buffer.from(
      [
        "vibe() { printf '%s\\0' \"$@\"; printf '\\n'; }",
        ...cases.map(({ tool, request, path }) =>
          formatCliExample(tool, { ...request, ...path }),
        ),
      ].join("\n"),
    ),
    stdout: "pipe",
    stderr: "pipe",
  });
  expect(shell.exitCode, shell.stderr.toString()).toBe(0);
  const commands = shell.stdout.toString().trimEnd().split("\n");
  expect(commands).toHaveLength(cases.length);
  for (const [
    index,
    { endpoint, tool, name, request, path },
  ] of cases.entries()) {
    const label = `${tool}/${name}`;
    const args = commands[index]?.split("\0").filter(Boolean) ?? [];
    const renderedTool = args.pop();
    if (
      renderedTool !== tool ||
      args.length > 1 ||
      (args[0] && !args[0].startsWith("--data="))
    ) {
      failures.push(`${label}: rendered the wrong command arguments`);
      continue;
    }
    const input = CliInputParser.parseJsonData(
      args[0]?.slice("--data=".length) ?? "{}",
    );
    if (!input) {
      failures.push(`${label}: --data is no JSON object`);
      continue;
    }
    check(`${label}/input`, endpoint.formSchema, input);
    if (request) {
      const renderedRequest = Object.fromEntries(
        Object.keys(request)
          .filter((key) => Object.hasOwn(input, key))
          .map((key) => [key, input[key]]),
      );
      check(`${label}/request`, endpoint.requestSchema, renderedRequest);
    }
    if (path) {
      const renderedPath = Object.fromEntries(
        Object.keys(path)
          .filter((key) => Object.hasOwn(input, key))
          .map((key) => [key, input[key]]),
      );
      check(`${label}/path`, endpoint.requestUrlPathParamsSchema, renderedPath);
    }
  }

  expect(failures, failures.join("\n")).toEqual([]);
}, 60_000);
