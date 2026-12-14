import { describe, expect, it } from "bun:test";

import { NO_SKILL_ID } from "../../agent/skills/constants";
import { recordedRevivalModel } from "./model-source";

describe("recordedRevivalModel (prod X3eTHnJMuNVw-0Md)", () => {
  const owned = {
    taskModelId: undefined,
    taskSkillId: undefined,
    toolRow: { threadId: "t1", model: "kimi-k3", skill: "hacker" },
    favoriteId: "thea__hacker",
    isPublic: false,
    threadOwnerId: "u1",
    userId: "u1",
    threadId: "t1",
  };

  it("recovers the original turn's model from the owned tool row when the task kept only a favorite", () => {
    expect(recordedRevivalModel(owned)).toEqual({
      modelId: "kimi-k3",
      skillId: "hacker",
    });
  });

  it("prefers the model and skill the task recorded", () => {
    expect(
      recordedRevivalModel({
        ...owned,
        taskModelId: "glm-5.3",
        taskSkillId: "coder",
      }),
    ).toEqual({ modelId: "glm-5.3", skillId: "coder" });
  });

  it("falls back to no skill when neither the task nor the row has one", () => {
    expect(
      recordedRevivalModel({
        ...owned,
        toolRow: { ...owned.toolRow, skill: null },
      }),
    ).toEqual({ modelId: "kimi-k3", skillId: NO_SKILL_ID });
  });

  it("never lends a model to public callers, foreign threads or rows from another thread", () => {
    expect(recordedRevivalModel({ ...owned, isPublic: true })).toBeNull();
    expect(recordedRevivalModel({ ...owned, threadOwnerId: "u2" })).toBeNull();
    expect(
      recordedRevivalModel({
        ...owned,
        toolRow: { ...owned.toolRow, threadId: "t2" },
      }),
    ).toBeNull();
    expect(
      recordedRevivalModel({ ...owned, favoriteId: undefined }),
    ).toBeNull();
    expect(
      recordedRevivalModel({
        ...owned,
        toolRow: { ...owned.toolRow, model: null },
      }),
    ).toBeNull();
  });
});
