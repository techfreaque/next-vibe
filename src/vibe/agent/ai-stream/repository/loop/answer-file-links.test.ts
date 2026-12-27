import "server-only";

import type { ModelMessage } from "ai";
import { expect, it, mock } from "bun:test";

import { ApiProvider } from "../../../models/models";
import type { FileMetadata } from "../../../chat/storage";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { ChatModelId } from "../../models";
import { reportMissingFileLinks } from "./answer-file-links";

const THREAD = "11111111-1111-4111-8111-111111111111";
const SHOWN = buildStorageFilePath(
  THREAD,
  "22222222-2222-4222-8222-222222222222.png",
);
const OTHER = buildStorageFilePath(
  THREAD,
  "33333333-3333-4333-8333-333333333333.png",
);

const PROMPT: ModelMessage[] = [
  { role: "user", content: "one picture" },
  { role: "assistant", content: `![image](${SHOWN})` },
  { role: "user", content: "another one" },
  {
    role: "assistant",
    content: [
      {
        type: "tool-call",
        toolCallId: "call-1",
        toolName: "rename-thread",
        input: {},
      },
    ],
  },
  {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: "call-1",
        toolName: "rename-thread",
        output: { type: "json", value: {} },
      },
    ],
  },
];

const STORED: FileMetadata = {
  id: "33333333-3333-4333-8333-333333333333",
  filename: "33333333-3333-4333-8333-333333333333.png",
  originalFilename: "image.png",
  mimeType: "image/png",
  size: 1,
  threadId: THREAD,
  uploadedAt: new Date(0),
};

async function report(
  answer: string,
  stored: FileMetadata | null,
): Promise<ReturnType<typeof mock>> {
  const error = mock();
  await reportMissingFileLinks({
    answer,
    promptMessages: PROMPT,
    threadId: THREAD,
    isIncognito: true,
    modelConfig: {
      id: ChatModelId.VENICE_UNCENSORED,
      apiProvider: ApiProvider.VENICE_AI,
      providerModel: "venice-uncensored-1-2",
    },
    logger: {
      info: mock(),
      warn: mock(),
      debug: mock(),
      vibe: mock(),
      error,
      isDebugEnabled: false,
    },
    storage: { getFileMetadata: async () => stored },
  });
  return error;
}

it("names model and tools when an answer links to a file nobody stored", async () => {
  const error = await report(`Here it is: ![image](${OTHER})`, null);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0]?.[1]).toEqual({
    model: ChatModelId.VENICE_UNCENSORED,
    apiProvider: ApiProvider.VENICE_AI,
    providerModel: "venice-uncensored-1-2",
    threadId: THREAD,
    isIncognito: true,
    linkUsesThisThread: true,
    storedLinksShown: 1,
    turnTools: [{ tool: "rename-thread", result: "json" }],
  });
});

it("accepts a link the chat already showed and one that exists in storage", async () => {
  expect(await report(`![image](${SHOWN})`, null)).not.toHaveBeenCalled();
  expect(await report(`![image](${OTHER})`, STORED)).not.toHaveBeenCalled();
  expect(await report("No link here.", null)).not.toHaveBeenCalled();
});
