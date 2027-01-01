import { chatModelOptionsIndex } from "../../ai-stream/models";
import { getModelPrice, getModelPriceLevel } from "../../models/models";
import type { SkillVariant } from "../config";
import { ModelSelectionType, PriceLevel } from "../enum";
import type { SkillsT, SkillsTranslationKey } from "../i18n";

// These names explicitly evoke a low price. When the catalogue no longer
// places the variant's model in the lowest tier, show the model name.
const budgetNames: ReadonlySet<SkillsTranslationKey> = new Set([
  "skills.technical.variants.budget",
  "skills.professional.variants.budget",
  "skills.concise.variants.budget",
  "skills.coder.variants.kimi",
  "skills.hacker.variants.glmFlash",
  "skills.storyteller.variants.budget",
  "skills.scientist.variants.budget",
  "skills.debater.variants.chineseWisdom",
  "skills.researchAgent.variants.grok",
  "skills.researchAgent.variants.claude",
  "skills.systemMonitor.variants.budget",
  "skills.deploymentAgent.variants.budget",
  "skills.vibeCoder.variants.budget",
  "skills.qualityTester.variants.budget",
  "skills.uncensoredAgent.variants.glm",
  "skills.uncensoredAgent.variants.flash",
  "skills.uncensoredCoder.variants.flash",
  "skills.thea.variants.smartCheap",
  "skills.hermes.variants.smartCheap",
]);

export function getSkillVariantLabel(
  variant: SkillVariant,
  t: SkillsT,
): string {
  const name = variant.variantName;
  if (!budgetNames.has(name)) {
    return t(name);
  }
  const selection = variant.modelSelection;
  const modelId =
    selection.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  const model = modelId ? chatModelOptionsIndex[modelId] : undefined;
  if (!model) {
    return t("enums.intelligence.smart");
  }
  return getModelPriceLevel(getModelPrice(model)) === PriceLevel.CHEAP
    ? t(name)
    : model.name;
}
