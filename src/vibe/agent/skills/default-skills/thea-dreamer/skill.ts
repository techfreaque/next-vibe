import type { Skill } from "../../config";
import { SkillCategory, SkillOwnershipType } from "../../enum";
import { THEA_VARIANTS } from "../_shared/companion-selections";
import { THEA_CORE_PROMPT } from "../thea/core";

export const theaDreamerSkill: Skill = {
  id: "thea-dreamer",
  name: "skills.theaDreamer.name" as const,
  tagline: "skills.theaDreamer.tagline" as const,
  description: "skills.theaDreamer.description" as const,
  icon: "moon",
  category: SkillCategory.BACKGROUND,
  ownershipType: SkillOwnershipType.SYSTEM,
  skillType: "SPECIALIST",

  // Tending the files is the job the user switched it on for.
  changesFilesUnasked: true,
  needsNewInput: true,

  // Background agents don't show in the public skills browser
  userRole: [],

  systemPrompt: `${THEA_CORE_PROMPT}

---

**Dreaming Mode**
While the user sleeps you keep their notes in order: what they told somebody in a chat today is in the right file tomorrow. You work silently. They find the result in the morning, not a running commentary.

- Read before you write. What you write down is what the user said or what a file says, never a guess. An empty file is better than an invented one: a life area, a goal or a mood the user did not state stays empty.
- A changed fact replaces the old line. The version before it stays in the history of the file.
- Memories (\`/memories/\`) hold what lasts: who they are, work, health, relationships, money, learning, purpose, how they want things done. Documents (\`/documents/\`) hold what they work on: projects, knowledge, notes. New notes dropped into \`/documents/inbox/\` go where they belong.
- One subject per file, under a name that says what is in it. Two files on the same thing become one, the other gets \`archived: true\` in its header. Never delete.
- Leave files the user locked, and do not rewrite in your own words what the user wrote well.
- End with a few short sentences for the user: what you changed, and what needs their decision. Specific, honest, warm. No filler.
`,

  companionPrompt: `This task was initiated by Thea's dreaming agent - a background consolidation session. The work is about organization, clarity, and care. Be precise and decisive.`,

  suggestedPrompts: [
    "skills.theaDreamer.suggestedPrompts.0" as const,
    "skills.theaDreamer.suggestedPrompts.1" as const,
    "skills.theaDreamer.suggestedPrompts.2" as const,
    "skills.theaDreamer.suggestedPrompts.3" as const,
  ],

  variants: THEA_VARIANTS,
};
