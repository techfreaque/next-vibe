/**
 * The models a media content refusal offers (prod 2026-12-20 vy6UT_w2: the
 * video refusal named none and the calling model resent the refused call
 * four times).
 */
import { describe, expect, it } from "bun:test";

import { ContentLevel } from "../../skills/enum";
import { lessFilteredModelNames } from "./media-generation";

const pool = [
  { id: "veo", name: "Veo", content: ContentLevel.MAINSTREAM },
  { id: "open-a", name: "Open A", content: ContentLevel.OPEN },
  { id: "free-a", name: "Free A", content: ContentLevel.UNCENSORED },
  { id: "free-a", name: "Free A", content: ContentLevel.UNCENSORED },
  { id: "open-b", name: "Open B", content: ContentLevel.OPEN },
  { id: "free-b", name: "Free B", content: ContentLevel.UNCENSORED },
  { id: "main-b", name: "Main B", content: ContentLevel.MAINSTREAM },
];

describe("lessFilteredModelNames", () => {
  it("names only less filtered models, least filtered first, once each", () => {
    expect(
      lessFilteredModelNames(pool, { id: "veo", content: ContentLevel.MAINSTREAM }),
    ).toBe("Free A, Free B, Open A");
  });

  it("names nothing when no model is less filtered than the refused one", () => {
    expect(
      lessFilteredModelNames(pool, { id: "free-a", content: ContentLevel.UNCENSORED }),
    ).toBe("");
  });
});
