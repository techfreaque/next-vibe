import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { UseEndpointOptions } from "next-vibe/unified-ui/hooks/endpoint-types";
import { renderToStaticMarkup } from "react-dom/server";

import { isValidSkillLookupId, parseSkillId } from "../../chat/slugify";
import type { SkillFacts } from "../default-skills/_shared/default-skill-response";
import type definitions from "./definition";

type SkillEndpoint = typeof definitions;

const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  isPublic: false,
  leadId: "fixture-lead",
  id: "fixture-user",
  roles: [],
};

const useEndpoint = mock<
  (
    endpoint: SkillEndpoint,
    options: UseEndpointOptions<SkillEndpoint>,
  ) => Record<string, never>
>(() => ({}));

void mock.module("next-vibe/unified-ui/hooks/use-endpoint", () => ({
  useEndpoint,
}));

describe("isValidSkillLookupId", () => {
  it("accepts canonical slugs, merged variants, UUIDs, and legacy aliases", () => {
    expect(isValidSkillLookupId("thea")).toBe(true);
    expect(isValidSkillLookupId("thea__cheap-smart")).toBe(true);
    expect(isValidSkillLookupId("no-skill")).toBe(true);
    expect(isValidSkillLookupId("4chan")).toBe(true);
    expect(isValidSkillLookupId("devil'sAdvocate")).toBe(true);
    expect(isValidSkillLookupId("freeSpeechActivist")).toBe(true);
    expect(isValidSkillLookupId("researcher-budget")).toBe(true);
    expect(parseSkillId("thea-oracle")).toEqual({
      skillId: "thea",
      variantId: "oracle",
    });
    expect(isValidSkillLookupId("thea__cheapSmart")).toBe(true);
    expect(isValidSkillLookupId(crypto.randomUUID())).toBe(true);
    expect(isValidSkillLookupId(`${crypto.randomUUID()}__default`)).toBe(true);
  });

  it("rejects display names with spaces, paths, placeholders, and removed bots", () => {
    expect(isValidSkillLookupId(undefined)).toBe(false);
    expect(isValidSkillLookupId(null)).toBe(false);
    expect(isValidSkillLookupId("")).toBe(false);
    expect(isValidSkillLookupId("null")).toBe(false);
    expect(isValidSkillLookupId("undefined")).toBe(false);
    expect(isValidSkillLookupId("Custom skill display name!")).toBe(false);
    expect(isValidSkillLookupId("A 33-character skill display name")).toBe(
      false,
    );
    expect(isValidSkillLookupId("/skills/example.md")).toBe(false);
    expect(isValidSkillLookupId("skills\\thea")).toBe(false);
    expect(isValidSkillLookupId("gaming-bot")).toBe(false);
    expect(isValidSkillLookupId("politics-bot")).toBe(false);
    expect(isValidSkillLookupId("thea__Bad Variant")).toBe(false);
    expect(isValidSkillLookupId("a".repeat(257))).toBe(false);
  });
});

describe("useSkill", () => {
  it("disables GET for malformed or removed skill references and clears the path param", async () => {
    const { useSkill } = await import("./hooks");

    let shown: SkillFacts | undefined;
    function Harness({ skillId }: { skillId: string | undefined }): null {
      shown = useSkill(skillId, user, logger).read.data;
      return null;
    }

    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: {},
      configurable: true,
    });
    try {
      for (const badId of [
        "Custom skill display name",
        "/skills/example.md",
        "gaming-bot",
        "null",
        undefined,
      ]) {
        useEndpoint.mockClear();
        renderToStaticMarkup(<Harness skillId={badId} />);
        expect(useEndpoint.mock.lastCall?.[1]).toMatchObject({
          read: {
            queryOptions: { enabled: false },
            urlPathParams: { id: "" },
          },
        });
      }

      for (const builtInId of [
        "thea",
        "thea__brilliant",
        "thea__uncensored",
        "thea__cheap-smart",
        "thea-oracle",
        "devil'sAdvocate",
      ]) {
        useEndpoint.mockClear();
        renderToStaticMarkup(<Harness skillId={builtInId} />);
        // Nothing asked and nothing written under the skill's own cache entry:
        // the details and the edit form read their prompt from there.
        expect(useEndpoint.mock.lastCall?.[1]).toMatchObject({
          read: {
            queryOptions: { enabled: false },
            urlPathParams: { id: "" },
          },
        });
        expect(
          useEndpoint.mock.lastCall?.[1]?.read?.initialData,
        ).toBeUndefined();
        expect(shown?.name).toBeTruthy();
        expect(shown?.variants.length).toBeGreaterThan(0);
        expect(Object.keys(shown ?? {})).not.toContain("systemPrompt");
      }

      for (const customId of ["custom-user-skill", crypto.randomUUID()]) {
        useEndpoint.mockClear();
        renderToStaticMarkup(<Harness skillId={customId} />);
        const callOptions = useEndpoint.mock.lastCall?.[1];
        expect(callOptions).toMatchObject({
          read: {
            queryOptions: { enabled: true, staleTime: 5 * 60 * 1000 },
            urlPathParams: { id: customId },
          },
        });
        expect(callOptions?.read?.initialData).toBeUndefined();
      }
    } finally {
      Object.defineProperty(globalThis, "window", {
        value: originalWindow,
        configurable: true,
      });
    }
  });
});
