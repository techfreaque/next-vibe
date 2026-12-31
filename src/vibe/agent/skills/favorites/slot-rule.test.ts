import { describe, expect, it } from "bun:test";

import { ChatModelId } from "../../ai-stream/models";
import { findSlot, pickSlot } from "./slot-rule";

const model = ChatModelId.KIMI_K3;
const other = ChatModelId.GEMINI_4_NEON;
const plain = {
  id: "coder",
  rowId: "row-plain",
  skillId: "coder__deepseek",
  modelId: model,
};
const tuned = { ...plain, id: "coder-2", rowId: "row-tuned" };
const researcher = {
  id: "researcher",
  rowId: "row-researcher",
  skillId: "researcher__fast",
  modelId: other,
};
const turn = {
  slots: [plain, tuned, researcher],
  rememberedId: null,
  accountId: null,
  skill: "coder__deepseek",
  modelId: model,
};

describe("pickSlot", () => {
  it("uses the slot the chat remembers, by row id or slug, among equal ones", () => {
    for (const rememberedId of ["row-tuned", "coder-2"]) {
      expect(pickSlot({ ...turn, rememberedId })).toBe(tuned);
    }
  });

  it("puts the chat's slot ahead of the account's", () => {
    expect(
      pickSlot({ ...turn, rememberedId: "row-tuned", accountId: "coder" }),
    ).toBe(tuned);
  });

  it("keeps the remembered slot when the chat runs another model or variant", () => {
    expect(
      pickSlot({
        ...turn,
        rememberedId: "row-tuned",
        skill: "coder__kimi",
        modelId: other,
      }),
    ).toBe(tuned);
  });

  it("drops a remembered slot that is gone or now of another skill", () => {
    const slots = [plain, researcher];
    expect(pickSlot({ ...turn, slots, rememberedId: "row-tuned" })).toBe(plain);
    expect(pickSlot({ ...turn, slots, rememberedId: "row-researcher" })).toBe(
      plain,
    );
  });

  it("gives a new chat the account's slot of the turn's skill only", () => {
    expect(pickSlot({ ...turn, accountId: "coder-2" })).toBe(tuned);
    expect(pickSlot({ ...turn, accountId: "coder__deepseek" })).toBe(plain);
    expect(pickSlot({ ...turn, accountId: "researcher" })).toBeNull();
    expect(pickSlot({ ...turn, accountId: "researcher", skill: null })).toBe(
      researcher,
    );
  });

  it("without a remembered slot takes the only one that fits skill and model", () => {
    const slots = [plain, researcher];
    expect(pickSlot({ ...turn, slots })).toBe(plain);
    expect(pickSlot(turn)).toBeNull();
    expect(pickSlot({ ...turn, slots, modelId: other })).toBeNull();
    expect(pickSlot({ ...turn, slots, modelId: null })).toBeNull();
    expect(pickSlot({ ...turn, slots, modelId: undefined })).toBe(plain);
    expect(pickSlot({ ...turn, slots, skill: "coder__kimi" })).toBeNull();
  });
});

describe("findSlot", () => {
  it("finds a saved slot by slug, row id or the merged skill id", () => {
    expect(findSlot(turn.slots, "coder-2")).toBe(tuned);
    expect(findSlot(turn.slots, "row-tuned")).toBe(tuned);
    expect(findSlot(turn.slots, "researcher__fast")).toBe(researcher);
  });

  it("finds nothing for an id without a saved slot", () => {
    expect(findSlot([], "thea__uncensored")).toBeNull();
    expect(findSlot(turn.slots, "deleted")).toBeNull();
    expect(findSlot(turn.slots, "")).toBeNull();
    expect(findSlot(turn.slots, null)).toBeNull();
  });
});
