/**
 * Tool calls written as text by prompt-engineered models (Uncensored LM,
 * Venice GLM 5.3 / DeepSeek V4.1 Flash Uncensored, FreedomGPT, Gab). Prod
 * 2026-11-29: a reply ended with "[Tool calls]\n[{...rename-thread...}]",
 * which was shown to the user and never ran. Samples below are the formats
 * seen in prod messages plus the common training-data formats.
 */

import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  indexPromptTools,
  markupTagNames,
  normalizePromptToolCalls,
  type ParsedToolCall,
  parseToolCalls,
  stripEchoedToolResults,
  tryParseToolCallsJson,
  unreadCallTags,
} from "./prompt-tool-call-parser";
import { processStreamingResponseWithToolCalls } from "./streaming-tool-call-processor";
import {
  injectToolInstructions,
  type OpenAITool,
  TOOL_FORMAT_REMINDER,
} from "./tool-calling-prompt-engineering";

const logger = createEndpointLogger(false, defaultLocale);

const TOOLS: OpenAITool[] = [
  {
    type: "function",
    function: {
      name: "rename-thread",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          callbackMode: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "execute-tool",
      parameters: {
        type: "object",
        properties: {
          toolName: { type: "string" },
          input: {},
          callbackMode: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "web-search",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string" },
          maxResults: { type: "number" },
        },
      },
    },
  },
];
const INDEX = indexPromptTools(TOOLS);

const RENAME: ParsedToolCall = {
  name: "rename-thread",
  arguments: {
    title: "Religions by Danger",
    description: "Ranking religions by their dangerousness.",
  },
};

function parse(content: string): ReturnType<typeof parseToolCalls> {
  return parseToolCalls(content, logger, INDEX);
}

describe("prompt tool-call formats", () => {
  it("parses the exact prod reply with a [Tool calls] header", () => {
    const content =
      'Here is the ranking.\n\n[Tool calls]\n[{"name": "rename-thread", "arguments": {"title": "Religions by Danger", "description": "Ranking religions by their dangerousness."}}]';
    const { textContent, toolCalls } = parse(content);
    expect(textContent).toBe("Here is the ranking.");
    expect(toolCalls).toEqual([RENAME]);
  });

  const cases: Array<[string, string, ParsedToolCall[]]> = [
    [
      "Tool calls: header with an object",
      'Done.\nTool calls:\n{"name": "rename-thread", "arguments": {"title": "Religions by Danger", "description": "Ranking religions by their dangerousness."}}',
      [RENAME],
    ],
    [
      "[TOOL_CALLS] (Mistral)",
      'Done.\n[TOOL_CALLS] [{"name": "web-search", "arguments": {"query": "x"}}]',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "### Tool Call: header + json fence",
      'Done.\n\n### Tool Call:\n```json\n{\n  "name": "web-search",\n  "arguments": {"query": "x"}\n}\n```',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "**Example Tool Call:** header",
      'Done.\n\n**Example Tool Call:**\n```json\n[{"name": "web-search", "arguments": {"query": "x"}}]\n```',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "bare ```json fence",
      'Done.\n\n```json\n[{"name": "rename-thread", "arguments": {"title": "T", "description": "D"}}]\n```',
      [{ name: "rename-thread", arguments: { title: "T", description: "D" } }],
    ],
    [
      "```tool_call fence",
      'Done.\n```tool_call\n{"name": "web-search", "arguments": {"query": "x"}}\n```',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "bare JSON object at the end with top-level callbackMode",
      'Done.\n\n{"name": "rename-thread", "arguments": {"title": "T", "description": "D"}, "callbackMode": "endLoop"}',
      [
        {
          name: "rename-thread",
          arguments: { title: "T", description: "D", callbackMode: "endLoop" },
        },
      ],
    ],
    [
      "{tool, args}",
      'Done.\n{"tool": "web-search", "args": {"query": "x"}}',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "OpenAI {function: {name, arguments: string}} array",
      'Done.\n[{"id": "call_1", "type": "function", "function": {"name": "web-search", "arguments": "{\\"query\\": \\"x\\"}"}}]',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "Hermes/Qwen <tool_call>",
      'Done.\n<tool_call>\n{"name": "web-search", "arguments": {"query": "x"}}\n</tool_call>\n<tool_call>\n{"name": "rename-thread", "arguments": {"title": "T", "description": "D"}}\n</tool_call>',
      [
        { name: "web-search", arguments: { query: "x" } },
        { name: "rename-thread", arguments: { title: "T", description: "D" } },
      ],
    ],
    [
      "kimi <tool_call> with the execute-tool shape",
      'still-working\n\n<tool_call>\n{"toolName": "rename-thread", "input": {"title": "T", "description": "D"}}</tool_call>',
      [
        {
          name: "execute-tool",
          arguments: {
            toolName: "rename-thread",
            input: { title: "T", description: "D" },
          },
        },
      ],
    ],
    [
      "<function_call> tag",
      'Done.<function_call>{"name": "web-search", "arguments": {"query": "x"}}</function_call>',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "<|tool_call|> token without a closing token",
      'Done.<|tool_call|>{"name": "web-search", "arguments": {"query": "x"}}',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "GLM <tool_call>name><![CDATA[{...}]]>",
      'Done.<tool_call>web-search><![CDATA[{"query": "x"}]]></tool_call>',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "GLM native <arg_key>/<arg_value>",
      "Done.<tool_call>web-search\n<arg_key>query</arg_key>\n<arg_value>x</arg_value>\n<arg_key>maxResults</arg_key>\n<arg_value>5</arg_value>\n</tool_call>",
      [{ name: "web-search", arguments: { query: "x", maxResults: 5 } }],
    ],
    [
      "GLM native call whose name wraps onto the next line (T-236, prod 2026-12-25)",
      "Done.<tool_call>web-\nsearch<arg_key>query</arg_key><arg_value>x</arg_value></tool_call>",
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "Llama <function=name>{...}</function>",
      'Done.<function=web-search>{"query": "x"}</function>',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "Qwen3-Coder <tool_call><function=..><parameter=..>",
      "Done.\n<tool_call>\n<function=web-search>\n<parameter=query>\nx\n</parameter>\n<parameter=maxResults>\n3\n</parameter>\n</function>\n</tool_call>",
      [{ name: "web-search", arguments: { query: "x", maxResults: 3 } }],
    ],
    [
      "XML <invoke> inside <function_calls>",
      'Done.\n<function_calls>\n<invoke name="web-search">\n<parameter name="query">x</parameter>\n</invoke>\n</function_calls>',
      [{ name: "web-search", arguments: { query: "x" } }],
    ],
    [
      "qualified XML invoke after the canonical opener",
      'Done.\n<tool_calls><example:invoke name="web-search"><example:parameter name="query">x</example:parameter><example:parameter name="maxResults">3</example:parameter></example:invoke></example:function_calls>',
      [{ name: "web-search", arguments: { query: "x", maxResults: 3 } }],
    ],
    [
      "the wrapper repeated with the tool's name on it (prod rQ3W5ry3Gf3kHbD9)",
      'Done.\n<tool_calls><tool_calls name="web-search">\n<parameter name="query">x</parameter><parameter name="maxResults">3</parameter></tool_calls>',
      [{ name: "web-search", arguments: { query: "x", maxResults: 3 } }],
    ],
    [
      "calls in tags of the model's own",
      'Done.\n<tool_calls><tool_use name="web-search"><param name="query">x</param></tool_use><tool_use name="web-search"><param name="query">y</param></tool_use></tool_calls>',
      [
        { name: "web-search", arguments: { query: "x" } },
        { name: "web-search", arguments: { query: "y" } },
      ],
    ],
    [
      "qualified XML dispatcher with a declared JSON input",
      'Done.\n<tool_calls><example:invoke name="execute-tool"><example:parameter name="toolName">web-search</example:parameter><example:parameter name="input">{"query":"x"}</example:parameter></example:invoke></example:function_calls>',
      [{ name: "execute-tool", arguments: { toolName: "web-search", input: { query: "x" } } }],
    ],
    [
      "tool-name tag with attributes (Uncensored LM, prod)",
      'Done.\n\n<execute-tool toolName="rename-thread" input={"title":"T","description":"D"} callbackMode="endLoop"/>',
      [
        {
          name: "execute-tool",
          arguments: {
            toolName: "rename-thread",
            input: { title: "T", description: "D" },
            callbackMode: "endLoop",
          },
        },
      ],
    ],
  ];

  for (const [label, content, expected] of cases) {
    it(`parses ${label}`, () => {
      const { textContent, toolCalls } = parse(content);
      expect(toolCalls).toEqual(expected);
      expect(textContent).toBe(
        content.startsWith("still") ? "still-working" : "Done.",
      );
    });
  }

  it("rejects qualified calls with mismatched tags or undeclared fields", () => {
    const opener = '<tool_calls><example:invoke name="web-search">';
    const closer = "</example:invoke></example:function_calls>";
    for (const fields of [
      '<example:parameter name="query">tea</other:parameter>',
      '<example:parameter name="extra">tea</example:parameter>',
      '<example:parameter name="query">tea</example:parameter><example:parameter name="query">coffee</example:parameter>',
    ]) {
      expect(parse(`${opener}${fields}${closer}`).toolCalls).toBeNull();
    }
  });

  it("still parses the canonical block", () => {
    expect(
      parse(
        'Ok.<tool_calls>[{"name": "web-search", "arguments": {"query": "x"}}]</tool_calls>',
      ).toolCalls,
    ).toEqual([{ name: "web-search", arguments: { query: "x" } }]);
  });

  it("reports the rejected entries inside a tool-call array without argument text", () => {
    const warn = mock(() => undefined);
    const calls = normalizePromptToolCalls(
      [
        {
          name: "execute-tool",
          arguments: { toolName: "web-search", input: { query: "test" } },
        },
        { path: "private path", content: "private text", "private key": true },
        null,
      ],
      { ...logger, warn },
    );
    expect(calls).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith(
      "Prompt tool call without a tool name dropped",
      {
        droppedCount: 2,
        entryCount: 3,
        entryKeys: [],
        droppedEntries: [
          { shape: "object", keyCount: 3, knownKeys: ["path", "content"] },
          { shape: "null", keyCount: 0, knownKeys: [] },
        ],
      },
    );
  });

  it("parses a canonical block closed with </tool_calls] and the array left open", () => {
    // venice-uncensored-1-2, prod 2026-12-04
    expect(
      parse(
        'Ok.<tool_calls>[{"name": "execute-tool", "arguments": {"toolName": "rename-thread", "input": {"title": "Weekend", "description": "Trip ideas."}}}</tool_calls]',
      ),
    ).toEqual({
      textContent: "Ok.",
      toolCalls: [
        {
          name: "execute-tool",
          arguments: {
            toolName: "rename-thread",
            input: { title: "Weekend", description: "Trip ideas." },
          },
        },
      ],
    });
  });

  it("keeps unparseable string arguments for the invalid-input retry", () => {
    const { toolCalls } = parse(
      'Done.\n[Tool calls]\n[{"name": "web-search", "arguments": "query = x"}]',
    );
    expect(toolCalls).toEqual([
      { name: "web-search", arguments: {}, rawArguments: "query = x" },
    ]);
  });
});

describe("prompt tool-call closer order", () => {
  it("reorders a trailing run of closers written in the wrong order (prod -130bhSZC)", () => {
    const { toolCalls } = parse(
      'Done.\n[Tool calls]\n[{"name": "web-search", "arguments": {"query": "x"}]}',
    );
    expect(toolCalls).toEqual([
      { name: "web-search", arguments: { query: "x" } },
    ]);
  });

  it("leaves a closer run that does not hold exactly the open closers", () => {
    const { toolCalls } = parse(
      'Done.\n[Tool calls]\n[{"name": "web-search", "arguments": {"query": "x"}]]',
    );
    expect(toolCalls?.[0]?.arguments).not.toEqual({ query: "x" });
  });
});

describe("rejected tool-call JSON evidence", () => {
  const evidenceFor = (raw: string): Record<string, unknown> | undefined => {
    const error = mock(() => undefined);
    expect(tryParseToolCallsJson(raw, { ...logger, error })).toBeNull();
    const call = error.mock.calls[0] as unknown as
      | [string, { parserRepairEvidence: Record<string, unknown> }]
      | undefined;
    expect(call?.[0]).toBe("Failed to parse tool calls JSON");
    return call?.[1].parserRepairEvidence;
  };

  // Prod 2026-12-15 PPEtYA8hwlBI2HmC: a balanced 37-char UncensoredLM block
  // failed with Bun's "Expected '}'" and no offset; the row had no shape.
  it("saves the masked block shape and the offered tool it names", () => {
    const error = mock(() => undefined);
    const raw =
      '[{"name":"web-search" "arguments":{"query":"secret plan 42"}}]';
    expect(tryParseToolCallsJson(raw, { ...logger, error }, INDEX)).toBeNull();
    const evidence = error.mock.calls[0] as unknown as
      | [string, Record<string, unknown>]
      | undefined;
    expect(evidence?.[1]).toMatchObject({
      rawShape: '[{"a":"a-a" "a":{"a":"a a 9"}}]',
      rawTailShape: null,
      namedTool: "web-search",
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain("secret");

    const unoffered = mock(() => undefined);
    tryParseToolCallsJson(
      '[{"name":"private-word" "x":1}]',
      {
        ...logger,
        error: unoffered,
      },
      INDEX,
    );
    expect(JSON.stringify(unoffered.mock.calls)).not.toContain("private");
  });

  it("classes a Python None as a bare word without saving the text", () => {
    const evidence = evidenceFor('[{"name":"lookup","arguments":None}]');
    expect(evidence?.bareWordAtOffset).toBe("none");
  });

  it("classes any other identifier without naming it", () => {
    const evidence = evidenceFor('[{"name":"lookup","arguments":secretValue}]');
    expect(evidence?.bareWordAtOffset).toBe("identifier");
    expect(JSON.stringify(evidence)).not.toContain("secretValue");
  });

  it("classifies Bun unrecognized-token and single-quote failures without a numeric offset", () => {
    const backtickError = mock(() => undefined);
    expect(
      tryParseToolCallsJson("`hello`", { ...logger, error: backtickError }),
    ).toBeNull();
    expect(backtickError).toHaveBeenCalledWith(
      "Failed to parse tool calls JSON",
      expect.objectContaining({
        parserFailureKind: "unexpected-token",
        parserRepairEvidence: expect.objectContaining({
          tokenAtOffset: "backtick",
          unrecognizedToken: true,
        }),
      }),
    );
    expect(JSON.stringify(backtickError.mock.calls)).not.toContain("hello");

    const quoteError = mock(() => undefined);
    expect(
      tryParseToolCallsJson("'hello'", { ...logger, error: quoteError }),
    ).toBeNull();
    expect(quoteError).toHaveBeenCalledWith(
      "Failed to parse tool calls JSON",
      expect.objectContaining({
        parserFailureKind: "unexpected-token",
        parserRepairEvidence: expect.objectContaining({
          tokenAtOffset: "single-quote",
        }),
      }),
    );
    expect(JSON.stringify(quoteError.mock.calls)).not.toContain("hello");
  });
});

describe("prompt tool-call false positives", () => {
  const plain: Array<[string, string]> = [
    [
      "a JSON answer",
      'Here you go:\n\n```json\n{"name": "Alice", "age": 31}\n```',
    ],
    ["a bare JSON answer", '{"name": "Alice", "arguments": {"x": 1}}'],
    [
      "a call-shaped example for an unknown tool",
      '```json\n{"name": "intuitive-scan", "arguments": {"target": "x"}}\n```',
    ],
    ["code with braces", '```ts\nconst a = { name: "web-search" };\n```'],
    [
      "prose mentioning tool calls",
      "Tool calls: cortex-write (document) + rename-thread (endLoop). Both at the end.",
    ],
    ["a markdown heading", "### Tool calling in LLMs\nModels emit JSON."],
    ["an HTML snippet", "Use <table> and <tr> tags, and a < b."],
    ["citations", "[1] Source one\n[2] Source two"],
  ];
  for (const [label, content] of plain) {
    it(`leaves ${label} as text`, () => {
      expect(parse(content)).toEqual({ textContent: content, toolCalls: null });
    });
  }

  it("ignores non-canonical formats when no tools are offered", () => {
    const content = '[Tool calls]\n[{"name": "web-search", "arguments": {}}]';
    expect(parseToolCalls(content, logger).toolCalls).toBeNull();
  });
});

// --- streaming ---------------------------------------------------------------

interface ParsedChunk {
  choices?: Array<{
    delta?: {
      content?: string;
      tool_calls?: Array<{ function: { name: string; arguments: string } }>;
    };
    finish_reason?: string;
  }>;
}

function upstream(pieces: readonly string[]): Response {
  const body = [
    ...pieces.map(
      (content) =>
        `data: ${JSON.stringify({ id: "x", choices: [{ index: 0, delta: { content } }] })}\n\n`,
    ),
    `data: ${JSON.stringify({ id: "x", choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}\n\n`,
    "data: [DONE]\n\n",
  ].join("");
  return new Response(body);
}

async function stream(pieces: readonly string[]): Promise<{
  text: string;
  textChunks: string[];
  calls: Array<{ name: string; arguments: string }>;
  finishReason: string | undefined;
}> {
  const out = await processStreamingResponseWithToolCalls(
    upstream(pieces),
    logger,
    "test",
    false,
    undefined,
    true,
    TOOLS,
  );
  const textChunks: string[] = [];
  const calls: Array<{ name: string; arguments: string }> = [];
  let finishReason: string | undefined;
  for (const line of (await out.text()).split("\n")) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") {
      continue;
    }
    const choice = (JSON.parse(line.slice(6)) as ParsedChunk).choices?.[0];
    if (choice?.delta?.content) {
      textChunks.push(choice.delta.content);
    }
    for (const call of choice?.delta?.tool_calls ?? []) {
      calls.push(call.function);
    }
    finishReason = choice?.finish_reason ?? finishReason;
  }
  return { text: textChunks.join(""), textChunks, calls, finishReason };
}

/** Split `text` into chunks of `size` characters. */
function chunks(text: string, size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    out.push(text.slice(i, i + size));
  }
  return out;
}

describe("streaming prompt tool calls", () => {
  const prodReply =
    'Here is the ranking.\n\n[Tool calls]\n[{"name": "rename-thread", "arguments": {"title": "Religions by Danger", "description": "Ranking religions by their dangerousness."}}]';

  for (const size of [1, 3, 7, 50, prodReply.length]) {
    it(`hides and runs the prod [Tool calls] block (chunk size ${size})`, async () => {
      const result = await stream(chunks(prodReply, size));
      expect(result.text).toBe("Here is the ranking.\n\n");
      expect(result.calls.map((call) => call.name)).toEqual(["rename-thread"]);
      expect(JSON.parse(result.calls[0].arguments)).toEqual(RENAME.arguments);
      expect(result.finishReason).toBe("tool_calls");
    });
  }

  const formats = [
    'Ok.\n```json\n{"name": "web-search", "arguments": {"query": "x"}}\n```',
    'Ok.<tool_call>{"name": "web-search", "arguments": {"query": "x"}}</tool_call>',
    'Ok.<function=web-search>{"query": "x"}</function>',
    'Ok.\n<execute-tool toolName="web-search" input={"query":"x"}/>',
  ];
  for (const content of formats) {
    it(`splits ${JSON.stringify(content.slice(3, 20))} at every boundary`, async () => {
      for (let cut = 1; cut < content.length; cut++) {
        const result = await stream([
          content.slice(0, cut),
          content.slice(cut),
        ]);
        expect(result.text.trimEnd()).toBe("Ok.");
        expect(result.calls).toHaveLength(1);
      }
    });
  }

  it("releases a JSON code block that is not a call", async () => {
    const content =
      'Example:\n```json\n{"name": "Alice", "age": 31}\n```\nThat is all.';
    const result = await stream(chunks(content, 4));
    expect(result.text).toBe(content);
    expect(result.calls).toEqual([]);
    expect(result.finishReason).toBe("stop");
  });

  it("keeps streaming normal text without waiting for the end", async () => {
    const content = `The tool calls the API.\nThen it returns.\n${"More text. ".repeat(20)}`;
    const result = await stream(chunks(content, 10));
    expect(result.text).toBe(content);
    // Text is forwarded as it arrives, not as one chunk at the finish.
    expect(result.textChunks.length).toBeGreaterThan(5);
  });

  it("releases a call-shaped block naming an unknown tool", async () => {
    const content =
      'Ok.\n[Tool calls]\n[{"name": "not-a-tool", "arguments": {}}]';
    const result = await stream(chunks(content, 5));
    expect(result.text).toBe(content);
    expect(result.calls).toEqual([]);
  });

  it("forwards invalid string arguments for the SDK validation path", async () => {
    const result = await stream([
      'Ok.\n<tool_call>{"name": "web-search", "arguments": "query x"}</tool_call>',
    ]);
    expect(result.calls).toEqual([
      { name: "web-search", arguments: "query x" },
    ]);
  });
});

describe("tool instructions", () => {
  it("keeps the reminder in the system role and leaves user messages intact", () => {
    const messages = injectToolInstructions(
      [
        { role: "system", content: "You are helpful." },
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Hello" },
        { role: "user", content: [{ type: "text", text: "Rank them" }] },
      ],
      TOOLS,
    );
    expect(messages[1].content).toBe("Hi");
    expect(messages[3]).toEqual({
      role: "user",
      content: [{ type: "text", text: "Rank them" }],
    });
    expect(messages[0].role).toBe("system");
    expect(messages[0].content).toContain(TOOL_FORMAT_REMINDER);
    expect(String(messages[0].content)).toContain("the only format that runs");
  });
});

describe("system notes behind the last turn (T-203)", () => {
  it("puts the system notes and reminder ahead of the unmodified final turn", () => {
    const messages = injectToolInstructions(
      [
        { role: "system", content: "Rules" },
        { role: "user", content: "Tool result" },
        { role: "system", content: "Notes" },
        { role: "system", content: "Context line" },
      ],
      [{ type: "function", function: { name: "run-code", parameters: {} } }],
    );
    expect(messages.map(({ role }) => role)).toEqual([
      "system",
      "system",
      "system",
      "user",
    ]);
    expect(messages.at(-2)?.content).toContain(TOOL_FORMAT_REMINDER);
    expect(messages.at(-1)).toEqual({ role: "user", content: "Tool result" });
  });
});

describe("streaming cost", () => {
  it("streams a long fenced call in small chunks quickly", async () => {
    const call = JSON.stringify({
      name: "web-search",
      arguments: { query: "x".repeat(60_000) },
    });
    const started = performance.now();
    const result = await stream(chunks(`Ok.\n\`\`\`json\n${call}\n\`\`\``, 4));
    expect(result.calls).toHaveLength(1);
    expect(result.text).toBe("Ok.\n");
    expect(performance.now() - started).toBeLessThan(5_000);
  });
});

describe("echoed stored call rows (prod 2026-11-30, thread 117f0875)", () => {
  const ROW =
    '{\n  "toolName": "execute-tool",\n  "request": {\n    "toolName": "rename-thread",\n    "input": {"title": "Street Photography", "description": "Views"},\n    "callbackMode": "endLoop"\n  },\n  "response": {"result": {"updatedTitle": "Street Photography"}}\n}';

  it("drops a call row with a response from the visible text", () => {
    const { textContent, toolCalls } = parse(
      `Done.\n\n${ROW}\n\nNothing more.`,
    );
    expect(toolCalls).toBeNull();
    expect(textContent).toBe("Done.\n\nNothing more.");
  });

  it("holds an unfinished call row while streaming", () => {
    expect(stripEchoedToolResults(ROW.slice(0, 60), 0, false).holdFrom).toBe(0);
    expect(stripEchoedToolResults(ROW.slice(0, 60), 0, true).content).toBe(
      ROW.slice(0, 60),
    );
  });

  it("keeps an ordinary JSON answer", () => {
    const answer = '{"toolName": "hammer", "request": "none"}';
    expect(stripEchoedToolResults(answer, 0, true).content).toBe(answer);
  });

  it("runs a request without a response as the nested call", () => {
    const { toolCalls } = parse(
      '{"toolName": "execute-tool", "request": {"toolName": "rename-thread", "input": {"title": "T"}, "callbackMode": "endLoop"}}',
    );
    expect(toolCalls).toEqual([
      {
        name: "execute-tool",
        arguments: {
          toolName: "rename-thread",
          input: { title: "T" },
          callbackMode: "endLoop",
        },
      },
    ]);
  });

  it("parses adjacent tool-call objects missing a comma inside an array without altering string braces", () => {
    // Prod 2026-12-06 (PPEtYA8hwlBI2HmC / KrP-SsRXl0byUoWO): UncensoredLM
    // closed a <tool_calls> array containing two tool-call objects separated
    // only by whitespace, failing JSON.parse at `{` with Expected ','.
    const { toolCalls, textContent } = parse(
      `<tool_calls>[{"name": "web-search", "arguments": {"query": "alpha } { beta"}}\n{"name": "fetch-url", "arguments": {"url": "https://example.test/doc"}}]</tool_calls>`,
    );
    expect(textContent).toBe("");
    expect(toolCalls).toEqual([
      {
        name: "web-search",
        arguments: { query: "alpha } { beta" },
      },
      {
        name: "fetch-url",
        arguments: { url: "https://example.test/doc" },
      },
    ]);
  });

  it("continues a call array the model closed after its first call", () => {
    // Prod 2026-12-15 (KrP-SsRXl0byUoWO): UncensoredLM closed the array after
    // one call and appended the next one, ending with a second `]`.
    const first =
      '{"name": "crop_image", "arguments": {"x": 1, "label": "a ]{ b"}}';
    const second = '{"name": "crop_image", "arguments": {"x": 2}}';
    const expected: ParsedToolCall[] = [
      { name: "crop_image", arguments: { x: 1, label: "a ]{ b" } },
      { name: "crop_image", arguments: { x: 2 } },
    ];
    expect(
      parse(`<tool_calls>[${first}]${second}]</tool_calls>`).toolCalls,
    ).toEqual(expected);
    expect(
      parse(`<tool_calls>[${first}] ${second}</tool_calls>`).toolCalls,
    ).toEqual(expected);
    expect(
      parse(
        '<tool_calls>[{"name": "crop_image", "arguments": {}}]{"x": 1}]</tool_calls>',
      ).toolCalls,
    ).toBeNull();
  });

  it("rejects adjacent non-tool objects inside an array", () => {
    const raw = '<tool_calls>[{"foo": 1} {"bar": 2}]</tool_calls>';
    const { toolCalls } = parse(raw);
    expect(toolCalls).toBeNull();
  });

  it("parses a closed block missing its opening array bracket", async () => {
    // Prod 2026-12-06 (xQHjjAWZPOknaEUJ / Tx3XQ4qZHXZMoHYL): UncensoredLM
    // emitted `{"name":...,"arguments":{...}}]` inside `<tool_calls>` with
    // startsWithArray=false, endsWithArray=true, openContainers=0,
    // unmatchedClosingDelimiters=1.
    const single =
      'Listo.<tool_calls>{"name": "rename-thread", "arguments": {"title": "Titulo", "description": "Resumen corto."}}]</tool_calls>';
    const parsedSingle = parse(single);
    expect(parsedSingle.textContent).toBe("Listo.");
    expect(parsedSingle.toolCalls).toEqual([
      {
        name: "rename-thread",
        arguments: { title: "Titulo", description: "Resumen corto." },
      },
    ]);

    const multi =
      '<tool_calls>{"name": "web-search", "arguments": {"query": "uno"}}, {"name": "rename-thread", "arguments": {"title": "Dos", "description": "Tres"}}]</tool_calls>';
    expect(parse(multi).toolCalls).toEqual([
      { name: "web-search", arguments: { query: "uno" } },
      {
        name: "rename-thread",
        arguments: { title: "Dos", description: "Tres" },
      },
    ]);

    const withLeadingPrefix =
      '<tool_calls>({"name": "rename-thread", "arguments": {"title": "Titulo", "description": "Resumen corto."}}]</tool_calls>';
    expect(parse(withLeadingPrefix).toolCalls).toEqual([
      {
        name: "rename-thread",
        arguments: { title: "Titulo", description: "Resumen corto." },
      },
    ]);

    const missingOpeningWrapper =
      '<tool_calls>"name": "rename-thread", "arguments": {"title": "Titulo", "description": "Resumen corto."}]</tool_calls>';
    expect(parse(missingOpeningWrapper).toolCalls).toEqual([
      {
        name: "rename-thread",
        arguments: { title: "Titulo", description: "Resumen corto." },
      },
    ]);

    const withRawNewline =
      '<tool_calls>{"name": "rename-thread", "arguments": {"title": "Line1\nLine2", "description": "Desc"}}]</tool_calls>';
    expect(parse(withRawNewline).toolCalls).toEqual([
      {
        name: "rename-thread",
        arguments: { title: "Line1\nLine2", description: "Desc" },
      },
    ]);

    const streamed = await stream([single]);
    expect(streamed.text).toBe("Listo.");
    expect(streamed.calls).toEqual([
      {
        name: "rename-thread",
        arguments: JSON.stringify({
          title: "Titulo",
          description: "Resumen corto.",
        }),
      },
    ]);
    expect(streamed.finishReason).toBe("tool_calls");
  });

  it("runs a complete call that ends in surplus closers or an unfinished DSML tag (arya, prod 35b4mJKBV7NsqGip)", () => {
    const args = {
      input: { prompt: "a fox, in snow", aspectRatio: "9:16" },
      toolName: "generate_image",
    };
    const json = JSON.stringify(args);
    const tools = indexPromptTools([
      {
        function: {
          name: "execute-tool",
          parameters: {
            properties: {
              toolName: { type: "string" },
              input: { type: "object" },
            },
          },
        },
      },
    ]);
    for (const markup of [
      `<tool_calls>execute-tool${json}}</tool_calls>`,
      `<tool_calls>execute-tool${json}}]</tool_calls>`,
      `<tool_calls>execute-tool${json}}]</call></tool_calls>`,
      `<invoke name="execute-tool">${json}}]</｜DSML｜`,
      `<invoke name="execute-tool">${json}}]</｜DSML｜ parameter></invoke>`,
    ]) {
      expect(parseToolCalls(markup, logger, tools).toolCalls).toEqual([
        { name: "execute-tool", arguments: args },
      ]);
    }
  });

  it("splits adjacent tool-call objects separated by stray ] closers (prod 35b4mJKBV7NsqGip)", () => {
    const tools = indexPromptTools([
      {
        function: {
          name: "execute-tool",
          parameters: {
            properties: {
              toolName: { type: "string" },
              input: { type: "object" },
            },
          },
        },
      },
    ]);
    // Name-prefixed execute-tool with two objects separated by `]`, second missing one `}` before `]`.
    const prefixed =
      '<tool_calls>execute-tool{"toolName":"generate_image","input":{"prompt":"sunset portrait","aspectRatio":"9:16"}}]{"toolName":"execute-tool","input":{"toolName":"rename-thread","input":{"title":"Sunset portrait","description":"Generate a vertical sunset portrait","userRequested":true}}]</tool_calls>';
    const parsedPrefixed = parseToolCalls(prefixed, logger, tools);
    expect(parsedPrefixed.toolCalls).toEqual([
      {
        name: "execute-tool",
        arguments: {
          toolName: "generate_image",
          input: { prompt: "sunset portrait", aspectRatio: "9:16" },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "execute-tool",
          input: {
            toolName: "rename-thread",
            input: {
              title: "Sunset portrait",
              description: "Generate a vertical sunset portrait",
              userRequested: true,
            },
          },
        },
      },
    ]);

    // Bare adjacent objects inside <tool_calls> separated by `]`.
    const bare =
      '<tool_calls>{"toolName":"generate_image","input":{"prompt":"sunset portrait","aspectRatio":"9:16"}}]{"toolName":"rename-thread","input":{"title":"Sunset portrait","description":"Generate a vertical sunset portrait"}}]</tool_calls>';
    const parsedBare = parseToolCalls(bare, logger, tools);
    expect(parsedBare.toolCalls).toEqual([
      {
        name: "execute-tool",
        arguments: {
          toolName: "generate_image",
          input: { prompt: "sunset portrait", aspectRatio: "9:16" },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "rename-thread",
          input: {
            title: "Sunset portrait",
            description: "Generate a vertical sunset portrait",
          },
        },
      },
    ]);

    // 4 adjacent objects where middle objects are under-closed (missing a `}` before stray `]`, prod 2026-12-23 35b4mJKBV7NsqGip).
    const fourUnderClosed =
      '<tool_calls>execute-tool{"toolName":"rename-thread","input":{"title":"Research notes","description":"Collect 3 facts from web search"}}]{"toolName":"execute-tool","input":{"toolName":"web-search","input":{"query":"first topic query","maxResults":"5"}}]{"toolName":"execute-tool","input":{"toolName":"web-search","input":{"query":"second topic query","maxResults":"5"}}]{"toolName":"execute-tool","input":{"toolName":"web-search","input":{"query":"3rd topic query","maxResults":"5"}}]</tool_calls>';
    const parsedFour = parseToolCalls(fourUnderClosed, logger, tools);
    expect(parsedFour.toolCalls).toEqual([
      {
        name: "execute-tool",
        arguments: {
          toolName: "rename-thread",
          input: {
            title: "Research notes",
            description: "Collect 3 facts from web search",
          },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "execute-tool",
          input: {
            toolName: "web-search",
            input: { query: "first topic query", maxResults: "5" },
          },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "execute-tool",
          input: {
            toolName: "web-search",
            input: { query: "second topic query", maxResults: "5" },
          },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "execute-tool",
          input: {
            toolName: "web-search",
            input: { query: "3rd topic query", maxResults: "5" },
          },
        },
      },
    ]);

    // Legitimate JSON arrays inside adjacent objects keep their `]` intact.
    const withArrays =
      '<tool_calls>execute-tool{"toolName":"concat_image","input":{"imageUrls":["/a.png","/b.png"]}}]{"toolName":"rename-thread","input":{"title":"Collage","description":"Side by side"}}]</tool_calls>';
    const parsedWithArrays = parseToolCalls(withArrays, logger, tools);
    expect(parsedWithArrays.toolCalls).toEqual([
      {
        name: "execute-tool",
        arguments: {
          toolName: "concat_image",
          input: { imageUrls: ["/a.png", "/b.png"] },
        },
      },
      {
        name: "execute-tool",
        arguments: {
          toolName: "rename-thread",
          input: { title: "Collage", description: "Side by side" },
        },
      },
    ]);
  });

  it("preserves both dispatcher calls in named markup with under-closed arguments", () => {
    const tools = indexPromptTools([{ function: { name: "execute-tool" } }]);
    const first = {
      toolName: "execute-tool",
      input: {
        toolName: "rename-thread",
        input: { title: "Garden plans", description: "Notes for the garden" },
      },
    };
    const second = {
      toolName: "execute-tool",
      input: { toolName: "web-search", input: { query: "garden tips", maxResults: 3 } },
    };
    const firstJson = JSON.stringify(first);
    const secondJson = JSON.stringify(second);
    for (const body of [
      `${firstJson}] ${secondJson}`,
      `${firstJson.slice(0, -1)}]${secondJson.slice(0, -1)}]`,
    ]) {
      for (const markup of [
        `<function=execute-tool>${body}</function>`,
        `<invoke name="execute-tool">${body}</invoke>`,
        `<tool_calls>execute-tool${body}</tool_calls>`,
      ]) {
        expect(parseToolCalls(markup, logger, tools).toolCalls).toEqual([
          { name: "execute-tool", arguments: first },
          { name: "execute-tool", arguments: second },
        ]);
      }
    }
  });

  it("runs no call in a tag of the model's own that was cut off, or that names no offered tool or field", () => {
    const tools = indexPromptTools([
      {
        function: {
          name: "web-search",
          parameters: { properties: { query: { type: "string" } } },
        },
      },
    ]);
    for (const markup of [
      '<tool_calls><tool_use name="web-search"><param name="query">x</param>',
      '<tool_calls><tool_use name="other"><param name="query">x</param></tool_use></tool_calls>',
      '<tool_calls><tool_use name="web-search"><param name="other">x</param></tool_use></tool_calls>',
    ]) {
      expect(parseToolCalls(markup, logger, tools).toolCalls ?? []).toEqual([]);
    }
  });

  it("names the tags of a block without any of its values", () => {
    expect(
      markupTagNames('<tool_use name="secret"><param name="a" kind=\'b\'>private <b>text</b></param></tool_use>'),
    ).toEqual(["tool_use[name]", "param[name,kind]", "b"]);
  });
});

describe("namespaced calls behind a recipient header (prod 2027-01-02, Arya)", () => {
  const INPUT = '{"code": "p = 1\\nprint(p < 2)"}';
  const DISPATCH = {
    name: "execute-tool",
    arguments: { toolName: "run_code", input: JSON.parse(INPUT) },
  };
  const tagged = (parameters: string): string =>
    `to=execute-tool<|message|><atem:function_calls>\n<atem:invoke name="execute-tool">\n${parameters}\n</atem:invoke>\n</atem:function_calls>`;
  const shapes: Array<[string, string]> = [
    [
      "one parameter per field",
      tagged(
        `<atem:parameter name="toolName">run_code</atem:parameter>\n<atem:parameter name="input">${INPUT}\n</atem:parameter>`,
      ),
    ],
    [
      "one arguments parameter for the whole call",
      tagged(
        `<atem:parameter name="arguments">{"toolName": "run_code", "input": ${INPUT}}\n</atem:parameter>`,
      ),
    ],
  ];

  for (const [label, content] of shapes) {
    it(`runs ${label} and shows none of the markup`, () => {
      expect(parse(content)).toEqual({
        textContent: "",
        toolCalls: [DISPATCH],
      });
    });

    it(`streams ${label} at every boundary`, async () => {
      for (let cut = 1; cut < content.length; cut++) {
        const result = await stream([
          content.slice(0, cut),
          content.slice(cut),
        ]);
        expect(result.text).toBe("");
        expect(result.calls).toHaveLength(1);
        expect(JSON.parse(result.calls[0].arguments)).toEqual(
          DISPATCH.arguments,
        );
      }
    });

    it(`streams ${label} without the header`, async () => {
      const bare = content.slice(content.indexOf("<atem:"));
      for (const size of [1, 3, 7]) {
        const result = await stream(chunks(bare, size));
        expect(result.text).toBe("");
        expect(result.calls).toHaveLength(1);
      }
    });
  }

  it("runs a namespaced invoke without a wrapper", () => {
    expect(
      parse(
        '<atem:invoke name="web-search"><atem:parameter name="query">x</atem:parameter></atem:invoke>',
      ).toolCalls,
    ).toEqual([{ name: "web-search", arguments: { query: "x" } }]);
  });

  it("leaves the header as text without a call of an offered tool", async () => {
    for (const content of [
      "to=execute-tool<|message|>is how some models start a call.",
      "to=not-a-tool<|message|><atem:function_calls></atem:function_calls>",
      "Send it to=the team, or a <b",
    ]) {
      expect(parse(content).toolCalls).toBeNull();
      const result = await stream(chunks(content, 4));
      expect(result.text).toBe(content);
      expect(result.calls).toEqual([]);
    }
  });
});

describe("call markup in a format nobody taught the parser", () => {
  it("names the tags of an unread call, and no ordinary answer", () => {
    expect(
      unreadCallTags(
        'run<x:call name="execute-tool"><x:arg name="toolName">secret</x:arg></x:call>',
        indexPromptTools(TOOLS) ?? new Map(),
      ),
    ).toEqual(["x:call[name]", "x:arg[name]"]);
    for (const content of [
      'Write <call name="execute-tool"> to start one.',
      '<input name="email"></form>',
      "a < b",
    ]) {
      expect(unreadCallTags(content, indexPromptTools(TOOLS) ?? new Map())).toBeNull();
    }
  });
});
