import { describe, expect, it } from "bun:test";

import {
  classifyPlayRejection,
  describeAudioSource,
  isOwnTeardownAbort,
} from "./audio-diagnostics";

function domError(name: string, message: string): Error {
  const error = new Error(message);
  error.name = name;
  return error;
}

it("reports HTTP audio resource timing without including the URL query", () => {
  const src = "https://example.test/fixture.mp3?private=fixture-only";
  const audio = {
    currentSrc: src,
    src,
    canPlayType: (): "probably" => "probably",
  };
  const report = describeAudioSource(audio, src);
  expect(report).toMatchObject({
    srcPrefix: "https://example.test/fixture.mp3",
    browserTransportDetail: {
      audioResource: { resourceTimingPhase: "unavailable" },
    },
  });
  expect(JSON.stringify(report)).not.toContain("fixture-only");
  expect(
    describeAudioSource(audio, "data:audio/mpeg;base64,QQ=="),
  ).not.toHaveProperty("browserTransportDetail");
});

describe("isOwnTeardownAbort", () => {
  const abort = domError(
    "AbortError",
    "The play() request was interrupted by a call to pause().",
  );

  it("suppresses an AbortError caused by our own stop()", () => {
    expect(isOwnTeardownAbort(abort, true)).toBe(true);
  });

  it("keeps an AbortError we did not cause", () => {
    expect(isOwnTeardownAbort(abort, false)).toBe(false);
  });

  it("keeps non-abort rejections even after our stop()", () => {
    expect(
      isOwnTeardownAbort(domError("NotSupportedError", "no source"), true),
    ).toBe(false);
    expect(
      isOwnTeardownAbort(domError("NotAllowedError", "user gesture"), true),
    ).toBe(false);
  });

  it("keeps a missing error", () => {
    expect(isOwnTeardownAbort(null, true)).toBe(false);
  });
});

describe("classifyPlayRejection", () => {
  it("classifies AbortError as interrupted", () => {
    expect(classifyPlayRejection(domError("AbortError", "x"))).toBe(
      "interrupted",
    );
  });

  it("classifies NotAllowedError across Chrome, Safari, and Firefox messages as autoplay-policy", () => {
    expect(
      classifyPlayRejection(
        domError(
          "NotAllowedError",
          "play() can only be initiated by a user gesture.",
        ),
      ),
    ).toBe("autoplay-policy");
    expect(
      classifyPlayRejection(
        domError(
          "NotAllowedError",
          "The request is not allowed by the user agent or the platform in the current context, possibly because the user denied permission.",
        ),
      ),
    ).toBe("autoplay-policy");
    expect(
      classifyPlayRejection(
        domError(
          "Error",
          "play() failed because the user didn't interact with the document first.",
        ),
      ),
    ).toBe("autoplay-policy");
  });
});
