import { expect, it } from "bun:test";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import helpTool from "../../../help-tool/definition";
import { createLiveDefinitions } from "./dev-live-definitions";

const GET: CreateApiEndpointAny = helpTool.GET;

it("gives an open page the newest version of its endpoint", () => {
  const live = createLiveDefinitions();
  let renders = 0;
  live.subscribe(() => renders++);
  const first = { ...GET };
  const second = { ...GET };
  const secondCopy = { ...GET };
  live.loaded("help", { default: { GET: first } });
  expect([live.version(), renders]).toEqual([0, 0]);

  live.loaded("help", { default: { GET: second } });
  expect([live.version(), renders]).toEqual([1, 1]);
  expect(live.current(first)).toBe(second);

  live.loaded("help", { default: { GET: secondCopy } });
  expect(live.current(first)).toBe(secondCopy);
  expect(live.current(second)).toBe(secondCopy);
});

it("leaves an endpoint alone that no definition.ts exports", () => {
  const live = createLiveDefinitions();
  const variant = { ...GET };
  live.loaded("help", { default: { GET } });
  live.loaded("help", { default: { GET: { ...GET } } });
  expect(live.current(variant)).toBe(variant);
});
