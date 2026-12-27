import { describe, expect, it } from "bun:test";

import { NO_DEADLINE_ROUTES } from "@/generated/endpoints/meta/no-deadline-routes";

import {
  createNoDeadlineMatcher,
  isNoDeadlineCall,
} from "./no-deadline-routes";

describe("no-deadline routes", () => {
  const matches = createNoDeadlineMatcher([
    ["POST", "vibe/agent/video-generation"],
    ["POST", "v1/chat/completions"],
    ["PATCH", "vibe/agent/chat/threads/[threadId]"],
  ]);

  it("matches the definition path behind /api/<locale>/ and bare", () => {
    expect(matches("POST", "/api/en-GLOBAL/vibe/agent/video-generation")).toBe(
      true,
    );
    expect(matches("POST", "/api/de-DE/vibe/agent/video-generation/")).toBe(
      true,
    );
    expect(matches("POST", "/v1/chat/completions")).toBe(true);
    expect(matches("post", "/api/en-US/v1/chat/completions")).toBe(true);
  });

  it("fills path parameters with one non-empty segment", () => {
    expect(matches("PATCH", "/api/en-US/vibe/agent/chat/threads/abc")).toBe(
      true,
    );
    expect(matches("PATCH", "/api/en-US/vibe/agent/chat/threads")).toBe(false);
    expect(matches("PATCH", "/api/en-US/vibe/agent/chat/threads/a/b")).toBe(
      false,
    );
  });

  it("keeps other methods and paths on the normal limits", () => {
    expect(matches("GET", "/api/en-US/vibe/agent/video-generation")).toBe(
      false,
    );
    expect(matches("POST", "/api/en-US/vibe/agent/video-generation/x")).toBe(
      false,
    );
    expect(matches("POST", "/api/en-US/upload")).toBe(false);
  });

  it("reads the generated list: every timeoutMs: 0 media generator is in it", async () => {
    const paths = NO_DEADLINE_ROUTES.map(
      ([method, path]) => `${method} ${path}`,
    );
    for (const path of [
      "POST vibe/agent/image-generation",
      "POST vibe/agent/video-generation",
      "POST vibe/agent/music-generation",
      "POST v1/chat/completions",
    ]) {
      expect(paths).toContain(path);
    }
    expect(
      await isNoDeadlineCall(
        "POST",
        "/api/en-GLOBAL/vibe/agent/video-generation",
      ),
    ).toEqual({ noDeadline: true });
    expect(
      await isNoDeadlineCall(
        "GET",
        "/api/en-GLOBAL/vibe/agent/video-generation",
      ),
    ).toEqual({ noDeadline: false });
  });
});
