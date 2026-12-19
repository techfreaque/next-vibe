import favoriteDefinitions from "next-vibe/agent/skills/favorites/[id]/definition";
import favoritesDefinitions from "next-vibe/agent/skills/favorites/definition";
import { describe, expect, it } from "vitest";

import { withRecordPrefill } from "./resolve-endpoint";

describe("withRecordPrefill", () => {
  it("gives a URL-restored record edit entry the GET of its path", async () => {
    const entry = await withRecordPrefill({
      endpoint: favoriteDefinitions.PATCH,
      params: { urlPathParams: { id: "my-favorite" } },
      timestamp: 1,
    });
    expect(entry.prefillFromGet).toBe(true);
    expect(entry.getEndpoint?.method).toBe("GET");
    expect(entry.getEndpoint?.path).toEqual(favoriteDefinitions.GET.path);
  });

  it("leaves entries without a record id alone", async () => {
    const entry = {
      endpoint: favoriteDefinitions.PATCH,
      params: {},
      timestamp: 1,
    };
    expect(await withRecordPrefill(entry)).toBe(entry);
  });

  it("leaves non-PATCH entries alone", async () => {
    const entry = {
      endpoint: favoritesDefinitions.GET,
      params: {},
      timestamp: 1,
    };
    expect(await withRecordPrefill(entry)).toBe(entry);
  });
});
