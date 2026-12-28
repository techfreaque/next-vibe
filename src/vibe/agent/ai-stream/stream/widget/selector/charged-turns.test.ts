import { expect, it } from "bun:test";

import messagesDefinition, {
  type MessageListResponseOutput,
} from "../../../../chat/threads/[threadId]/messages/definition";
import { ChatMessageRole } from "../../../../chat/enum";
import { ChatModelId } from "../../../models";
import { chargedTurns } from "./chat-price-provider";

type Message = MessageListResponseOutput["messages"][number];

const [example] = messagesDefinition.GET.responseSchema.parse(
  Object.values(messagesDefinition.GET.examples.responses ?? {}).find(
    (response) => response.messages.length > 0,
  ),
).messages;

function message(id: string, fields: Partial<Message>): Message {
  if (!example) {
    expect.unreachable("The definition has an example message");
  }
  return { ...example, id, sequenceId: null, metadata: null, ...fields };
}

const step = (creditCost: number, prompt?: number): Message["metadata"] => ({
  creditCost,
  promptTokens: 100,
  cachedInputTokens: 50,
  completionTokens: 10,
  ...(prompt
    ? {
        turnTiming: {
          version: 1,
          totalMs: 1,
          phases: {},
          steps: [],
          promptEstimate: { tokens: prompt, uncalibratedTokens: prompt },
        },
      }
    : {}),
});

it("adds the steps of one turn and knows whether it saw a picture", () => {
  const seen: boolean[] = [];
  const turns = chargedTurns(
    [
      message("a", { role: ChatMessageRole.ASSISTANT, model: ChatModelId.KIMI_K3, metadata: step(1, 900) }),
      message("u", {
        role: ChatMessageRole.USER,
        metadata: {
          attachments: [
            { id: "f", url: "", filename: "a.png", mimeType: "image/png", size: 1 },
          ],
        },
      }),
      message("b", { role: ChatMessageRole.ASSISTANT, model: ChatModelId.KIMI_K3, sequenceId: "s", metadata: step(2, 1000) }),
      message("c", { role: ChatMessageRole.ASSISTANT, model: ChatModelId.KIMI_K3, sequenceId: "s", metadata: step(3) }),
    ],
    (modelId, holdsPicture) => {
      expect(modelId).toBe(ChatModelId.KIMI_K3);
      seen.push(holdsPicture);
      return undefined;
    },
  );
  expect(seen).toEqual([false, true]);
  expect(turns).toMatchObject([
    { credits: 1, promptTokens: 900 },
    { credits: 5, promptTokens: 1000, uncachedInputTokens: 200, cachedInputTokens: 100, outputTokens: 20 },
  ]);
});
