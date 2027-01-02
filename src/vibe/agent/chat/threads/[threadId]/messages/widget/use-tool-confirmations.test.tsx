/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

/** The decisions of a turn go out together, and a refusal opens the cards. */
import { afterAll, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";

import type {
  SendMessageParams,
  SendMessageResult,
} from "../../../../../ai-stream/stream/hooks/send-message";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { ChatBootContext, useChatBootContext } from "../../../../hooks/context";
import { useToolConfirmations } from "./use-tool-confirmations";

const dom = new JSDOM("<!doctype html><body></body>");
beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});
afterAll(() => dom.window.close());

function call(id: string): ChatMessage {
  return {
    id,
    threadId: "thread",
    role: ChatMessageRole.TOOL,
    content: null,
    parentId: "answer",
    sequenceId: "answer",
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {
      toolCall: {
        toolCallId: id,
        toolName: "cortex-delete",
        args: {},
        waitingForConfirmation: true,
      },
    },
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

it("sends the decisions of all cards once and opens them again after a refusal", async () => {
  const sent: SendMessageParams[] = [];
  const answers = [false, true];
  const messages = [call("one"), call("two")];
  const sendMessage = async (
    params: SendMessageParams,
  ): Promise<SendMessageResult> => {
    sent.push(params);
    return { success: answers.shift() ?? false, createdThreadId: null };
  };
  function Cards(): JSX.Element {
    const { cardOf } = useToolConfirmations({
      messages,
      threadId: "thread",
      sendMessage,
    });
    return (
      <>
        {messages.map(({ id }) => {
          const card = cardOf(id);
          return (
            <p key={id}>
              <b>{card.decision?.type}</b>
              <button
                type="button"
                onClick={() => card.onConfirm?.({ request: { id } })}
              />
              <button type="button" onClick={card.onCancel} />
            </p>
          );
        })}
      </>
    );
  }
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(<Cards />));
  const press = async (index: number): Promise<void> => {
    await act(async () =>
      container
        .querySelectorAll("button")
        [index]?.dispatchEvent(
          new dom.window.MouseEvent("click", { bubbles: true }),
        ),
    );
  };
  const shown = (): (string | null)[] =>
    [...container.querySelectorAll("b")].map((card) => card.textContent);
  dom.window.document.body.append(container);

  expect(shown()).toEqual(["pending", "pending"]);
  await press(0);
  expect(shown()).toEqual(["confirmed", "pending"]);
  expect(sent).toHaveLength(0);
  await press(3);
  expect(shown()).toEqual(["pending", "pending"]);
  expect(sent[0]).toMatchObject({
    threadId: "thread",
    parentId: "answer",
    toolConfirmations: [
      {
        messageId: "one",
        confirmed: true,
        updatedArgs: { request: { id: "one" } },
      },
      { messageId: "two", confirmed: false },
    ],
  });

  await press(0);
  await press(3);
  expect(sent).toHaveLength(2);
  expect(shown()).toEqual(["confirmed", "declined"]);
  await act(async () => root.unmount());
});

it("offers no decision to a person who reads the chat by share link", async () => {
  const messages = [call("one")];
  function Card(): JSX.Element {
    const { cardOf } = useToolConfirmations({
      messages,
      threadId: "thread",
      sendMessage: null,
    });
    return <b>{typeof cardOf("one").onConfirm}</b>;
  }
  function Page({ opened }: { opened: string | null }): JSX.Element {
    const boot = useChatBootContext();
    return (
      <ChatBootContext.Provider value={{ ...boot, sharedLinkThreadId: opened }}>
        <Card />
      </ChatBootContext.Provider>
    );
  }
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  const shown = async (opened: string | null): Promise<string | null> => {
    await act(async () => root.render(<Page opened={opened} />));
    return container.textContent;
  };
  expect(await shown(null)).toBe("function");
  expect(await shown("other")).toBe("function");
  expect(await shown("thread")).toBe("undefined");
});
