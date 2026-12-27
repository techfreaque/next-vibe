import { describe, expect, it } from "bun:test";
import settingsDefinition from "next-vibe/agent/chat/settings/definition";
import messagesDefinition from "next-vibe/agent/chat/threads/[threadId]/messages/definition";
import skillDefinition from "next-vibe/agent/skills/[id]/definition";
import { WidgetDataSchema } from "next-vibe/core/utils/json";

import { pickFormPrefill } from "./endpoint-utils";

describe("pickFormPrefill", () => {
  it("keeps a chat's messages out of the hidden form that posts one", () => {
    // Prod React #185: this used to be the whole list, on every streamed word.
    const answer = WidgetDataSchema.parse(
      messagesDefinition.GET.examples.responses.default,
    );
    expect(answer).toHaveProperty("messages");
    expect(pickFormPrefill(answer, messagesDefinition.POST)).toBeUndefined();
  });

  it("fills an edit form with the values it edits", () => {
    expect(
      pickFormPrefill(
        { selectedSkill: "thea", notAField: 1 },
        settingsDefinition.POST,
      ),
    ).toEqual({ selectedSkill: "thea" });
    expect(
      pickFormPrefill({ name: "Coder", tagline: null }, skillDefinition.PATCH),
    ).toEqual({ name: "Coder", tagline: null });
  });

  it("ignores an answer that is not an object", () => {
    expect(pickFormPrefill(["name"], skillDefinition.PATCH)).toBeUndefined();
  });
});
