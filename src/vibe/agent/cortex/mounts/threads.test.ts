import { expect, it, mock } from "bun:test";

const select = mock(() => undefined);
void mock.module("next-vibe/database", () => ({ db: { select } }));

it("renders the newest messages, states the cut and skips empty placeholders", async () => {
  const { renderThreadMessages } = await import("./threads");
  const { ChatMessageRole } = await import("../../chat/enum");
  const { ChatModelId } = await import("../../ai-stream/models");
  const at = (minute: number): Date =>
    new Date(`2026-12-06T20:${String(minute).padStart(2, "0")}:00.000Z`);
  const lines = renderThreadMessages(
    [
      {
        role: ChatMessageRole.USER,
        content: "Write the handover",
        model: null,
        metadata: {},
        createdAt: at(25),
      },
      // Placeholder between sequential tool calls: no content.
      {
        role: ChatMessageRole.ASSISTANT,
        content: null,
        model: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
        metadata: {},
        createdAt: at(26),
      },
      {
        role: ChatMessageRole.ASSISTANT,
        content: "Handover written.",
        model: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
        metadata: {},
        createdAt: at(27),
      },
      {
        role: ChatMessageRole.ERROR,
        content: "Generation was stopped. Partial response has been saved.",
        model: null,
        metadata: {},
        createdAt: at(28),
      },
    ],
    219,
  );
  expect(lines[0]).toContain("215 earlier messages not shown");
  expect(lines.filter((line) => line.includes("**Assistant**"))).toHaveLength(
    1,
  );
  expect(lines.join("\n")).toContain("20:27");
  expect(lines.at(-1)).toContain("*[Error]* (2026-12-06 20:28)");
  expect(renderThreadMessages([], 0)).toEqual([]);
});

it("renders a stored tool call as a finished log entry, not a copyable call block", async () => {
  const { renderThreadMessages } = await import("./threads");
  const { ChatMessageRole } = await import("../../chat/enum");
  const lines = renderThreadMessages(
    [
      {
        role: ChatMessageRole.TOOL,
        content: null,
        model: null,
        metadata: {
          toolCall: {
            toolCallId: "call-1",
            toolName: "cortex-edit",
            args: { path: "/memories/a.md" },
            result: "ok",
          },
        },
        createdAt: new Date("2026-12-26T15:12:00.000Z"),
      },
    ],
    1,
  ).join("\n");
  expect(lines).toContain("Log entry, already executed at 2026-12-26 15:12");
  expect(lines).toContain("Never write a tool call or its result as text");
  expect(lines).not.toContain("**Tool**");
});

it("keeps only what was said, for a search result", async () => {
  const { conversationText, renderThreadMessages } = await import("./threads");
  const { ChatMessageRole } = await import("../../chat/enum");
  const createdAt = new Date("2026-12-26T15:12:00.000Z");
  const said = (role: "user" | "assistant", content: string) => ({
    role:
      role === "user" ? ChatMessageRole.USER : ChatMessageRole.ASSISTANT,
    content,
    model: null,
    metadata: {},
    createdAt,
  });
  const file = renderThreadMessages(
    [
      said("user", "Draw the flat.\n\nIn Graz, please."),
      {
        role: ChatMessageRole.TOOL,
        content: null,
        model: null,
        metadata: {
          toolCall: {
            toolCallId: "call-1",
            toolName: "generate_image",
            args: { prompt: "A flat in Graz" },
            result: "ok",
          },
        },
        createdAt,
      },
      said("assistant", "Here it is."),
    ],
    3,
  ).join("\n");
  expect(conversationText(`---\ntitle: "x"\n---\n${file}`)).toBe(
    "Draw the flat.\n\nIn Graz, please.\nHere it is.",
  );
});
