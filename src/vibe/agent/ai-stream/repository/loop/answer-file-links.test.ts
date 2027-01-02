import "server-only";

import type { ModelMessage } from "ai";
import { expect, it, mock } from "bun:test";

import { ApiProvider } from "../../../models/models";
import type { FileMetadata } from "../../../chat/storage";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { ChatModelId } from "../../models";
import {
  repairMiscopiedFileLinks,
  reportMissingFileLinks,
} from "./answer-file-links";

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
        toolName: "execute-tool",
        input: { toolName: "rename-thread", input: {} },
      },
    ],
  },
  {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: "call-1",
        toolName: "execute-tool",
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
    linkNamesShortName: false,
    linkFailure: "file-not-found",
    filenameShownInAnotherNamespace: false,
    linkHasStorageId: true,
    shownFileLikeness: 25,
    storedLinksShown: 1,
    turnTools: [{ tool: "execute-tool", target: "rename-thread", result: "json" }],
    occurrenceEvidence: {
      contentStage: "published",
      linkUsesThisThread: true,
      linkNamesShortName: false,
      linkFailure: "file-not-found",
      filenameShownInAnotherNamespace: false,
      linkHasStorageId: true,
      shownFileLikeness: 25,
      storedLinksShown: 1,
    },
  });
});

it("tells a slip while copying an id from a name of the model's own", async () => {
  const slip = SHOWN.replace("222222222222.png", "222222222232.png");
  const slipped = await report(`![image](${slip})`, null);
  expect(slipped.mock.calls[0]?.[1]?.occurrenceEvidence).toMatchObject({
    linkHasStorageId: true,
    shownFileLikeness: 98,
  });
  const named = await report(
    `![image](${buildStorageFilePath(THREAD, "red-kite.png")})`,
    null,
  );
  expect(named.mock.calls[0]?.[1]?.occurrenceEvidence).toMatchObject({
    linkHasStorageId: false,
  });
});

it("reports a copied filename in the wrong namespace", async () => {
  const copied = buildStorageFilePath(
    "44444444-4444-4444-8444-444444444444",
    "22222222-2222-4222-8222-222222222222.png",
  );
  const error = await report(`![image](${SHOWN}) ![copied](${copied})`, null);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0]?.[1]).toMatchObject({
    linkUsesThisThread: false,
    linkNamesShortName: false,
    linkFailure: "file-not-found",
    filenameShownInAnotherNamespace: true,
    occurrenceEvidence: {
      contentStage: "published",
      linkUsesThisThread: false,
      linkNamesShortName: false,
      linkFailure: "file-not-found",
      filenameShownInAnotherNamespace: true,
      linkHasStorageId: true,
      shownFileLikeness: 100,
      storedLinksShown: 1,
    },
  });
});

it("keeps a private invalid-namespace receipt without probing storage", async () => {
  const malformedNamespace = "fixture-private-namespace";
  const link = buildStorageFilePath(malformedNamespace, STORED.filename);
  const error = await report(`![image](${link})`, STORED);
  const evidence = error.mock.calls[0]?.[1]?.occurrenceEvidence;
  expect(evidence).toEqual({
    contentStage: "published",
    linkUsesThisThread: false,
    linkNamesShortName: false,
    linkFailure: "invalid-namespace",
    filenameShownInAnotherNamespace: false,
    linkHasStorageId: true,
    shownFileLikeness: 25,
    storedLinksShown: 1,
  });
  expect(JSON.stringify(evidence)).not.toContain(malformedNamespace);
});

it("accepts a link the chat already showed and one that exists in storage", async () => {
  expect(await report(`![image](${SHOWN})`, null)).not.toHaveBeenCalled();
  expect(await report(`![image](${OTHER})`, STORED)).not.toHaveBeenCalled();
  expect(await report("No link here.", null)).not.toHaveBeenCalled();
});

async function repair(
  answer: string,
  stored: FileMetadata | null = null,
): Promise<string> {
  return await repairMiscopiedFileLinks({
    answer,
    promptMessages: PROMPT,
    logger: {
      info: mock(),
      warn: mock(),
      debug: mock(),
      vibe: mock(),
      error: mock(),
      isDebugEnabled: false,
    },
    storage: { getFileMetadata: async () => stored },
  });
}

it("writes a miscopied link as the one the model was shown", async () => {
  const changed = SHOWN.replace("22222222-2222-4222", "22222232-222-4222");
  expect(await repair(`![image](${changed}) and ${SHOWN}`)).toBe(
    `![image](${SHOWN}) and ${SHOWN}`,
  );
});

it("writes a shown file put under another namespace as it was shown", async () => {
  const moved = buildStorageFilePath(
    "44444444-4444-4444-8444-444444444444",
    "22222222-2222-4222-8222-222222222222.png",
  );
  expect(await repair(`![image](${moved})`)).toBe(`![image](${SHOWN})`);
  expect(await repair(`![image](${moved})`, STORED)).toBe(`![image](${moved})`);
});

it("leaves an invented link and an existing file as written", async () => {
  expect(await repair(`![image](${OTHER})`)).toBe(`![image](${OTHER})`);
  const near = SHOWN.replace("22222222-2222-4222", "22222232-2222-4222");
  expect(await repair(`![image](${near})`, STORED)).toBe(`![image](${near})`);
});
