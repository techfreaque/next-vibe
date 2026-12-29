/**
 * Coding skills keep code verbatim across turns.
 *
 * Support report 2026-12-19: Uncensored Coder threads compacted before almost
 * every turn (322 compactions in 334 turns). After a 30K-token code answer the
 * next prompt was ~66K tokens, above the 32K global default of that time, so the summary
 * replaced the code the model had just written and the model asked for it
 * again. Coding skills now carry CODING_COMPACT_TRIGGER, and the cascade finds
 * it for every variant id ("uncensored-coder__glm"). Pure, no network.
 */

import { describe, expect, it } from "bun:test";

import { DEFAULT_SKILLS } from "../../../skills/config";
import { SkillCategory } from "../../../skills/enum";
import { buildDefaultSkillFacts } from "../../../skills/default-skills/_shared/default-skill-response";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import {
  CODING_COMPACT_TRIGGER,
  COMPACT_TRIGGER,
  getCompactTriggerCap,
} from "../run-state/constants";
import { resolveEffectiveCompactTrigger } from "./compact-trigger";

const CODER_MODELS = [
  ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
  ChatModelId.GLM_5_3_UNCENSORED,
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  ChatModelId.GLM_5_3_FLASH_UNCENSORED,
];

const CODER_SKILL_IDS = [
  "uncensored-coder",
  "uncensored-coder__kimi",
  "uncensored-coder__glm",
  "coder",
  "hacker",
  "technical",
  "code-architect",
];

describe("coding skill compact trigger", () => {
  it("applies to every Uncensored Coder variant model and variant id", () => {
    for (const modelId of CODER_MODELS) {
      const modelConfig = getChatModelById(modelId);
      expect(getCompactTriggerCap(modelConfig.contextWindow)).toBeGreaterThan(
        CODING_COMPACT_TRIGGER,
      );
      for (const skill of CODER_SKILL_IDS) {
        expect(
          resolveEffectiveCompactTrigger({
            modelConfig,
            favorite: null,
            customSkill: null,
            skill,
          }),
        ).toBe(CODING_COMPACT_TRIGGER);
      }
    }
  });

  it("keeps a 30 KB upload plus a 32K-token answer below the trigger", () => {
    // Prompt sizes seen in the report right after a full code answer.
    const observedNextPrompt = 68_418;
    expect(observedNextPrompt).toBeLessThan(CODING_COMPACT_TRIGGER);
  });

  it("every user-facing coding skill sets its own trigger", () => {
    const coding = DEFAULT_SKILLS.filter(
      (skill) => skill.category === SkillCategory.CODING,
    ).map((skill) => skill.id);
    for (const id of [
      "uncensored-coder",
      "coder",
      "hacker",
      "technical",
      "code-architect",
    ]) {
      expect(coding).toContain(id);
      expect(
        DEFAULT_SKILLS.find((skill) => skill.id === id)?.compactTrigger,
      ).toBe(CODING_COMPACT_TRIGGER);
    }
  });

  it("favorite override wins, other skills keep the global default", () => {
    const modelConfig = getChatModelById(ChatModelId.GLM_5_3_UNCENSORED);
    expect(
      resolveEffectiveCompactTrigger({
        modelConfig,
        favorite: { compactTrigger: 50_000 },
        customSkill: null,
        skill: "uncensored-coder__glm",
      }),
    ).toBe(50_000);
    expect(
      resolveEffectiveCompactTrigger({
        modelConfig,
        favorite: null,
        customSkill: null,
        skill: "thea",
      }),
    ).toBe(COMPACT_TRIGGER);
    expect(
      resolveEffectiveCompactTrigger({
        modelConfig,
        favorite: null,
        customSkill: { compactTrigger: 90_000 },
        skill: "my-custom-skill",
      }),
    ).toBe(90_000);
  });

  it("small context windows still clamp to 70% of the window", () => {
    expect(
      resolveEffectiveCompactTrigger({
        modelConfig: { contextWindow: 65_536 },
        favorite: null,
        customSkill: null,
        skill: "uncensored-coder",
      }),
    ).toBe(getCompactTriggerCap(65_536));
  });

  it("the skill detail shows the coding trigger instead of the global default", () => {
    expect(
      buildDefaultSkillFacts("uncensored-coder__glm", "en-GLOBAL")
        ?.compactTrigger,
    ).toBe(CODING_COMPACT_TRIGGER);
    expect(buildDefaultSkillFacts("thea", "en-GLOBAL")?.compactTrigger).toBe(
      null,
    );
  });

  it("the Hacker variants and the fiction skills run on the default", () => {
    const modelConfig = getChatModelById(ChatModelId.GLM_5_3_UNCENSORED);
    for (const skill of [
      "thea__hacker",
      "thea__hacker-cheap",
      "hermes__hacker",
      "hermes__hacker-cheap",
      "storyteller",
      "uncensored-writer__deep",
    ]) {
      expect(
        resolveEffectiveCompactTrigger({
          modelConfig,
          favorite: null,
          customSkill: null,
          skill,
        }),
      ).toBe(COMPACT_TRIGGER);
    }
  });

  it("every built-in variant resolves one trigger within its model's cap, and the detail shows the same", () => {
    for (const skill of DEFAULT_SKILLS) {
      for (const variant of skill.variants) {
        const id = `${skill.id}__${variant.id}`;
        const configured =
          buildDefaultSkillFacts(id, "en-GLOBAL")?.compactTrigger ??
          COMPACT_TRIGGER;
        for (const contextWindow of [32_768, 65_536, 1_000_000]) {
          expect(
            resolveEffectiveCompactTrigger({
              modelConfig: { contextWindow },
              favorite: null,
              customSkill: null,
              skill: id,
            }),
          ).toBe(Math.min(configured, getCompactTriggerCap(contextWindow)));
        }
      }
    }
  });

  it("the default is 90K and never more than a small window allows", () => {
    const resolve = (contextWindow: number): number =>
      resolveEffectiveCompactTrigger({
        modelConfig: { contextWindow },
        favorite: null,
        customSkill: null,
        skill: "hermes__hacker",
      });
    expect(resolve(1_000_000)).toBe(90_000);
    expect(resolve(131_072)).toBe(90_000);
    expect(resolve(128_000)).toBe(getCompactTriggerCap(128_000));
    expect(resolve(32_768)).toBe(getCompactTriggerCap(32_768));
  });

  it("a slow route's cap applies whatever the skill asks for", () => {
    expect(
      resolveEffectiveCompactTrigger({
        modelConfig: {
          contextWindow: 262_144,
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "TEE/qwen4-35b-a3b-uncensored",
        },
        favorite: null,
        customSkill: null,
        skill: "thea__hacker-cheap",
      }),
    ).toBe(24_000);
  });
});
