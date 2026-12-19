/**
 * Per-thread model/skill selection.
 *
 * Support report: a researcher thread, then a new chat with coder, then back
 * to the researcher thread showed coder selected, and the next message ran
 * (and was billed) as coder. Each thread must keep its own selection; a new
 * chat's pick must not change existing threads, and an in-thread change must
 * not change the new-chat default.
 */

import { afterEach, describe, expect, it } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import { ChatMessageRole } from "../enum";
import {
  type ChatSelection,
  planThreadSelection,
  resolveThreadSelection,
  type SelectionFavoriteCard,
  type SelectionSourceMessage,
  threadLastSelection,
  threadSelectionMemory,
  type ThreadSelectionCursor,
} from "./thread-selection";

const RESEARCHER_THREAD = "00000000-0000-4000-8000-0000000000a1";
const OTHER_THREAD = "00000000-0000-4000-8000-0000000000a2";

const researcherFav: SelectionFavoriteCard = {
  id: "researcher",
  skillId: "researcher",
  modelId: ChatModelId.KIMI_K3,
};
const researcherBudgetFav: SelectionFavoriteCard = {
  id: "researcher-budget",
  skillId: "researcher__budget",
  modelId: ChatModelId.GEMINI_4_NEON,
};
const coderFav: SelectionFavoriteCard = {
  id: "coder",
  skillId: "coder",
  modelId: ChatModelId.GEMINI_4_NEON,
};
const favorites = [coderFav, researcherBudgetFav, researcherFav];

const researcherSelection: ChatSelection = {
  activeFavoriteId: "researcher",
  selectedSkill: "researcher",
  selectedModel: ChatModelId.KIMI_K3,
};
const coderSelection: ChatSelection = {
  activeFavoriteId: "coder",
  selectedSkill: "coder",
  selectedModel: ChatModelId.GEMINI_4_NEON,
};

function reply(
  skill: string | null,
  model: ChatModelId,
  createdAt: string,
): SelectionSourceMessage {
  return { role: ChatMessageRole.ASSISTANT, skill, model, createdAt };
}

const researcherThreadMessages: SelectionSourceMessage[] = [
  {
    role: ChatMessageRole.USER,
    skill: null,
    model: null,
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  reply("researcher", ChatModelId.KIMI_K3, "2026-12-18T10:00:05.000Z"),
];

const usable = (): boolean => true;

/** Drives planThreadSelection like the hook: one pass per render. */
function makeView(): {
  pass: (p: {
    threadId: string | null;
    current: ChatSelection;
    messages?: SelectionSourceMessage[];
    ownThread?: boolean;
  }) => ChatSelection | null;
} {
  let cursor: ThreadSelectionCursor = { restoredFor: null, observed: null };
  return {
    pass: ({ threadId, current, messages, ownThread }) => {
      const result = planThreadSelection({
        cursor,
        threadId,
        ownThread: ownThread ?? true,
        messages,
        favorites,
        current,
        isUsableModel: usable,
      });
      cursor = result.cursor;
      return result.apply;
    },
  };
}

afterEach(() => {
  threadSelectionMemory.reset();
});

describe("threadLastSelection", () => {
  it("takes the latest AI reply's skill and model", () => {
    expect(
      threadLastSelection([
        reply("coder", ChatModelId.GEMINI_4_NEON, "2026-12-18T09:00:00.000Z"),
        ...researcherThreadMessages,
      ]),
    ).toEqual({ skill: "researcher", model: ChatModelId.KIMI_K3 });
  });

  it("reads a reply without a skill as the no-skill mode", () => {
    expect(
      threadLastSelection([
        reply(null, ChatModelId.KIMI_K3, "2026-12-18T09:00:00.000Z"),
      ]),
    ).toEqual({ skill: "default", model: ChatModelId.KIMI_K3 });
  });

  it("is null for a thread without AI replies", () => {
    expect(threadLastSelection([researcherThreadMessages[0]!])).toBeNull();
  });
});

describe("resolveThreadSelection", () => {
  it("picks the favorite of the same skill variant", () => {
    expect(
      resolveThreadSelection({
        last: { skill: "researcher__budget", model: ChatModelId.GEMINI_4_NEON },
        favorites,
        isUsableModel: usable,
      }),
    ).toEqual({
      activeFavoriteId: "researcher-budget",
      selectedSkill: "researcher__budget",
      selectedModel: ChatModelId.GEMINI_4_NEON,
    });
  });

  it("keeps the thread's model even when the favorite pins another", () => {
    expect(
      resolveThreadSelection({
        last: { skill: "researcher", model: ChatModelId.GEMINI_4_NEON },
        favorites: [researcherFav],
        isUsableModel: usable,
      }),
    ).toEqual({
      activeFavoriteId: "researcher",
      selectedSkill: "researcher",
      selectedModel: ChatModelId.GEMINI_4_NEON,
    });
  });

  it("falls back to the favorite's model when the thread's model is retired", () => {
    expect(
      resolveThreadSelection({
        last: { skill: "researcher", model: ChatModelId.UNCENSORED_LM_V1_2 },
        favorites: [researcherFav],
        isUsableModel: (id) => id !== ChatModelId.UNCENSORED_LM_V1_2,
      }).selectedModel,
    ).toBe(ChatModelId.KIMI_K3);
  });

  it("selects the skill without a favorite when none exists", () => {
    expect(
      resolveThreadSelection({
        last: { skill: "translator", model: ChatModelId.KIMI_K3 },
        favorites,
        isUsableModel: usable,
      }),
    ).toEqual({
      activeFavoriteId: null,
      selectedSkill: "translator",
      selectedModel: ChatModelId.KIMI_K3,
    });
  });
});

describe("planThreadSelection (support report flow)", () => {
  it("restores the researcher thread after a coder new chat", () => {
    // 1. Researcher thread open with researcher selected.
    const thread = makeView();
    expect(
      thread.pass({
        threadId: RESEARCHER_THREAD,
        current: researcherSelection,
        messages: researcherThreadMessages,
      }),
    ).toBeNull();

    // 2. New chat, the user picks coder there (becomes the default).
    const newChat = makeView();
    expect(
      newChat.pass({ threadId: null, current: researcherSelection }),
    ).toBeNull();
    expect(newChat.pass({ threadId: null, current: coderSelection })).toBeNull();

    // 3. Back to the researcher thread: researcher comes back.
    const reopened = makeView();
    expect(
      reopened.pass({ threadId: RESEARCHER_THREAD, current: coderSelection }),
    ).toBeNull(); // messages still loading
    expect(
      reopened.pass({
        threadId: RESEARCHER_THREAD,
        current: coderSelection,
        messages: researcherThreadMessages,
      }),
    ).toEqual(researcherSelection);

    // 4. The next new chat starts from coder, the user's own pick.
    const nextNewChat = makeView();
    expect(
      nextNewChat.pass({ threadId: null, current: researcherSelection }),
    ).toEqual(coderSelection);
  });

  it("a change inside a thread stays with that thread", () => {
    const thread = makeView();
    thread.pass({
      threadId: RESEARCHER_THREAD,
      current: researcherSelection,
      messages: researcherThreadMessages,
    });
    // The user switches to coder inside the researcher thread (not sent yet).
    expect(
      thread.pass({ threadId: RESEARCHER_THREAD, current: coderSelection }),
    ).toBeNull();

    // Another thread restores its own selection.
    const other = makeView();
    expect(
      other.pass({
        threadId: OTHER_THREAD,
        current: coderSelection,
        messages: researcherThreadMessages.map((m) => ({ ...m })),
      }),
    ).toEqual(researcherSelection);

    // Back to the first thread: its unsent in-thread choice (coder) returns.
    const back = makeView();
    expect(
      back.pass({
        threadId: RESEARCHER_THREAD,
        current: researcherSelection,
        messages: researcherThreadMessages,
      }),
    ).toEqual(coderSelection);

    // New chat: the default from before any thread (researcher) returns,
    // not the in-thread coder choice.
    const newChat = makeView();
    expect(newChat.pass({ threadId: null, current: coderSelection })).toEqual(
      researcherSelection,
    );
  });

  it("the restore's own settings write does not count as a user change", () => {
    const reopened = makeView();
    reopened.pass({
      threadId: RESEARCHER_THREAD,
      current: coderSelection,
      messages: researcherThreadMessages,
    });
    // Async apply lands: settings now researcher.
    reopened.pass({
      threadId: RESEARCHER_THREAD,
      current: researcherSelection,
    });
    expect(threadSelectionMemory.getThreadChoice(RESEARCHER_THREAD)).toEqual(
      researcherSelection,
    );
  });

  it("a new-chat view that re-runs while a thread opens keeps the default", () => {
    const newChat = makeView();
    expect(newChat.pass({ threadId: null, current: coderSelection })).toBeNull();
    const thread = makeView();
    expect(
      thread.pass({
        threadId: RESEARCHER_THREAD,
        current: coderSelection,
        messages: researcherThreadMessages,
      }),
    ).toEqual(researcherSelection);
    // The new-chat view has not unmounted yet and runs again.
    expect(newChat.pass({ threadId: null, current: coderSelection })).toBeNull();
    expect(threadSelectionMemory.getNewChatDefault()).toEqual(coderSelection);
  });

  it("never adopts another member's thread selection", () => {
    const view = makeView();
    expect(
      view.pass({
        threadId: RESEARCHER_THREAD,
        current: coderSelection,
        messages: researcherThreadMessages,
        ownThread: false,
      }),
    ).toBeNull();
  });

  it("an empty thread keeps the current selection", () => {
    const view = makeView();
    expect(
      view.pass({
        threadId: RESEARCHER_THREAD,
        current: coderSelection,
        messages: [],
      }),
    ).toBeNull();
  });
});
