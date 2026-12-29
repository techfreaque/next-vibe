import type { UncensoredModelMethod } from "next-vibe/agent/models/models";
import type { ContentLevelValue } from "next-vibe/agent/skills/enum";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import type { SkillMessagePrice } from "./message-price";

export interface ResolvedVariantInfo {
  id: string;
  displayName: string | null;
  description: string | null;
  strength: string | null;
  weakness: string | null;
  isDefault: boolean;
  chatModelName: string | null;
  /** Public /models/<slug> page of the chat model, null when it has none. */
  chatModelSlug: string | null;
  chatModelContent: typeof ContentLevelValue | null;
  chatModelUncensoredMethod: UncensoredModelMethod | null;
  chatMessagePrice: SkillMessagePrice | null;
}

export interface ResolvedSkillModels {
  variants: ResolvedVariantInfo[];
}

export interface LeadMagnetConfigData {
  headline: string | null;
  buttonText: string | null;
}

export interface SkillFaqItem {
  question: string;
  answer: string;
}

export interface RelatedSkill {
  id: string;
  name: string;
  tagline: string | null;
  icon: IconKey | null;
}
