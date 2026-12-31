import { describe, expect, it } from "bun:test";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";

import {
  AGENT_FOLLOW_ALIAS,
  AGENT_LIST_ALIAS,
  AGENT_SAY_ALIAS,
  AGENT_STOP_ALIAS,
  AI_RUN_ALIAS,
} from "../../../ai-stream/run/constants";
import {
  CORTEX_AUDIT_ALIAS,
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_EXEC_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_PIN_ALIAS,
  CORTEX_PROTECT_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_TERMINALS_ALIAS,
  CORTEX_TREE_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../../media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../../media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../../media/describe-video/constants";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../../media/music-generation/constants";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import { COMPANION_SKILLS, DEFAULT_SKILLS } from "../../config";
import { type SkillToolConfigItem, SKILLS_LIST_ALIAS, tool } from "../../constants";
import { delegationTools, workspaceTools } from "./workspace-tools";
import { SkillCategory } from "../../enum";
import { FAVORITES_LIST_ALIAS } from "../../favorites/constants";
import { skillListAllowsTool } from "../../resolve/tool-access";

const workspaceWhitelists: Partial<Record<string, SkillToolConfigItem[]>> = {
  "deployment-agent": workspaceTools("publish"),
  "public-curator": [...workspaceTools("edit"), tool(CORTEX_DELETE_ALIAS, true)],
  "rebuild-agent": workspaceTools("publish"),
  "research-agent": [...workspaceTools("edit"), tool(CORTEX_DELETE_ALIAS, true)],
  "stats-analyst": workspaceTools("publish"),
  "thea-mama": [
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_TREE_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_EDIT_ALIAS),
    tool(CORTEX_DELETE_ALIAS, true),
  ],
  "vibe-coder": [...workspaceTools("machine"), tool(CORTEX_DELETE_ALIAS, true)],
};

const workspacePins: Partial<Record<string, SkillToolConfigItem[]>> = {
  "code-architect": [
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_EDIT_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_SEARCH_ALIAS),
  ],
  "thea-mama": [tool(CORTEX_WRITE_ALIAS), tool(CORTEX_TREE_ALIAS)],
};

describe("default skill execution tools", () => {
  // T-228/T-230: pinned tools are what the model sees; a whitelisted-only
  // Run Code or AI-Run is invisible and the model tells the user it is missing.
  for (const skill of [...DEFAULT_SKILLS, ...COMPANION_SKILLS]) {
    it(`${skill.id} pins every whitelisted run-code and ai-run`, () => {
      if (!skill.pinnedTools) {
        return;
      }
      const pinned = new Set(skill.pinnedTools.map((item) => item.toolId));
      const missing = (skill.availableTools ?? [])
        .map((item) => item.toolId)
        .filter((id) => /^(run_code|run-code|ai-run)$/.test(id) && !pinned.has(id));
      expect(missing).toEqual([]);
    });

    // T-250: ai-run alone cannot name an agent or collect a detached answer.
    it(`${skill.id} lists ai-run only with the tools it depends on`, () => {
      const listed = new Set(
        (skill.availableTools ?? []).map((item) => item.toolId),
      );
      if (!listed.has(AI_RUN_ALIAS)) {
        return;
      }
      expect(
        delegationTools()
          .map((item) => item.toolId)
          .filter((id) => !listed.has(id)),
      ).toEqual([]);
    });
  }

  it("hands work to other agents with every tool it takes", () => {
    expect(delegationTools().map((item) => item.toolId)).toEqual([
      AI_RUN_ALIAS,
      AWAIT_TASK_ALIAS,
      AGENT_SAY_ALIAS,
      AGENT_STOP_ALIAS,
      AGENT_LIST_ALIAS,
      AGENT_FOLLOW_ALIAS,
      SKILLS_LIST_ALIAS,
      FAVORITES_LIST_ALIAS,
    ]);
  });
});

describe("default skill media tools", () => {
  // T-148: the fan fiction skill picked an image model but its list left the
  // image tool out, and support told a user it illustrates stories.
  // skill-creator is a setup assistant: it builds skills, not media.
  const storySkills = DEFAULT_SKILLS.filter(
    (skill) =>
      (skill.category === SkillCategory.CREATIVE ||
        skill.category === SkillCategory.ROLEPLAY) &&
      skill.id !== "skill-creator",
  );
  for (const skill of storySkills) {
    it(`${skill.id} can draw with the image model it picks`, () => {
      expect(skillListAllowsTool(skill.availableTools, IMAGE_GEN_ALIAS)).toBe(
        true,
      );
    });
  }

  // A chat that moved to it from another skill was refused describe_video.
  it("uncensored-agent can look at the media it makes", () => {
    const skill = DEFAULT_SKILLS.find((item) => item.id === "uncensored-agent");
    for (const alias of [
      DESCRIBE_IMAGE_ALIAS,
      DESCRIBE_VIDEO_ALIAS,
      DESCRIBE_AUDIO_ALIAS,
    ]) {
      expect(skillListAllowsTool(skill?.availableTools, alias)).toBe(true);
    }
  });

  it("uncensored-agent can run the video and music models it picks", () => {
    const skill = DEFAULT_SKILLS.find((item) => item.id === "uncensored-agent");
    for (const alias of [VIDEO_GEN_ALIAS, MUSIC_GEN_ALIAS]) {
      expect(skillListAllowsTool(skill?.availableTools, alias)).toBe(true);
    }
  });

  it("names no image model for a skill whose list leaves the tool out", () => {
    expect(skillListAllowsTool([tool("web-search")], IMAGE_GEN_ALIAS)).toBe(
      false,
    );
    expect(skillListAllowsTool([], IMAGE_GEN_ALIAS)).toBe(false);
    expect(skillListAllowsTool(null, IMAGE_GEN_ALIAS)).toBe(true);
  });
});

describe("default skill Cortex tools", () => {
  it("keeps report, editing and directory permissions distinct", () => {
    const publish = [CORTEX_LIST_ALIAS, CORTEX_READ_ALIAS, CORTEX_WRITE_ALIAS];
    const edit = [
      ...publish,
      CORTEX_EDIT_ALIAS,
      CORTEX_PIN_ALIAS,
      CORTEX_PROTECT_ALIAS,
      CORTEX_AUDIT_ALIAS,
    ];
    const organize = [...edit, CORTEX_MOVE_ALIAS, CORTEX_MKDIR_ALIAS, CORTEX_SEARCH_ALIAS];
    const machine = [
      ...edit,
      CORTEX_EXEC_ALIAS,
      CORTEX_TERMINALS_ALIAS,
      CORTEX_SEARCH_ALIAS,
    ];
    for (const [capability, aliases] of [
      ["publish", publish],
      ["edit", edit],
      ["organize", organize],
      ["machine", machine],
    ] as const) {
      expect(workspaceTools(capability)).toEqual(aliases.map((alias) => tool(alias)));
    }
  });

  for (const skill of [...DEFAULT_SKILLS, ...COMPANION_SKILLS]) {
    it(`${skill.id} resolves the intended workspace permissions`, () => {
      const isCortex = (item: SkillToolConfigItem): boolean =>
        item.toolId.startsWith("cortex-");
      expect((skill.availableTools ?? []).filter(isCortex)).toEqual(
        workspaceWhitelists[skill.id] ?? [],
      );
      if (skill.id === "uncensored-coder") {
        expect(skill.availableTools).toBeUndefined();
        for (const { toolId } of workspaceTools("organize")) {
          expect(skillListAllowsTool(skill.availableTools, toolId)).toBe(true);
        }
      }
      expect((skill.pinnedTools ?? []).filter(isCortex)).toEqual(
        workspacePins[skill.id] ?? [],
      );
      expect((skill.deniedTools ?? []).filter(isCortex)).toEqual([]);
    });
  }
});
