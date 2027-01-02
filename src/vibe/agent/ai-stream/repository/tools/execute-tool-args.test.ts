import type { WidgetData } from "next-vibe/core/utils/json";
import { describe, expect, it } from "bun:test";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { MusicGenModelId } from "next-vibe/agent/media/music-generation/models";
import { ModelSelectionType } from "next-vibe/agent/skills/enum";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "next-vibe/agent/media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "next-vibe/agent/media/video-audio-mux/constants";
import { VideoGenModelId } from "next-vibe/agent/media/video-generation/models";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import {
  describeExecuteToolInputEncoding,
  describeExecuteToolValidationStage,
  describeNestedExecuteToolArgs,
  describeToolArgShape,
  describeWrappedJsonFailure,
  modelDispatchControls,
  nestedTargetName,
  normalizeExecuteToolArgs,
  renameToolFieldAliases,
  unwrapSelfToolEnvelope,
} from "./execute-tool-args";

describe("describeExecuteToolInputEncoding", () => {
  it("distinguishes invalid JSON, plain text, and code fences", () => {
    expect(describeExecuteToolInputEncoding('{"title":')).toBe(
      "malformed-json",
    );
    expect(describeExecuteToolInputEncoding("a title")).toBe("plain-text");
    expect(describeExecuteToolInputEncoding("  ```json\n{}\n```")).toBe(
      "code-fence",
    );
    expect(describeExecuteToolInputEncoding('{"title":"a title"}')).toBe(
      "json-object",
    );
    expect(describeExecuteToolInputEncoding('["a title"]')).toBe(
      "json-non-object",
    );
    expect(describeExecuteToolInputEncoding("  ")).toBe("empty-string");
    expect(
      describeExecuteToolInputEncoding({ title: "a title" }),
    ).toBeUndefined();
  });
});

describe("describeToolArgShape", () => {
  it("distinguishes missing, empty and malformed model arguments", () => {
    expect(describeToolArgShape(undefined)).toBe("missing");
    expect(describeToolArgShape(null)).toBe("null");
    expect(describeToolArgShape({})).toBe("empty-record");
    expect(describeToolArgShape({ input: "private text" })).toBe("record");
    expect(describeToolArgShape('{"input":{}}')).toBe("string");
    expect(describeToolArgShape([])).toBe("array");
  });
});

describe("normalizeExecuteToolArgs", () => {
  it("closes an encoded input that lacks only its outer brace (prod 8iUbp1fJ)", () => {
    const input = { path: "/documents/a.md", content: 'One "two"\nthree' };
    const encoded = JSON.stringify({ input });
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: encoded.slice(0, -1),
      }),
    ).toEqual({ toolName: "cortex-write", input });
    const broken = { toolName: "cortex-write", input: encoded.slice(0, -2) };
    expect(normalizeExecuteToolArgs(broken)).toEqual(broken);
  });

  it("puts a site field into the search query (prod I0cQevpi)", () => {
    for (const [sent, query] of [
      ["example.com", "trains site:example.com"],
      ["https://example.com/news", "trains site:example.com/news"],
    ]) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "web-search",
          input: { query: "trains", site: sent },
        }),
      ).toEqual({ toolName: "web-search", input: { query } });
    }
    const unclear = {
      toolName: "web-search",
      input: { query: "trains", site: "the railway one" },
    };
    expect(normalizeExecuteToolArgs(unclear)).toEqual(unclear);
  });

  it("unwraps a same-target envelope behind an input-only layer", () => {
    const toolName = "rename-thread";
    const fields = {
      title: "Work plan",
      description: "Review the draft.",
      userRequested: true,
    };
    const input = { input: { toolName, input: fields } };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: fields,
    });
    const remote = { toolName, input, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    const differentTarget = {
      toolName,
      input: { input: { toolName: "tool-help", input: fields } },
    };
    expect(normalizeExecuteToolArgs(differentTarget)).toEqual(differentTarget);
  });

  it("uses the registered Background root for each ai-run alias", () => {
    for (const toolName of [
      "ai-run",
      "run-ai",
      "agent-run",
      "subagent-run",
      "coding-agent",
    ]) {
      const input = {
        prompt: "Review the fixture",
        skill: "fixture",
        rootFolderId: "background",
        fresh: true,
        context: "Keep it short",
        fileUrl: "https://example.test/fixture.txt",
      };
      const expected = {
        prompt: "Review the fixture\nFile: https://example.test/fixture.txt",
        skill: "fixture",
        rootFolderId: DefaultFolderId.BACKGROUND,
        instructions: "Keep it short",
      };
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: expected,
      });
      expect(
        renameToolFieldAliases(toolName, Object.keys(expected), input),
      ).toEqual(expected);
    }
    // Its own nextCursor, sent under the field of thread-messages (eqESBy9v).
    expect(
      renameToolFieldAliases(
        "thread-media-list",
        ["threadId", "type", "cursor", "limit"],
        { limit: 50, nextBefore: "abc" },
      ),
    ).toEqual({ limit: 50, cursor: "abc" });
    const unrelated = { rootFolderId: "background" };
    expect(renameToolFieldAliases("chat-threads", null, unrelated)).toEqual(
      unrelated,
    );
  });

  it("uses the supplied video URL in the mux tool's source field", () => {
    const videoUrl = "https://example.test/clip.mp4";
    const audioUrl = "https://example.test/track.mp3";
    const input = { videoUrl, audioUrl };
    const fields = ["inputVideoUrl", "audioUrl"];
    expect(
      normalizeExecuteToolArgs({ toolName: VIDEO_AUDIO_MUX_ALIAS, input }),
    ).toEqual({
      toolName: VIDEO_AUDIO_MUX_ALIAS,
      input: { inputVideoUrl: videoUrl, audioUrl },
    });
    expect(
      renameToolFieldAliases(VIDEO_AUDIO_MUX_ALIAS, fields, input),
    ).toEqual({ inputVideoUrl: videoUrl, audioUrl });
    const conflicting = {
      ...input,
      inputVideoUrl: "https://example.test/other.mp4",
    };
    expect(
      renameToolFieldAliases(VIDEO_AUDIO_MUX_ALIAS, fields, conflicting),
    ).toBe(conflicting);
  });

  it.each([
    [VIDEO_AUDIO_EXTRACT_ALIAS, "videoUrl", "inputVideoUrl"],
    ["trim_video", "videoUrl", "inputVideoUrl"],
    ["upscale_video", "videoUrl", "inputVideoUrl"],
    ["trim_audio", "audioUrl", "inputAudioUrl"],
    ["upscale_image", "imageUrl", "inputMediaUrl"],
    ["crop_image", "fileUrl", "inputMediaUrl"],
    ["generate_image", "image_url", "inputMediaUrl"],
  ])("%s takes its one source file as %s", (toolName, name, field) => {
    const input = { [name]: "https://example.test/file" };
    const expected = { [field]: "https://example.test/file" };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: expected,
    });
    expect(renameToolFieldAliases(toolName, [field], input)).toEqual(expected);
    expect(renameToolFieldAliases(toolName, [name], input)).toBe(input);
  });

  it("keeps the explicit image catalog ID when sent as modelId", () => {
    const toolName = "generate_image";
    const model = ImageGenModelId.FLUX_2_PRO;
    const prompt = "A blue ceramic cup";
    const input = { prompt, modelId: model };
    const expected = { prompt, model };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: expected,
    });
    expect(renameToolFieldAliases(toolName, ["prompt", "model"], input)).toEqual(
      expected,
    );
    const conflicting = { ...input, model: ImageGenModelId.FLUX_2_MAX };
    expect(renameToolFieldAliases(toolName, ["prompt", "model"], conflicting))
      .toBe(conflicting);
  });

  it("reads the model of a media call under its near names", () => {
    for (const [toolName, field] of [
      ["generate_image", "imageModel"],
      ["generate_image", "modelUsed"],
      ["generate_video", "videoModel"],
      ["generate_music", "musicModel"],
    ] as const) {
      expect(
        renameToolFieldAliases(toolName, ["prompt", "model"], {
          prompt: "A fox",
          [field]: "some-model",
        }),
      ).toEqual({ prompt: "A fox", model: "some-model" });
    }
  });

  it("wraps run_code code sent as the plain-text input (prod 2026-12-19 msbEktNrJTEsqBY4)", () => {
    const script = "import math\nprint(math.sqrt(2))\n";
    expect(
      normalizeExecuteToolArgs({ toolName: "run_code", input: script }),
    ).toEqual({ toolName: "run_code", input: { code: script.trim() } });
    expect(
      normalizeExecuteToolArgs({
        toolName: "remote__run-code",
        input: "```python\nprint(1)\n```",
        callbackMode: "wait",
      }),
    ).toEqual({
      toolName: "remote__run-code",
      input: { code: "print(1)" },
      callbackMode: "wait",
    });
    // A JSON-encoded object still decodes as before.
    expect(
      normalizeExecuteToolArgs({
        toolName: "run_code",
        input: '{"code":"print(2)"}',
      }),
    ).toEqual({ toolName: "run_code", input: { code: "print(2)" } });
    // Broken JSON and other targets stay for the validation error.
    expect(
      normalizeExecuteToolArgs({
        toolName: "run_code",
        input: '{"code": "print(',
      }),
    ).toEqual({ toolName: "run_code", input: '{"code": "print(' });
    expect(
      normalizeExecuteToolArgs({ toolName: "rename-thread", input: "a title" }),
    ).toEqual({ toolName: "rename-thread", input: "a title" });
  });

  it("drops a number beside a run_code script (prod 7EKdNcoh)", () => {
    const input = { code: "print(1)", files: ["/documents/a.csv"], b: 1 };
    expect(
      normalizeExecuteToolArgs({ toolName: "run_code", input }),
    ).toEqual({
      toolName: "run_code",
      input: { code: "print(1)", files: ["/documents/a.csv"] },
    });
    // Without a script, or with a value that says something, it is refused.
    for (const kept of [{ b: 1 }, { code: "print(1)", path: "/documents" }]) {
      expect(
        normalizeExecuteToolArgs({ toolName: "run_code", input: kept }),
      ).toEqual({ toolName: "run_code", input: kept });
    }
  });

  it("drops an empty field of another media tool (prod QJfeWaVS)", () => {
    const input = { prompt: "A kite.", model: "flux-3-klein" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { ...input, frameReferences: [] },
      }),
    ).toEqual({ toolName: "generate_image", input });
    // A filled one asks for something the tool cannot do and is refused.
    const filled = { ...input, frameReferences: [{ url: "a.png" }] };
    expect(
      normalizeExecuteToolArgs({ toolName: "generate_image", input: filled }),
    ).toEqual({ toolName: "generate_image", input: filled });
  });

  it("reads a restated kind and a second input level (prod QJfeWaVS)", () => {
    const read = (input: Record<string, string | Record<string, string>>) =>
      normalizeExecuteToolArgs({ toolName: "generate_image", input });
    expect(read({ prompt: "A kite.", modelType: "image" })).toEqual({
      toolName: "generate_image",
      input: { prompt: "A kite." },
    });
    expect(
      read({ prompt: "A kite.", input: { inputMediaUrl: "a.png" } }),
    ).toEqual({
      toolName: "generate_image",
      input: { prompt: "A kite.", inputMediaUrl: "a.png" },
    });
    // Another kind, or two different values, are refused.
    const kind = { prompt: "A kite.", modelType: "video" };
    expect(read(kind)).toEqual({ toolName: "generate_image", input: kind });
    const twice = { prompt: "A kite.", input: { prompt: "A boat." } };
    expect(read(twice)).toEqual({ toolName: "generate_image", input: twice });
  });

  it("unwraps a complete local call sent inside dispatcher arguments", () => {
    const inner = {
      toolName: "generate_image",
      input: { prompt: "A paper kite" },
    };
    const wrapped = { toolName: "execute-tool", arguments: inner };
    expect(normalizeExecuteToolArgs(wrapped)).toEqual(inner);

    const remote = {
      ...wrapped,
      arguments: { ...inner, toolName: "peer__generate_image" },
    };
    const conflict = { ...wrapped, input: { toolName: "rename-thread" } };
    const remoteControl = { ...wrapped, instanceId: "peer" };
    const nestedControl = {
      ...wrapped,
      arguments: { ...inner, callbackMode: "endLoop" },
    };
    for (const ambiguous of [remote, conflict, remoteControl, nestedControl]) {
      const normalized = normalizeExecuteToolArgs(ambiguous);
      expect(normalized["toolName"]).not.toBe("generate_image");
    }
  });

  it("unwraps a call written in its wire form of name and arguments", () => {
    const call = { toolName: "run_code", input: { code: "print(1)" } };
    for (const args of [
      { name: "execute-tool", arguments: call },
      { name: "run_code", arguments: call },
      { name: "run_code", arguments: call.input },
    ]) {
      expect(normalizeExecuteToolArgs(args)).toEqual(call);
    }
    for (const args of [
      { name: "web-search", arguments: call },
      { name: "execute-tool", arguments: "text" },
      { name: "execute-tool", arguments: call, note: "x" },
    ]) {
      expect(normalizeExecuteToolArgs(args)).toEqual(args);
    }
  });

  it("reads the target's fields sent as arguments instead of input", () => {
    const fields = { inputMediaUrl: "cat.png", cropWidth: 324, fit: "crop" };
    expect(
      normalizeExecuteToolArgs({ toolName: "crop_image", arguments: fields, callbackMode: "wait" }),
    ).toEqual({ toolName: "crop_image", input: fields, callbackMode: "wait" });
    for (const unclear of [
      { toolName: "crop_image", input: { fit: "pad" }, arguments: fields },
      { toolName: "crop_image", arguments: { toolName: "models", input: {} } },
    ]) {
      expect(normalizeExecuteToolArgs(unclear)["input"]).not.toEqual(fields);
    }
  });

  it("lifts run_code's script out of a nested input (prod 1priIil4)", () => {
    const files = ["/documents/a.csv"];
    expect(
      renameToolFieldAliases("run_code", null, {
        files,
        input: { code: "print(1)" },
      }),
    ).toEqual({ files, code: "print(1)" });
  });

  it("takes the message search words under keyword (prod A60c2tyaw)", () => {
    expect(
      renameToolFieldAliases(
        "vibe_agent_chat_threads_threadId_messages_search_GET",
        null,
        { keyword: "invoice" },
      ),
    ).toEqual({ query: "invoice" });
  });

  it("takes run_code's script under the name content", () => {
    expect(renameToolFieldAliases("run_code", null, { content: "print(1)" })).toEqual({
      code: "print(1)",
    });
    const both = { content: "a", code: "b" };
    expect(renameToolFieldAliases("run_code", null, both)).toEqual(both);
  });

  it("repairs a duplicated inputinput wrapper key when unambiguous", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "rename-thread",
        inputinput: { title: "Title", description: "Summary" },
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "Title", description: "Summary" },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "rename-thread",
        inputinput: '{"title":"Title"}',
        callbackMode: "endLoop",
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "Title" },
      callbackMode: "endLoop",
    });
    const ambiguous = {
      toolName: "rename-thread",
      input: { title: "A" },
      inputinput: { title: "B" },
    };
    expect(normalizeExecuteToolArgs(ambiguous)).toEqual({
      toolName: "rename-thread",
      input: { title: "A", inputinput: { title: "B" } },
    });
    const extraKey = {
      toolName: "rename-thread",
      inputinput: { title: "A" },
      other: true,
    };
    expect(normalizeExecuteToolArgs(extraKey)).toEqual({
      toolName: "rename-thread",
      input: { inputinput: { title: "A" }, other: true },
    });
  });

  it.each([
    ["describe_image", "fixture.png", "  Read the sign exactly.\nKeep the line breaks."],
    ["describe_video", "fixture.mp4", "Describe the opening scene"],
    ["describe_video", "fixture.mp4", ""],
    ["describe_audio", "fixture.mp3", "Identify the speaker changes"],
  ])("uses the supplied %s query as context without changing it", (toolName, fileName, query) => {
    const fileUrl = `https://example.test/${fileName}`;
    const args = { toolName, input: { fileUrl, query } };

    expect(normalizeExecuteToolArgs(args)).toEqual({
      toolName,
      input: { fileUrl, context: query },
    });
    expect(renameToolFieldAliases(toolName, ["fileUrl", "context"], args.input)).toEqual({
      fileUrl,
      context: query,
    });
    expect(args.input.query).toBe(query);
  });

  it("joins the context and the question of a media description", () => {
    const fileUrl = "https://example.test/fixture.mp4";
    for (const [input, context] of [
      [{ query: "Who speaks?", context: "A film" }, "A film\nWho speaks?"],
      [{ prompt: "Who speaks?", context: "A film" }, "A film\nWho speaks?"],
      [{ query: " ", context: "A film" }, "A film"],
      [{ query: "A film", context: "A film" }, "A film"],
    ] as const) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "describe_video",
          input: { fileUrl, ...input },
        }),
      ).toEqual({ toolName: "describe_video", input: { fileUrl, context } });
    }
  });

  it("reads requested as userRequested in a rename", () => {
    expect(
      renameToolFieldAliases("rename-thread", ["title", "userRequested"], {
        title: "Plans",
        requested: true,
      }),
    ).toEqual({ title: "Plans", userRequested: true });
  });

  it("leaves ambiguous description arguments and other targets for validation", () => {
    const fileUrl = "https://example.test/fixture.png";
    const query = "Read the sign";
    const calls = [
      { toolName: "describe_image", input: { fileUrl, query, format: "json" } },
      {
        toolName: "describe_image",
        input: { fileUrl, query: ["Read the sign"] },
      },
      {
        toolName: "describe_image",
        instanceId: "peer",
        input: { fileUrl, query },
      },
      { toolName: "web-search", input: { fileUrl, query } },
    ];

    for (const call of calls) {
      expect(normalizeExecuteToolArgs(call)).toEqual(call);
    }
  });

  it("decodes a single structured string inside MiniMax's nested input array", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { toolName: "cortex-read", input: ['{"path":"/a.md"}'] },
      }),
    ).toEqual({ toolName: "cortex-read", input: { path: "/a.md" } });
    expect(
      normalizeExecuteToolArgs({
        input: { toolName: "cortex-read", input: ["plain text"] },
      }),
    ).toEqual({ toolName: "cortex-read", input: ["plain text"] });
  });

  it("moves GLM's sibling target field into nested AI run arguments", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          toolName: "ai-run",
          skill: "assistant",
          input: { prompt: "Check the file" },
        },
      }),
    ).toEqual({
      toolName: "ai-run",
      input: { skill: "assistant", prompt: "Check the file" },
    });
    const conflicting = {
      input: {
        toolName: "ai-run",
        skill: "assistant",
        input: { skill: "other" },
      },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
  });
  it("unwraps a call nested one level too deep", () => {
    expect(
      normalizeExecuteToolArgs({
        callbackMode: "wait",
        input: { toolName: "cortex-write", input: { path: "/a.md" } },
      }),
    ).toEqual({
      callbackMode: "wait",
      toolName: "cortex-write",
      input: { path: "/a.md" },
    });
  });

  it("runs nothing for a tool that is only named inside input", () => {
    for (const input of [
      { toolName: "cortex-audit" },
      { toolName: "cortex-audit", callbackMode: "wait" },
    ]) {
      expect(normalizeExecuteToolArgs({ input })).toEqual({ input });
      expect(nestedTargetName({ input })).toBe("cortex-audit");
    }
    // Its fields stand beside it, so this is a call.
    expect(
      normalizeExecuteToolArgs({
        input: { toolName: "cortex-audit" },
        path: "/a.md",
      }),
    ).toEqual({ toolName: "cortex-audit", input: { path: "/a.md" } });
    expect(
      normalizeExecuteToolArgs({
        input: { toolName: "cortex-audit", input: {} },
      }),
    ).toEqual({ toolName: "cortex-audit", input: {} });
  });

  it("unwraps MiniMax's envelope wrapped in one extra input level", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { input: { toolName: "media-history", input: {} } },
      }),
    ).toEqual({ toolName: "media-history", input: {} });
    expect(
      normalizeExecuteToolArgs({
        callbackMode: "wait",
        input: {
          input: { toolName: "cortex-write", input: { path: "/a.md" } },
        },
      }),
    ).toEqual({
      callbackMode: "wait",
      toolName: "cortex-write",
      input: { path: "/a.md" },
    });
    // A middle level with other fields is ambiguous: leave it for validation.
    const ambiguous = {
      input: { input: { toolName: "media-history" }, limit: 5 },
    };
    expect(normalizeExecuteToolArgs(ambiguous)).toEqual(ambiguous);
  });

  it("retains an invented callbackMode for validation", () => {
    expect(
      normalizeExecuteToolArgs({
        callbackMode: "omit",
        toolName: "cortex-read",
        input: { path: "/a.md" },
      }),
    ).toEqual({
      callbackMode: "omit",
      toolName: "cortex-read",
      input: { path: "/a.md" },
    });
  });

  it("unwraps a redundant local dispatcher and retains the nested endLoop intent", () => {
    const inner = {
      toolName: "rename-thread",
      input: { title: "Plans" },
      callbackMode: "endLoop",
    };
    const raw = { toolName: "execute-tool", input: inner };
    expect(normalizeExecuteToolArgs(raw)).toEqual(inner);
    expect(raw.input).toBe(inner);
    expect(normalizeExecuteToolArgs({ ...raw, instanceId: "other" })).toEqual({
      ...raw,
      instanceId: "other",
    });
  });

  it("drops every extra local dispatcher level around the target", () => {
    const target = { toolName: "fetch-url", input: { url: "https://a.b" } };
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          toolName: "execute-tool",
          input: { toolName: "execute-tool", input: target },
        },
      }),
    ).toEqual(target);
    // A middle level with its own fields stays for validation.
    const mixed = {
      toolName: "execute-tool",
      input: {
        toolName: "execute-tool",
        callbackMode: "detach",
        input: target,
      },
    };
    expect(normalizeExecuteToolArgs(mixed).toolName).toBe("execute-tool");
  });

  // glm-5.3, prod 2026-12-28 rNimmhmG: a rename wrapped in the dispatcher
  // repeated its title and description beside the inner input.
  it("unwraps a self-wrapped call that repeats its own fields", () => {
    const input = { title: "Title", description: "Summary" };
    const wrapped = (repeated: Record<string, string>) => ({
      toolName: "execute-tool",
      input: { toolName: "rename-thread", input, ...repeated },
    });
    expect(normalizeExecuteToolArgs(wrapped(input))).toEqual({
      toolName: "rename-thread",
      input,
    });
    // A second, different value stays for validation.
    const conflict = wrapped({ ...input, title: "Other" });
    expect(normalizeExecuteToolArgs(conflict)).toEqual(conflict);
  });

  it("reads a bounded Cortex range sent without a target", () => {
    const input = { path: "/documents/draft.md", startLine: 3, endLine: 8 };
    const expected = { toolName: "cortex-read", input, callbackMode: "wait" };
    expect(
      normalizeExecuteToolArgs({ ...input, callbackMode: "wait" }),
    ).toEqual(expected);
    const ambiguous = { path: input.path };
    expect(normalizeExecuteToolArgs(ambiguous)).toEqual(ambiguous);
    const remote = { ...input, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("renames a target's field aliases inside the envelope", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_video",
        input: { prompt: "p", durationSeconds: 8 },
      }),
    ).toEqual({
      toolName: "generate_video",
      input: { prompt: "p", duration: 8 },
    });
    // The canonical field keeps its value; the alias stays for validation.
    const both = {
      toolName: "generate_video",
      input: { prompt: "p", duration: 5, durationSeconds: 8 },
    };
    expect(normalizeExecuteToolArgs(both)).toBe(both);
  });

  it("renames ratio to aspectRatio for every tool with that field", () => {
    for (const toolName of ["generate_video", "generate_image", "crop_image"]) {
      expect(
        normalizeExecuteToolArgs({
          toolName,
          input: { prompt: "p", ratio: "16:9" },
        }),
      ).toEqual({ toolName, input: { prompt: "p", aspectRatio: "16:9" } });
    }
  });

  it.each([
    ["path", "destination"],
    ["source", "destination"],
    ["source", "target"],
  ])("normalizes the exact Cortex move fields %s and %s", (from, to) => {
    const toolName = "cortex-move";
    const expected = { from: "/documents/draft.md", to: "/documents/final.md" };
    const input = { [from]: expected.from, [to]: expected.to };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: expected,
    });
    expect(renameToolFieldAliases(toolName, ["from", "to"], input)).toEqual(
      expected,
    );
    const conflicting = { ...input, to: "/documents/other.md" };
    expect(renameToolFieldAliases(toolName, ["from", "to"], conflicting)).toBe(
      conflicting,
    );
  });

  it.each(["false", "true"])(
    "uses a literal quoted %s for Cortex Write createParents",
    (createParents) => {
      const toolName = "cortex-write";
      const input = {
        path: "/documents/draft.md",
        content: "Draft",
        createParents,
      };
      const expected = { ...input, createParents: createParents === "true" };
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: expected,
      });
      expect(
        renameToolFieldAliases(
          toolName,
          ["path", "content", "createParents"],
          input,
        ),
      ).toEqual(expected);
      const ambiguous = { ...input, createParents: "yes" };
      expect(
        renameToolFieldAliases(
          toolName,
          ["path", "content", "createParents"],
          ambiguous,
        ),
      ).toBe(ambiguous);
    },
  );

  it("preserves Python code and omits the null optional files list", () => {
    const toolName = "run_code";
    const input = { code: "print(1)", files: null };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: { code: input.code },
    });
    expect(renameToolFieldAliases(toolName, ["code", "files"], input)).toEqual({
      code: input.code,
    });
    const explicit = { ...input, files: ["/documents/example.md"] };
    expect(renameToolFieldAliases(toolName, ["code", "files"], explicit)).toBe(
      explicit,
    );
  });

  it("uses a single video media URL as a guiding reference", () => {
    const url = "https://example.com/reference.png";
    const input = {
      prompt: "Animate the scene",
      duration: 8,
      aspectRatio: "16:9",
      inputMediaUrl: url,
    };
    const expected = {
      prompt: input.prompt,
      duration: input.duration,
      aspectRatio: input.aspectRatio,
      frameReferences: [{ url, role: "reference" }],
    };
    expect(
      normalizeExecuteToolArgs({ toolName: "generate_video", input }),
    ).toEqual({ toolName: "generate_video", input: expected });
    expect(
      renameToolFieldAliases(
        "generate_video",
        ["prompt", "frameReferences"],
        input,
      ),
    ).toEqual(expected);

    // The same picture already named with its role (prod 2027-01-02 yD3TDtGR).
    const { inputMediaUrl: sent, ...rest } = input;
    const first = [{ url: sent, role: "first" }];
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_video",
        input: { ...input, frameReferences: first },
      }),
    ).toEqual({
      toolName: "generate_video",
      input: { ...rest, frameReferences: first },
    });
    for (const original of [
      { ...input, inputMediaUrl: [url] },
      {
        ...input,
        frameReferences: [{ url: "https://example.com/other.png", role: "reference" }],
      },
    ]) {
      const call = { toolName: "generate_video", input: original };
      expect(normalizeExecuteToolArgs(call)).toBe(call);
    }
    const duplicate = { ...input, frameReferences: expected.frameReferences };
    expect(
      normalizeExecuteToolArgs({ toolName: "generate_video", input: duplicate }),
    ).toEqual({ toolName: "generate_video", input: expected });
    expect(
      renameToolFieldAliases(
        "generate_video",
        ["prompt", "frameReferences"],
        { ...duplicate, inputMediaUrl: `"${url}"` },
      ),
    ).toEqual(expected);
    const remote = { toolName: "generate_video", input, instanceId: "remote" };
    expect(normalizeExecuteToolArgs(remote)).toBe(remote);
  });

  it("preserves the first frame and resolution from the nested video aliases", () => {
    const toolName = "generate_video";
    const url = "https://example.test/first.png";
    const input = {
      prompt: "Animate the scene",
      duration: 8,
      targetResolution: "720p",
      firstFrame: { url },
    };
    const expected = {
      prompt: input.prompt,
      duration: input.duration,
      resolution: input.targetResolution,
      frameReferences: [{ url, role: "first" }],
    };
    expect(normalizeExecuteToolArgs({ input: { toolName, input } })).toEqual({
      toolName,
      input: expected,
    });
    expect(
      renameToolFieldAliases(toolName, Object.keys(expected), input),
    ).toEqual(expected);

    for (const otherInput of [
      { frameReferences: [{ url, role: "last" }] },
      { inputMediaUrl: "https://example.test/other.png" },
      { firstFrame: { url, role: "last" } },
    ]) {
      const conflicting = { ...input, ...otherInput };
      expect(
        normalizeExecuteToolArgs({ toolName, input: conflicting }),
      ).toMatchObject({ input: { firstFrame: conflicting.firstFrame } });
    }
    expect(
      normalizeExecuteToolArgs({
        toolName,
        input: { ...input, resolution: "1080p" },
      }),
    ).toMatchObject({
      input: { resolution: "1080p", targetResolution: "720p" },
    });
    const remote = { toolName, input, instanceId: "remote" };
    expect(normalizeExecuteToolArgs(remote)).toBe(remote);
  });

  it("reads a media model id used as the tool name as that tool with the model picked", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "flux-3-klein",
        input: { prompt: "p" },
      }),
    ).toEqual({
      toolName: "generate_image",
      input: { prompt: "p", model: "flux-3-klein" },
    });
    // A different model in input is never overwritten.
    const conflict = {
      toolName: "flux-3-klein",
      input: { prompt: "p", model: "chroma" },
    };
    expect(normalizeExecuteToolArgs(conflict)).toBe(conflict);
  });

  it("drops an alias that repeats the canonical value (prod efLshwn8)", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { prompt: "p", aspectRatio: "16:9", ratio: "16:9" },
      }),
    ).toEqual({
      toolName: "generate_image",
      input: { prompt: "p", aspectRatio: "16:9" },
    });
    // Two different values stay for validation to name.
    const conflict = {
      toolName: "generate_image",
      input: { prompt: "p", aspectRatio: "16:9", ratio: "9:16" },
    };
    expect(normalizeExecuteToolArgs(conflict)).toBe(conflict);
  });

  it("removes a numbered image aspect ratio only when it duplicates the first", () => {
    const input = {
      prompt: "Draw a cedar",
      inputMediaUrl: "/uploads/reference.png",
      aspectRatio: "16:9",
    };
    const duplicate = { ...input, aspectRatio2: "16:9" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: duplicate,
      }),
    ).toEqual({ toolName: "generate_image", input });
    expect(
      renameToolFieldAliases("generate_image", Object.keys(input), duplicate),
    ).toEqual(input);
    for (const ambiguous of [
      { ...input, aspectRatio2: "9:16" },
      { prompt: input.prompt, aspectRatio2: "16:9" },
    ]) {
      expect(
        renameToolFieldAliases("generate_image", Object.keys(input), ambiguous),
      ).toBe(ambiguous);
    }
    expect(
      renameToolFieldAliases(
        "generate_image",
        [...Object.keys(input), "aspectRatio2"],
        duplicate,
      ),
    ).toBe(duplicate);
  });

  it("renames a describe tool's media-typed url to fileUrl (prod C9zUL1si)", () => {
    for (const [toolName, field] of [
      ["describe_video", "videoUrl"],
      ["describe_video", "inputVideoUrl"],
      ["describe_image", "imageUrl"],
      ["describe_audio", "audioUrl"],
      ["describe_video", "url"],
    ] as const) {
      expect(
        normalizeExecuteToolArgs({
          toolName,
          input: { [field]: "/api/en-GLOBAL/f.bin" },
        }),
      ).toEqual({ toolName, input: { fileUrl: "/api/en-GLOBAL/f.bin" } });
    }
  });

  it("uses the supplied file URL for frame extraction without overriding conflicts", () => {
    const toolName = "extract_video_frame";
    const fileUrl = "https://example.test/clip.mp4";
    expect(normalizeExecuteToolArgs({ toolName, input: { fileUrl } })).toEqual({
      toolName,
      input: { videoUrl: fileUrl },
    });
    expect(renameToolFieldAliases(toolName, ["videoUrl"], { fileUrl })).toEqual(
      {
        videoUrl: fileUrl,
      },
    );

    const conflicting = {
      toolName,
      input: { fileUrl, videoUrl: "https://example.test/other.mp4" },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
  });

  it("renames favorite-update's favoriteId to its id", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "favorite-update",
        input: { favoriteId: "f1", videoVisionModelSelection: null },
      }),
    ).toEqual({
      toolName: "favorite-update",
      input: { id: "f1", videoVisionModelSelection: null },
    });
  });

  it("drops invented fields around a complete rename (prod zijjnLxH)", () => {
    const toolName = "rename-thread";
    const named = { title: "T", description: "D" };
    for (const [extra, kept] of [
      [{ titleUserRequested: false }, { userRequested: false }],
      [{ titleUserRequested: true }, { userRequested: true }],
      [{ generated_title: "" }, {}],
      [{ requestedTitle: "Other" }, {}],
      [{ systemModifier: "x" }, {}],
      [{ userRequested_note: "asked" }, {}],
    ] as const) {
      expect(
        normalizeExecuteToolArgs({ toolName, input: { ...named, ...extra } }),
      ).toEqual({ toolName, input: { ...named, ...kept } });
    }
    // A second call packed in, another chat, or a text with no preview given
    // may carry meaning, so the refusal names them.
    for (const extra of [
      { toolName: "generate_video", input: { prompt: "p" } },
      { threadId: "t1" },
    ]) {
      const call = { toolName, input: { ...named, ...extra } };
      expect(normalizeExecuteToolArgs(call)).toEqual(call);
    }
    const noPreview = { toolName, input: { title: "T", blurb: "B" } };
    expect(normalizeExecuteToolArgs(noPreview)).toEqual(noPreview);
  });

  it("reads arguments written as the callback mode (prod 9F7vgmv3)", () => {
    const input = { title: "T", description: "D" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "rename-thread",
        callbackMode: JSON.stringify(input),
      }),
    ).toEqual({ toolName: "rename-thread", input });
    const unreadable = { toolName: "rename-thread", callbackMode: "later" };
    expect(normalizeExecuteToolArgs(unreadable)).toEqual(unreadable);
  });

  it("reads a longer video as the longest and a version written with .0", () => {
    const toolName = "generate_video";
    expect(
      normalizeExecuteToolArgs({
        toolName,
        input: { prompt: "p", duration: 300, model: "seedance-2-0-mini" },
      }),
    ).toEqual({
      toolName,
      input: { prompt: "p", duration: 120, model: "seedance-2-mini" },
    });
    // An invented id stays, and the refusal names the closest ones.
    const invented = { toolName, input: { prompt: "p", model: "video-9" } };
    expect(normalizeExecuteToolArgs(invented)).toEqual(invented);
  });

  it("reads fields of a neighbouring tool that mean one thing or nothing", () => {
    for (const [toolName, input, expected] of [
      ["cortex-delete", { source: "/documents/a.md" }, { path: "/documents/a.md" }],
      ["fetch-url", { url: "https://a.test/", maxResults: "5" }, { url: "https://a.test/" }],
      [
        "fetch-url",
        {
          url: "https://a.test/f.pdf",
          limit: 5,
          path: "/documents/a.pdf",
          saveTo: "/documents/b.pdf",
        },
        { url: "https://a.test/f.pdf", saveTo: "/documents/b.pdf" },
      ],
      ["fetch-url", { url: "https://a.test/", json: true }, { url: "https://a.test/" }],
      ["cortex-revision", { path: "/documents/a.md", revisionId: "r1" }, { revisionId: "r1" }],
      ["cortex-search", { query: "tax", maxLines: 1 }, { query: "tax" }],
      ["cortex-list", { path: "/documents", prefix: "a", maxResults: 5 }, { path: "/documents" }],
      ["support-tickets", { number: 1, threadId: "t1" }, {}],
      ["thread-messages", { all: true }, {}],
      ["rename-thread", { title: "T", description: "D", input: "x" }, { title: "T", description: "D" }],
    ] as const) {
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: expected,
      });
    }
    // Two different files, or a file without its version, stay for the check.
    for (const kept of [
      {
        toolName: "cortex-delete",
        input: { source: "/documents/a.md", path: "/documents/b.md" },
      },
      { toolName: "cortex-revision", input: { path: "/documents/a.md" } },
    ]) {
      expect(normalizeExecuteToolArgs(kept)).toEqual(kept);
    }
  });

  it("reads a record's own name for its id (prod nc9R26PC)", () => {
    for (const [toolName, name] of [
      ["skill-get", "skillId"],
      ["skill-vote", "skillId"],
      ["voice-update", "voiceId"],
      ["cron-get", "taskId"],
    ] as const) {
      expect(
        normalizeExecuteToolArgs({ toolName, input: { [name]: "r1" } }),
      ).toEqual({ toolName, input: { id: "r1" } });
    }
    // A favorite has a skill of its own: that field keeps its name.
    const own = { toolName: "favorite-update", input: { skillId: "s1" } };
    expect(normalizeExecuteToolArgs(own)).toEqual(own);
  });

  it.each(["favorite-delete", "favorite-get"])(
    "%s uses the supplied favorite ID and rejects conflicting IDs",
    (toolName) => {
      const input = { favoriteId: "f1" };
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: { id: "f1" },
      });
      expect(renameToolFieldAliases(toolName, ["id"], input)).toEqual({
        id: "f1",
      });

      const conflicting = { ...input, id: "f2" };
      expect(
        normalizeExecuteToolArgs({ toolName, input: conflicting }),
      ).toEqual({
        toolName,
        input: conflicting,
      });
    },
  );

  it("unwraps a quoted image reference", () => {
    for (const wrapped of [
      "`https://a.example/cat.png`",
      '"https://a.example/cat.png"',
      "<https://a.example/cat.png>",
    ]) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "generate_image",
          input: { prompt: "A cat", inputMediaUrl: wrapped },
        }),
      ).toEqual({
        toolName: "generate_image",
        input: { prompt: "A cat", inputMediaUrl: "https://a.example/cat.png" },
      });
    }
    const prose = {
      toolName: "generate_image",
      input: { prompt: "A cat", inputMediaUrl: '"the cat picture"' },
    };
    expect(normalizeExecuteToolArgs(prose)).toEqual(prose);
  });

  it("unwraps an upscale reference only when it is a valid media link", () => {
    const request = {
      toolName: "upscale_image",
      input: { inputMediaUrl: '"https://a.example/cat.png"', scale: 2 },
    };
    expect(normalizeExecuteToolArgs(request)).toEqual({
      toolName: "upscale_image",
      input: { inputMediaUrl: "https://a.example/cat.png", scale: 2 },
    });

    const fileNameOnly = { ...request, input: { inputMediaUrl: '"cat.png"' } };
    const remote = { ...request, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(fileNameOnly)).toEqual(fileNameOnly);
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("drops a second input level around a named target's fields", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: { input: { path: "/documents/a.md", content: "x" } },
        callbackMode: "wait",
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: { path: "/documents/a.md", content: "x" },
      callbackMode: "wait",
    });
    // The v1 routes take input as text: left as sent.
    const text = { toolName: "v1-embeddings", input: { input: "hello" } };
    expect(normalizeExecuteToolArgs(text)).toEqual(text);
  });

  it("searches the model list by a provider filter", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "models",
        input: { modelType: "text", provider: "Venice" },
      }),
    ).toEqual({
      toolName: "models",
      input: { modelType: "text", query: "Venice" },
    });
    const both = {
      toolName: "models",
      input: { query: "glm", provider: "Venice" },
    };
    expect(normalizeExecuteToolArgs(both)).toEqual(both);
  });

  it("uses the model search term as the catalog query", () => {
    const input = { modelType: "text", search: "deepseek" };
    const expected = { modelType: "text", query: "deepseek" };
    expect(normalizeExecuteToolArgs({ toolName: "models", input })).toEqual({
      toolName: "models",
      input: expected,
    });
    expect(
      renameToolFieldAliases("models", ["modelType", "query"], input),
    ).toEqual(expected);
    const conflicting = { ...input, query: "llama" };
    expect(
      renameToolFieldAliases("models", ["modelType", "query"], conflicting),
    ).toEqual(conflicting);
    // prod 93s-qzbQ
    expect(
      normalizeExecuteToolArgs({
        toolName: "models",
        input: { type: "text", search: "deepseek" },
      }),
    ).toEqual({ toolName: "models", input: expected });
  });

  it("reads invented model filters with one catalog meaning (prod 93s-qzbQ)", () => {
    const listed = (input: Record<string, string | boolean>): object =>
      normalizeExecuteToolArgs({ toolName: "models", input });
    expect(listed({ modality: "image" })).toEqual({
      toolName: "models",
      input: { modelType: "image" },
    });
    expect(listed({ type: "image", model: "flux" })).toEqual({
      toolName: "models",
      input: { modelType: "image", query: "flux" },
    });
    expect(
      listed({ modelType: "image", supportsReferenceImage: true, unsafe: true }),
    ).toEqual({
      toolName: "models",
      input: {
        modelType: "image",
        inputType: "image",
        contentLevel: "enums.content.uncensored",
      },
    });
    // No filter says "must not", and another value contradicts the flag.
    const unclear: Record<string, string | boolean>[] = [
      { unsafe: false },
      { supportsReferenceImage: true, inputType: "text" },
    ];
    for (const input of unclear) {
      expect(listed(input)).toEqual({ toolName: "models", input });
    }
  });

  it("takes a page size and the chat's folder in a message search (prod TzJkkjDZ)", () => {
    const toolName = "vibe_agent_chat_threads_threadId_messages_search_GET";
    const search = { threadId: "a", query: "lighthouse" };
    expect(
      normalizeExecuteToolArgs({
        toolName,
        input: { ...search, limit: 10, rootFolderId: "private" },
      }),
    ).toEqual({ toolName, input: { ...search, pagination: { limit: 10 } } });
    const unclear = { ...search, limit: 10, pagination: { limit: 20 } };
    expect(normalizeExecuteToolArgs({ toolName, input: unclear })).toEqual({
      toolName,
      input: unclear,
    });
  });

  it("uses the catalog result's content field as a model filter", () => {
    const input = { modelType: "image", content: "uncensored" };
    const expected = {
      modelType: "image",
      contentLevel: "enums.content.uncensored",
    };
    expect(normalizeExecuteToolArgs({ toolName: "models", input })).toEqual({
      toolName: "models",
      input: expected,
    });
    expect(renameToolFieldAliases("models", ["contentLevel"], input)).toEqual(
      expected,
    );
    const conflicting = { ...input, contentLevel: "enums.content.open" };
    expect(
      renameToolFieldAliases("models", ["contentLevel"], conflicting),
    ).toEqual(conflicting);
  });

  it.each(["pageSize", "maxResults"])(
    "drops %s from the complete model list and leaves later pages for validation",
    (field) => {
      expect(
        normalizeExecuteToolArgs({
          toolName: "models",
          input: { modelType: "image", [field]: 60, page: 1 },
        }),
      ).toEqual({ toolName: "models", input: { modelType: "image" } });
      const later = { toolName: "models", input: { page: 2, [field]: 60 } };
      expect(normalizeExecuteToolArgs(later)).toEqual({
        toolName: "models",
        input: { page: 2 },
      });
    },
  );

  it("keeps a real callbackMode sent in the wrong case", () => {
    expect(
      normalizeExecuteToolArgs({
        callbackMode: "Detach",
        toolName: "cortex-read",
        input: { path: "/a.md" },
      }),
    ).toEqual({
      callbackMode: "detach",
      toolName: "cortex-read",
      input: { path: "/a.md" },
    });
  });

  it("moves a nested wait to the envelope for local image generation", () => {
    const request = {
      toolName: "generate_image",
      input: { prompt: "A cedar tree", callbackMode: "wait" },
    };
    const expected = {
      toolName: "generate_image",
      input: { prompt: "A cedar tree" },
      callbackMode: "wait",
    };
    expect(normalizeExecuteToolArgs(request)).toEqual(expected);
    expect(normalizeExecuteToolArgs(expected)).toEqual(expected);
    expect(
      normalizeExecuteToolArgs({ ...request, callbackMode: "wait" }),
    ).toEqual(expected);

    const conflicting = { ...request, callbackMode: "detach" };
    const remote = { ...request, instanceId: "peer" };
    const approve = {
      ...request,
      input: { ...request.input, callbackMode: "approve" },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    expect(normalizeExecuteToolArgs(approve)).toEqual({
      ...expected,
      callbackMode: "approve",
    });
  });

  it("moves a nested wait to the envelope for local ai-run (prod lA7LBZ7G)", () => {
    const request = {
      toolName: "ai-run",
      input: {
        skill: "vibe-coder",
        prompt: "Check build status",
        callbackMode: "wait",
      },
    };
    const expected = {
      toolName: "ai-run",
      input: {
        skill: "vibe-coder",
        prompt: "Check build status",
      },
      callbackMode: "wait",
    };
    expect(normalizeExecuteToolArgs(request)).toEqual(expected);
    expect(
      normalizeExecuteToolArgs({ ...request, callbackMode: "wait" }),
    ).toEqual(expected);

    const conflicting = { ...request, callbackMode: "detach" };
    const remote = { ...request, instanceId: "peer" };
    const nestedDetach = {
      ...request,
      input: { ...request.input, callbackMode: "detach" },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    expect(normalizeExecuteToolArgs(nestedDetach)).toEqual({
      ...expected,
      callbackMode: "detach",
    });
  });

  it("uses a single local endLoop mode for both dispatch and the stream loop", () => {
    const request = {
      toolName: "generate_image",
      input: {
        prompt: "A cedar tree",
        aspectRatio: "16:9",
        callbackMode: "endLoop",
      },
    };
    const normalized = {
      toolName: request.toolName,
      input: { prompt: "A cedar tree", aspectRatio: "16:9" },
      callbackMode: "endLoop",
    };
    expect(normalizeExecuteToolArgs(request)).toEqual(normalized);
    expect(normalizeExecuteToolArgs(normalized)).toEqual(normalized);
    expect(modelDispatchControls("execute-tool", request)).toMatchObject({
      wrappedToolName: request.toolName,
      callbackMode: "endLoop",
    });

    const conflicting = { ...request, callbackMode: "wait" };
    const remote = { ...request, toolName: "peer__generate_image" };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("leaves valid and unrecoverable args unchanged", () => {
    const valid = {
      toolName: "rename-thread",
      input: { title: "t" },
      callbackMode: "endLoop",
    };
    expect(normalizeExecuteToolArgs(valid)).toEqual(valid);
    const noToolName = { callbackMode: "wait", input: { path: "/a.md" } };
    expect(normalizeExecuteToolArgs(noToolName)).toEqual(noToolName);
  });

  it("parses an input sent as a JSON string", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "rename-thread",
        input: '{"title":"Image Generation Inquiry"}',
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "Image Generation Inquiry" },
    });
  });

  it("leaves an unparseable input string for the validation error", () => {
    const args = {
      toolName: "rename-thread",
      input: '{"description":<arg_value>broken',
    };
    expect(normalizeExecuteToolArgs(args)).toEqual(args);
  });

  it("decodes a complete rename preview with only the final brace missing", () => {
    const request = {
      toolName: "rename-thread",
      callbackMode: "endLoop",
      title: "Weekend plans",
      input: '{"description":"Comparing \\"local\\" trains."',
    };
    expect(normalizeExecuteToolArgs(request)).toEqual({
      toolName: "rename-thread",
      callbackMode: "endLoop",
      input: {
        title: "Weekend plans",
        description: 'Comparing "local" trains.',
      },
    });

    const unfinished = { ...request, input: request.input.slice(0, -1) };
    const otherField = { ...request, input: '{"summary":"Train times"' };
    const remote = { ...request, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(unfinished)).toEqual(unfinished);
    expect(normalizeExecuteToolArgs(otherField)).toEqual(otherField);
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("parses a standalone JSON code block as wrapper input", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "rename-thread",
        input: '```json\n{"title":"Example"}\n```',
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "Example" },
    });
  });

  it("unwraps a nested call whose inner input is a JSON string", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          input: '{"title":"POV Game","description":"Two endings"}',
          toolName: "rename-thread",
        },
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "POV Game", description: "Two endings" },
    });
  });

  it("lifts a local wrapped web search with one arguments object", () => {
    const toolName = "web-search";
    const input = { query: "fixture", provider: "auto", maxResults: 4 };
    const nested = { toolName, arguments: input };
    expect(normalizeExecuteToolArgs({ input: nested })).toEqual({
      toolName,
      input,
    });
    expect(
      normalizeExecuteToolArgs({ toolName: "execute-tool", input: nested }),
    ).toEqual({
      toolName,
      input,
    });
    expect(
      normalizeExecuteToolArgs({ input: { ...nested, instanceId: "peer" } }),
    ).toEqual({
      toolName,
      input: { arguments: input },
      instanceId: "peer",
    });
    expect(
      normalizeExecuteToolArgs({
        input: { ...nested, input: { query: "other" } },
      }),
    ).toEqual({
      toolName,
      input: { arguments: input, query: "other" },
    });
  });

  it("retains direct target fields in a nested envelope without an input field", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          toolName: "rename-thread",
          threadId: "sample-thread",
          title: "Sample title",
          instanceId: "sample-instance",
          callbackMode: "detach",
        },
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { threadId: "sample-thread", title: "Sample title" },
      instanceId: "sample-instance",
      callbackMode: "detach",
    });
  });

  it("repairs an encoded input object that was closed too early or sent twice", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: '{"path":"/a.md"}, "content":"hi"}',
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: { path: "/a.md", content: "hi" },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-read",
        input: '{"path":"/a.md"}{"path":"/a.md"}',
      }),
    ).toEqual({ toolName: "cortex-read", input: { path: "/a.md" } });
    expect(
      normalizeExecuteToolArgs({ toolName: "cortex-read", input: '{"path":' }),
    ).toEqual({ toolName: "cortex-read", input: '{"path":' });
  });

  it("keeps malformed explicit inner input available for validation", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { toolName: "rename-thread", input: "truncated JSON" },
      }),
    ).toEqual({ toolName: "rename-thread", input: "truncated JSON" });
  });

  it("reports the nested envelope's shapes without leaking field values", () => {
    expect(
      describeNestedExecuteToolArgs({ input: [], threadId: "sample-thread" }),
    ).toEqual({
      nestedExecuteToolTargetShape: "missing",
      nestedExecuteToolInputShape: "array",
      nestedExecuteToolSiblingFields: true,
    });
  });

  it("strips a redundant toolName inside input when it matches the outer toolName", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-list",
        input: { path: "/notes", toolName: "cortex-list" },
      }),
    ).toEqual({
      toolName: "cortex-list",
      input: { path: "/notes" },
    });
  });

  it("unwraps repeated envelopes for local targets without an input field", () => {
    for (const args of [
      {
        toolName: "rename-thread",
        input: { title: "Weekend plans", description: "Trip ideas" },
      },
      {
        toolName: "describe_image",
        input: {
          fileUrl:
            "/uploads/images/356d6cec-ff16-4f61-8bb9-13c07de5af41/sample.png.md",
          context: "Describe the fixture image",
        },
      },
      {
        toolName: "cortex-write",
        input: { path: "/documents/note.md", content: "Example" },
        callbackMode: "wait",
      },
      {
        toolName: "tool-help",
        input: { toolName: "cortex-read" },
        callbackMode: "wait",
      },
      // DeepSeek on NanoGPT, prod 2026-12-20 kETb7xlG: no per-tool list.
      {
        toolName: "run-code",
        input: { code: "print(1)" },
      },
    ]) {
      expect(
        normalizeExecuteToolArgs({
          ...args,
          input: { toolName: args.toolName, input: args.input },
        }),
      ).toEqual(args);
    }
  });

  it("unwraps a repeated local rename only when the two previews agree", () => {
    const toolName = "rename-thread";
    const input = { title: "Weekend plans", description: "Trip ideas" };
    const repeated = {
      toolName,
      input: { toolName, input, description: input.description },
    };
    expect(normalizeExecuteToolArgs(repeated)).toEqual({ toolName, input });
    expect(
      normalizeExecuteToolArgs({
        ...repeated,
        input: { ...repeated.input, description: "Different preview" },
      }),
    ).toEqual({
      toolName,
      input: { input, description: "Different preview" },
    });
    expect(
      normalizeExecuteToolArgs({ ...repeated, instanceId: "peer" }),
    ).toEqual({
      toolName,
      input: { input, description: input.description },
      instanceId: "peer",
    });
  });

  it("keeps a local rename preview outside an empty repeated input", () => {
    const toolName = "rename-thread";
    const description = "Trip ideas";
    const args = {
      toolName,
      callbackMode: "endLoop",
      input: { toolName, input: {}, description },
    };
    expect(normalizeExecuteToolArgs(args)).toEqual({
      toolName,
      callbackMode: "endLoop",
      input: { description },
    });
    expect(normalizeExecuteToolArgs({ ...args, instanceId: "peer" })).toEqual({
      ...args,
      instanceId: "peer",
      input: { input: {}, description },
    });
  });

  it("unwraps a second local cortex-edit input without a repeated toolName", () => {
    const input = {
      path: "/documents/example.md",
      find: "old",
      replace: "new",
    };
    const wrapped = { toolName: "cortex-edit", input: { input } };
    expect(normalizeExecuteToolArgs(wrapped)).toEqual({ ...wrapped, input });
    const remote = { ...wrapped, instanceId: "peer" };
    const mixed = { ...wrapped, input: { input, path: "/documents/other.md" } };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    expect(normalizeExecuteToolArgs(mixed)).toEqual(mixed);
  });

  it("moves a repeated envelope's own mode and keeps a remote one for validation", () => {
    const input = { path: "/documents/note.md", content: "Example" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: { toolName: "cortex-write", input, callbackMode: "detach" },
      }),
    ).toEqual({ toolName: "cortex-write", input, callbackMode: "detach" });
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: { toolName: "cortex-write", input },
        instanceId: "remote",
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: { input },
      instanceId: "remote",
    });
  });

  it("unwraps a repeated local rename alongside a compatible nested endLoop", () => {
    const toolName = "rename-thread";
    const input = { title: "Weekend plans", description: "Trip ideas" };
    const wrapped = {
      toolName,
      input: { toolName, input, callbackMode: "endLoop" },
    };
    const normalized = { toolName, input, callbackMode: "endLoop" };

    expect(normalizeExecuteToolArgs(wrapped)).toEqual(normalized);
    expect(
      normalizeExecuteToolArgs({ ...wrapped, callbackMode: "endLoop" }),
    ).toEqual(normalized);
    expect(
      normalizeExecuteToolArgs({ ...wrapped, callbackMode: "wait" }),
    ).toEqual({
      toolName,
      input: { input, callbackMode: "endLoop" },
      callbackMode: "wait",
    });
  });

  it("lifts a local title and preview from a second input beside endLoop", () => {
    const toolName = "rename-thread";
    const input = { title: "Weekend plans", description: "Trip ideas" };
    const wrapped = { toolName, input: { input, callbackMode: "endLoop" } };
    expect(normalizeExecuteToolArgs(wrapped)).toEqual({
      toolName,
      input,
      callbackMode: "endLoop",
    });
    expect(
      normalizeExecuteToolArgs({ ...wrapped, callbackMode: "wait" }),
    ).toEqual({ ...wrapped, callbackMode: "wait" });
  });

  it("lifts a local tool-help query and its callback mode together", () => {
    const toolName = "tool-help";
    const input = { query: "thread search" };
    const wrapped = { toolName, input: { input, callbackMode: "endLoop" } };
    expect(normalizeExecuteToolArgs(wrapped)).toEqual({
      toolName,
      input,
      callbackMode: "endLoop",
    });

    const waiting = { toolName, input: { input, callbackMode: "wait" } };
    expect(normalizeExecuteToolArgs(waiting)).toEqual({
      toolName,
      input,
      callbackMode: "wait",
    });

    const remote = { ...wrapped, instanceId: "peer" };
    const conflicting = { ...wrapped, callbackMode: "wait" };
    const deferred = { toolName, input: { input, callbackMode: "detach" } };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
    expect(normalizeExecuteToolArgs(deferred)).toEqual({
      toolName,
      input,
      callbackMode: "detach",
    });
  });

  it("drops an extra input level under execute-tool itself (prod rNimmhmG)", () => {
    const input = { content: "a\n\nb", path: "/documents/a-b.md" };
    const call = { toolName: "cortex-write", input };
    const json = JSON.stringify({ input });
    for (const wrapped of [
      { input },
      json,
      // The last closing bracket is missing.
      json.slice(0, -1),
    ]) {
      expect(
        normalizeExecuteToolArgs({ toolName: "execute-tool", input: wrapped }),
      ).toEqual(call);
    }
    const unclear = {
      toolName: "execute-tool",
      input: { input: { path: "/documents/a-b.md" } },
    };
    expect(normalizeExecuteToolArgs(unclear)).toEqual(unclear);
  });

  it("reads a script and its files sent as two objects (prod 8iUbp1fJ)", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "run_code",
        input: '{"code": "print(\\"a\\")\\n"}, {"files": ["/documents/a.csv"]}]',
      }),
    ).toEqual({
      toolName: "run_code",
      input: { code: 'print("a")\n', files: ["/documents/a.csv"] },
    });
  });

  it("makes the picture when the call also names a skill (prod efLshwn8)", () => {
    const input = { prompt: "A cedar tree", model: "qwen-edit" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { ...input, skill: "painter" },
      }),
    ).toEqual({ toolName: "generate_image", input });
    const run = { toolName: "ai-run", input: { prompt: "a", skill: "painter" } };
    expect(normalizeExecuteToolArgs(run)).toEqual(run);
  });

  it("requires a local rename target and a compatible mode to lift a split title", () => {
    const input = {
      input: { toolName: "rename-thread", title: "Weekend plans" },
      description: "Trip ideas",
      callbackMode: "endLoop",
    };
    const call = { toolName: "rename-thread", input };
    expect(normalizeExecuteToolArgs(call)).toEqual({
      toolName: "rename-thread",
      input: { title: "Weekend plans", description: "Trip ideas" },
      callbackMode: "endLoop",
    });

    for (const invalid of [
      { ...call, instanceId: "remote" },
      { ...call, callbackMode: "wait" },
      { ...call, input: { ...input, title: "Conflicting title" } },
      {
        ...call,
        input: {
          ...input,
          input: { ...input.input, toolName: "cortex-write" },
        },
      },
    ]) {
      const result = normalizeExecuteToolArgs(invalid);
      expect(result.input).toMatchObject({ input: invalid.input.input });
    }
  });

  it("restores a rename envelope whose target and title sit below the description", () => {
    // glm-5.3 on OpenUncensored, prod 2026-12-06 16:47.
    const split = {
      input: {
        input: { title: "Weekend plans", toolName: "rename-thread" },
        description: "Trip ideas",
      },
    };
    expect(normalizeExecuteToolArgs(split)).toEqual({
      toolName: "rename-thread",
      input: { title: "Weekend plans", description: "Trip ideas" },
    });
    expect(
      normalizeExecuteToolArgs({ ...split, callbackMode: "endLoop" }),
    ).toEqual({
      callbackMode: "endLoop",
      toolName: "rename-thread",
      input: { title: "Weekend plans", description: "Trip ideas" },
    });
    for (const ambiguous of [
      { ...split, callbackMode: "wait" },
      { ...split, instanceId: "thea" },
      { input: { ...split.input, extra: "x" } },
      {
        input: {
          ...split.input,
          input: { ...split.input.input, toolName: "cortex-write" },
        },
      },
      { input: { ...split.input, input: { toolName: "rename-thread" } } },
    ]) {
      expect(normalizeExecuteToolArgs(ambiguous)["toolName"]).not.toBe(
        "rename-thread",
      );
    }
  });

  it("restores the rename target of an endLoop title call without one (prod 12-19 66Xrw0M_)", () => {
    const bare = {
      input: { title: "Weekend plans", description: "Trip ideas" },
      callbackMode: "endLoop",
    };
    expect(normalizeExecuteToolArgs(bare)).toEqual({
      ...bare,
      toolName: "rename-thread",
    });
    for (const ambiguous of [
      { ...bare, callbackMode: "wait" },
      { input: bare.input },
      { ...bare, instanceId: "thea" },
      { ...bare, input: { ...bare.input, extra: "x" } },
      { ...bare, input: { description: "Trip ideas" } },
    ]) {
      expect(normalizeExecuteToolArgs(ambiguous)["toolName"]).toBeUndefined();
    }
  });

  it("joins a local image prompt with its aspect ratio across two input levels", () => {
    const prompt = "Train arriving at sunrise";
    const input = {
      toolName: "generate_image",
      input: { input: { prompt }, aspectRatio: "16:9" },
    };
    expect(normalizeExecuteToolArgs({ input, callbackMode: "WAIT" })).toEqual({
      toolName: "generate_image",
      input: { prompt, aspectRatio: "16:9" },
      callbackMode: "wait",
    });
    const conflicting = {
      toolName: "generate_image",
      input: { input: { prompt, aspectRatio: "1:1" }, aspectRatio: "16:9" },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
    const remote = { ...input, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("leaves conflicting toolName inside input for validation", () => {
    const conflicting = {
      toolName: "cortex-list",
      input: { toolName: "other-tool" },
    };
    expect(normalizeExecuteToolArgs(conflicting)).toEqual(conflicting);
  });
});

describe("normalizeExecuteToolArgs: XML-host residue (prod 2026-11-30)", () => {
  it("decodes tag residue left where the input object was expected", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-list",
        input: "toolName>cortex-list",
        callbackMode: "wait",
      }),
    ).toEqual({ toolName: "cortex-list", input: {}, callbackMode: "wait" });
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-read",
        input: "<path>/uploads/a.md</path><maxLines>20</maxLines>",
      }),
    ).toEqual({
      toolName: "cortex-read",
      input: { path: "/uploads/a.md", maxLines: "20" },
    });
  });

  it("turns a backwards tool-help lookup into the lookup it names", () => {
    const expected = {
      toolName: "tool-help",
      input: { toolName: "generate_image" },
    };
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: "toolName>tool-help",
      }),
    ).toEqual(expected);
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { toolName: "tool-help" },
      }),
    ).toEqual(expected);
    expect(normalizeExecuteToolArgs({ input: "toolName>tool-help" })).toEqual({
      toolName: "tool-help",
      input: {},
    });
  });

  it("reads one rename written across two levels, and keeps two different ones", () => {
    const rename = { title: "Trip plans", description: "Comparing trains." };
    const call = (input: WidgetData): Record<string, WidgetData> =>
      normalizeExecuteToolArgs({ toolName: "rename-thread", input });
    expect(
      call({ input: rename, title: rename.title, callbackMode: "endLoop" }),
    ).toEqual({
      toolName: "rename-thread",
      callbackMode: "endLoop",
      input: rename,
    });
    const conflict = { input: rename, title: "Another title" };
    expect(call(conflict)).toEqual({
      toolName: "rename-thread",
      input: conflict,
    });
  });

  it("drops a run label from a media call and reads toolId as the tool to look up", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { prompt: "A fox", taskTitle: "Fox" },
      }),
    ).toEqual({ toolName: "generate_image", input: { prompt: "A fox" } });
    expect(
      normalizeExecuteToolArgs({
        toolName: "tool-help",
        input: { toolId: "generate_image" },
      }),
    ).toEqual({
      toolName: "tool-help",
      input: { toolName: "generate_image" },
    });
  });

  it("preserves a local tool-help self lookup and its invalid extra field", () => {
    const self = { toolName: "tool-help", input: { toolName: "tool-help" } };
    expect(normalizeExecuteToolArgs(self)).toEqual(self);

    const malformed = {
      ...self,
      input: { ...self.input, toolName2: null },
    };
    expect(normalizeExecuteToolArgs(malformed)).toEqual(malformed);
  });

  it("uses the pixel box shape for crop calls with a null aspect ratio", () => {
    const box = {
      inputMediaUrl: "https://example.test/image.png",
      x: 120,
      y: 80,
      cropWidth: 800,
      cropHeight: 450,
    };
    const input = { ...box, aspectRatio: null };
    expect(normalizeExecuteToolArgs({ toolName: "crop_image", input })).toEqual(
      {
        toolName: "crop_image",
        input: box,
      },
    );
    expect(
      renameToolFieldAliases("crop_image", Object.keys(input), input),
    ).toEqual(box);

    const withRatio = { ...box, aspectRatio: "4:3" };
    expect(
      normalizeExecuteToolArgs({
        toolName: "crop_image",
        input: withRatio,
      }).input,
    ).toEqual(withRatio);
  });

  it("moves target fields sent beside the envelope into input", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-read",
        path: "/uploads/a.md",
        input: { maxLines: 20 },
        callbackMode: "wait",
      }),
    ).toEqual({
      toolName: "cortex-read",
      input: { maxLines: 20, path: "/uploads/a.md" },
      callbackMode: "wait",
    });
    const conflict = {
      toolName: "cortex-read",
      path: "/a.md",
      input: { path: "/b.md" },
    };
    expect(normalizeExecuteToolArgs(conflict)).toEqual(conflict);
  });

  it("keeps ambiguous tag text for the validation error", () => {
    for (const input of [
      "tool-help>toolName>generate_image",
      "a>b>c",
      "plain words",
      "x > y",
    ]) {
      const args = { toolName: "generate_image", input };
      expect(normalizeExecuteToolArgs(args)).toEqual(args);
    }
  });
});

describe("describeExecuteToolValidationStage", () => {
  it("locates invalid wrapper fields after normalization", () => {
    expect(
      describeExecuteToolValidationStage({ input: { prompt: "sample" } }),
    ).toBe("wrapper-target");
    expect(
      describeExecuteToolValidationStage({ toolName: "sample", input: [] }),
    ).toBe("wrapper-input");
    expect(
      describeExecuteToolValidationStage(
        normalizeExecuteToolArgs({
          input: { toolName: "sample", input: {} },
        }),
      ),
    ).toBe("wrapper-target-and-input-valid");
  });
});

describe("unwrapSelfToolEnvelope", () => {
  it("runs a complete edit that names the rename tool (prod 3yQjYq7f)", () => {
    const fields = ["path", "find", "replace", "replaceAll"];
    const edit = { path: "/documents/a.md", find: "a", replace: "b" };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", fields, {
        ...edit,
        toolName: "rename-thread",
      }),
    ).toEqual(edit);
    const other = { ...edit, toolName: "cortex-write" };
    expect(unwrapSelfToolEnvelope("cortex-edit", fields, other)).toEqual(other);
  });

  it("lifts a wrapped lookup without treating its toolName as the dispatcher target", () => {
    const input = { toolName: "web-search" };
    expect(
      unwrapSelfToolEnvelope("tool-help", ["toolName"], { input }),
    ).toEqual(input);
    const direct = { toolName: "web-search", input };
    expect(unwrapSelfToolEnvelope("tool-help", ["toolName"], direct)).toBe(
      direct,
    );
  });

  it("recognizes the same envelope on a direct tool without discarding fields", () => {
    const toolName = "rename-thread";
    const input = { title: "Work plan", userRequested: true };
    const outer = { input: { toolName, input } };
    const fields = ["title", "userRequested"];
    expect(unwrapSelfToolEnvelope(toolName, fields, outer)).toEqual(input);
    const conflicting = {
      input: { toolName, input, title: "Other plan" },
    };
    expect(unwrapSelfToolEnvelope(toolName, fields, conflicting)).toEqual(
      conflicting.input,
    );
    expect(unwrapSelfToolEnvelope(toolName, ["input"], outer)).toBe(outer);
  });

  it("lifts a native call wrapped in two input envelopes, as text or object", () => {
    const fields = ["query", "maxResults"];
    const call = { query: "fixture" };
    for (const wrapped of [
      { toolName: "web-search", input: JSON.stringify({ input: call }) },
      { toolName: "web-search", input: { input: call } },
      { input: JSON.stringify({ input: JSON.stringify(call) }) },
    ]) {
      expect(unwrapSelfToolEnvelope("web-search", fields, wrapped)).toEqual(
        call,
      );
    }
    const conflicting = { input: { input: { query: "a" }, query: "b" } };
    expect(unwrapSelfToolEnvelope("web-search", fields, conflicting)).toEqual({
      input: { query: "a" },
      query: "b",
    });
  });

  it("removes the repeated name from an otherwise valid native call", () => {
    const input = {
      path: "/documents/fixture.md",
      find: "draft",
      replace: "final",
      callbackMode: "wait",
    };
    const fields = ["path", "find", "replace"];
    expect(
      unwrapSelfToolEnvelope("cortex-edit", fields, {
        ...input,
        toolName: "cortex-edit",
      }),
    ).toEqual(input);
    for (const inputWithName of [
      { ...input, toolName: "cortex-read" },
      { ...input, toolName: "cortex-edit", other: true },
    ]) {
      expect(unwrapSelfToolEnvelope("cortex-edit", fields, inputWithName)).toBe(
        inputWithName,
      );
    }
    const ownsName = { ...input, toolName: "cortex-edit" };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", [...fields, "toolName"], ownsName),
    ).toBe(ownsName);
  });

  const cortexFields = [
    "path",
    "find",
    "replace",
    "replaceAll",
    "callbackMode",
  ];

  it("parses an input sent as JSON text before lifting it (prod MLbTaGiC)", () => {
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, {
        input: JSON.stringify({
          path: "/memories/a.md",
          find: "Example",
        }),
        callbackMode: "endLoop",
      }),
    ).toEqual({
      path: "/memories/a.md",
      find: "Example",
      callbackMode: "endLoop",
    });
    const broken = {
      input: '{"path": "/memories/a.md", "find": ',
      callbackMode: "endLoop",
    };
    expect(unwrapSelfToolEnvelope("cortex-edit", cortexFields, broken)).toEqual(
      broken,
    );
  });

  it("lifts the input of an envelope that names the called tool (prod ShKryx5q)", () => {
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, {
        toolName: "cortex-edit",
        input: { path: "/memories/a.md", find: "x", replace: "y" },
      }),
    ).toEqual({ path: "/memories/a.md", find: "x", replace: "y" });
  });

  it("lifts an input-only envelope and keeps a top-level callbackMode (prod l13mPhVa)", () => {
    expect(
      unwrapSelfToolEnvelope(
        "rename-thread",
        ["title", "description", "callbackMode"],
        {
          input: { title: "Plans", description: "Q1" },
          callbackMode: "endLoop",
        },
      ),
    ).toEqual({ title: "Plans", description: "Q1", callbackMode: "endLoop" });
  });

  it("lifts an execute-tool envelope sent to the direct tool (prod b5gmwfOS)", () => {
    const edit = { path: "/memories/a.md", find: "x", replace: "y" };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, {
        toolName: "execute-tool",
        input: edit,
      }),
    ).toEqual(edit);
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, {
        toolName: "execute-tool",
        input: { toolName: "cortex-edit", input: edit },
      }),
    ).toEqual(edit);
    const other = {
      toolName: "cortex-write",
      input: { path: "/a.md", content: "x" },
    };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, {
        toolName: "execute-tool",
        input: other,
      }),
    ).toEqual(other);
  });

  it("keeps an envelope that names another tool (prod mF_Ewev9)", () => {
    const args = {
      toolName: "cortex-write",
      input: { path: "/memories/a.md", content: "x" },
    };
    expect(unwrapSelfToolEnvelope("cortex-edit", cortexFields, args)).toBe(
      args,
    );
  });

  it("lifts a native edit whose outer find exactly repeats its encoded find", () => {
    const edit = {
      path: "/documents/draft.md",
      find: "Draft",
      replace: "Final",
    };
    const wrapped = {
      toolName: "cortex-edit",
      input: JSON.stringify(edit),
      find: edit.find,
    };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, wrapped),
    ).toEqual(edit);
    const conflicting = { ...wrapped, find: "Older draft" };
    expect(
      unwrapSelfToolEnvelope("cortex-edit", cortexFields, conflicting),
    ).toBe(conflicting);
  });

  it("never touches tools that own an input or toolName field, or ambiguous callbackMode", () => {
    const own = { input: { a: 1 } };
    expect(unwrapSelfToolEnvelope("ai-run", ["input", "skill"], own)).toBe(own);
    const both = {
      input: { title: "a", callbackMode: "detach" },
      callbackMode: "endLoop",
    };
    expect(unwrapSelfToolEnvelope("rename-thread", ["title"], both)).toBe(both);
    const extra = { input: { title: "a" }, title: "b" };
    expect(unwrapSelfToolEnvelope("rename-thread", ["title"], extra)).toBe(
      extra,
    );
  });
});

describe("renameToolFieldAliases", () => {
  it("keeps a Cortex Write heading unchanged when title repeats it exactly", () => {
    const input = {
      path: "/documents/draft.md",
      title: "Work plan",
      content: "# Work plan\n\nReview the draft.",
    };
    const expected = { path: input.path, content: input.content };
    expect(
      renameToolFieldAliases("cortex-write", ["path", "content"], input),
    ).toEqual(expected);
    expect(
      normalizeExecuteToolArgs({ toolName: "cortex-write", input }),
    ).toEqual({ toolName: "cortex-write", input: expected });
    const differentTitle = { ...input, title: "Another plan" };
    expect(
      renameToolFieldAliases(
        "cortex-write",
        ["path", "content"],
        differentTitle,
      ),
    ).toBe(differentTitle);
  });

  it("reads the same Cortex excerpt when the two line bounds are reversed", () => {
    const input = { path: "/documents/draft.md", startLine: 8, endLine: 3 };
    const ordered = { ...input, startLine: 3, endLine: 8 };
    expect(
      renameToolFieldAliases("cortex-read", Object.keys(input), input),
    ).toEqual(ordered);
    expect(
      normalizeExecuteToolArgs({ toolName: "cortex-read", input }),
    ).toEqual({
      toolName: "cortex-read",
      input: ordered,
    });
    const bounded = { ...input, maxLines: 2 };
    expect(
      renameToolFieldAliases("cortex-read", Object.keys(bounded), bounded),
    ).toBe(bounded);
  });

  it("uses the requested CSS background in direct and wrapped image calls", () => {
    expect(
      renameToolFieldAliases("concat_image", ["background"], {
        background: " RebeccaPurple ",
      }),
    ).toEqual({ background: "#663399" });
    expect(
      normalizeExecuteToolArgs({
        toolName: "concat_image",
        input: { background: "white" },
      }),
    ).toEqual({ toolName: "concat_image", input: { background: "#ffffff" } });
    expect(
      renameToolFieldAliases("crop_image", ["background"], {
        background: "TRANSPARENT",
      }),
    ).toEqual({ background: "transparent" });
    expect(
      renameToolFieldAliases("concat_image", ["background"], {
        background: "unknowncolor",
      }),
    ).toEqual({ background: "unknowncolor" });
  });

  it("uses a complete Cortex Read range when the model also supplies a zero limit", () => {
    const toolName = "cortex-read";
    const range = { path: "/documents/notes.md", startLine: 3, endLine: 5 };
    const input = { ...range, maxLines: 0 };
    const fields = ["path", "startLine", "endLine", "maxLines"];
    expect(renameToolFieldAliases(toolName, fields, input)).toEqual(range);
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: range,
    });

    for (const ambiguous of [
      { path: range.path, startLine: 3, maxLines: 0 },
      { ...input, endLine: 2 },
      { ...input, startByte: 8 },
      { ...input, maxLines: 2 },
    ]) {
      expect(renameToolFieldAliases(toolName, fields, ambiguous)).toBe(
        ambiguous,
      );
    }
  });

  it("accepts one exact media reference repeated inside an extra input", () => {
    const fileUrl = "https://example.test/fixture.png";
    for (const toolName of [
      "describe_image",
      "describe_video",
      "describe_audio",
    ]) {
      const expected = { fileUrl };
      const input = { fileUrl, input: { fileUrl } };
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: expected,
      });
      expect(renameToolFieldAliases(toolName, ["fileUrl"], input)).toEqual(
        expected,
      );
      const conflicting = {
        ...input,
        input: { fileUrl: "https://example.test/other.png" },
      };
      expect(renameToolFieldAliases(toolName, ["fileUrl"], conflicting)).toBe(
        conflicting,
      );
    }
  });

  it("keeps the text edit when the model adds fields of the old line edit", () => {
    const toolName = "cortex-edit";
    const textEdit = {
      path: "/documents/notes.md",
      find: "draft",
      replace: "",
    };
    const schemaFields = ["path", "find", "replace", "replaceAll"];
    for (const input of [
      { ...textEdit, newContent: null },
      { ...textEdit, replaceAll: null },
      { ...textEdit, newContent: null, startLine: 3, endLine: null },
      { path: textEdit.path, find: "draft", newContent: "" },
      { ...textEdit, replace: null, newContent: "", startLine: 3 },
    ]) {
      expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
        toolName,
        input: textEdit,
      });
      expect(renameToolFieldAliases(toolName, schemaFields, input)).toEqual(
        textEdit,
      );
    }
    // Two different new texts, or no text to find: the validator answers.
    for (const input of [
      { ...textEdit, newContent: "other" },
      { path: textEdit.path, startLine: 3, endLine: 3, newContent: "x" },
    ]) {
      expect(renameToolFieldAliases(toolName, schemaFields, input)).toEqual(
        input,
      );
    }
  });

  it("reads exact tool-help pagination values supplied as JSON strings", () => {
    const toolName = "tool-help";
    const input = { query: "video", page: "2", pageSize: "10" };
    const expected = { query: "video", page: 2, pageSize: 10 };
    expect(normalizeExecuteToolArgs({ input: { toolName }, ...input })).toEqual(
      {
        toolName,
        input: expected,
      },
    );
    expect(
      renameToolFieldAliases(toolName, Object.keys(expected), input),
    ).toEqual(expected);

    for (const badPage of ["", "0", "1.5", "1e2", "9999999999999999"]) {
      const invalid = { ...input, page: badPage };
      expect(
        renameToolFieldAliases(toolName, Object.keys(expected), invalid),
      ).toEqual({
        ...expected,
        page: badPage,
      });
    }
    const remote = { toolName, input, instanceId: "remote" };
    expect(normalizeExecuteToolArgs(remote)).toBe(remote);
  });

  it("preserves exact thread-list root and page-size choices", () => {
    const toolName = "agent-chat-threads";
    const rootInput = { folderId: "private", pageSize: 10 };
    const expected = { rootFolderId: "private", limit: 10 };
    expect(normalizeExecuteToolArgs({ toolName, input: rootInput })).toEqual({
      toolName,
      input: expected,
    });
    expect(
      renameToolFieldAliases(toolName, Object.keys(expected), rootInput),
    ).toEqual(expected);

    const savedFolder = {
      folderId: "355e006d-b527-47c6-885a-671065ce966f",
      pageSize: 10,
    };
    expect(normalizeExecuteToolArgs({ toolName, input: savedFolder })).toEqual({
      toolName,
      input: { folderId: savedFolder.folderId, limit: 10 },
    });
    const conflict = { ...rootInput, rootFolderId: "shared", limit: 20 };
    expect(
      renameToolFieldAliases(toolName, Object.keys(expected), conflict),
    ).toBe(conflict);
    const remote = { toolName, input: rootInput, instanceId: "remote" };
    expect(normalizeExecuteToolArgs(remote)).toBe(remote);
  });

  const editFields = ["path", "find", "replace", "replaceAll"];

  it("maps old/new editor field names onto cortex-edit's find/replace", () => {
    // prod f36bb09d: glm-5.3 sent { path, find, new }.
    expect(
      renameToolFieldAliases("cortex-edit", editFields, {
        path: "/memories/a.md",
        find: "x",
        new: "y",
      }),
    ).toEqual({ path: "/memories/a.md", find: "x", replace: "y" });
    expect(
      renameToolFieldAliases("srv__cortex-edit", editFields, {
        path: "/a.md",
        old_string: "x",
        new_string: "y",
      }),
    ).toEqual({ path: "/a.md", find: "x", replace: "y" });
  });

  it("unwraps a complete call under arguments without an outer toolName", () => {
    const call = { toolName: "run_code", input: { code: "print(1)" } };
    expect(normalizeExecuteToolArgs({ arguments: call })).toEqual(call);
    expect(
      normalizeExecuteToolArgs({ arguments: call, callbackMode: "detach" }),
    ).toEqual({ ...call, callbackMode: "detach" });
    for (const incomplete of [
      { arguments: { input: call.input } },
      { arguments: { toolName: "run_code" } },
      { arguments: call, note: "x" },
    ]) {
      expect(normalizeExecuteToolArgs(incomplete)).toEqual(incomplete);
    }
  });

  it("sends a tool-help call that filters models to the model list", () => {
    const input = { modelType: "image", inputType: "image" };
    expect(
      normalizeExecuteToolArgs({ toolName: "tool-help", input }),
    ).toEqual({ toolName: "models", input });
    for (const more of [
      { category: "media", toolName: "generate_image" },
      { toolName: "models" },
      { pageSize: 20 },
    ]) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "tool-help",
          input: { ...input, query: "edit", ...more },
        }),
      ).toEqual({ toolName: "models", input: { ...input, query: "edit" } });
    }
    expect(
      normalizeExecuteToolArgs({
        toolName: "tool-help",
        input: { toolName: "models", input: { ...input, pageSize: 5 } },
      }),
    ).toEqual({ toolName: "models", input });
    for (const other of [
      { query: "image" },
      { toolName: "generate_image", pageSize: 5 },
      { ...input, somethingElse: "x" },
    ]) {
      const call = { toolName: "tool-help", input: other };
      expect(normalizeExecuteToolArgs(call)).toEqual(call);
    }
  });

  it("reads the content next to a find text as its replacement", () => {
    const edit = { path: "/documents/notes.md", find: "draft" };
    const call = (input: WidgetData): WidgetData =>
      normalizeExecuteToolArgs({ toolName: "cortex-edit", input })["input"];
    expect(call({ ...edit, content: "final" })).toEqual({
      ...edit,
      replace: "final",
    });
    for (const input of [
      { ...edit, content: "a", replace: "b" },
      { path: edit.path, content: "whole file" },
    ]) {
      expect(call(input)).toEqual(input);
    }
  });

  it("reads recency as freshness and drops a remark on a rename field", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "web-search",
        input: { query: "news", recency: "past_week" },
      })["input"],
    ).toEqual({ query: "news", freshness: "past_week" });
    const rename = { title: "Trip", description: "Plans", userRequested: true };
    for (const key of ["userRequested_note", "userRequestedNote", "title_note"]) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "rename-thread",
          input: { ...rename, [key]: "because" },
        })["input"],
      ).toEqual(rename);
    }
  });

  it("uses explicit newText as the Cortex Edit replacement", () => {
    const toolName = "cortex-edit";
    const input = { path: "/documents/notes.md", find: "draft", newText: "" };
    const expected = { path: input.path, find: input.find, replace: "" };
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: expected,
    });
    expect(renameToolFieldAliases(toolName, editFields, input)).toEqual(expected);
    const conflicting = { ...input, replace: "published" };
    expect(renameToolFieldAliases(toolName, editFields, conflicting)).toBe(
      conflicting,
    );
  });

  it("never overwrites a canonical field or touches other tools", () => {
    const both = { path: "/a.md", find: "x", replace: "y", new: "z" };
    expect(renameToolFieldAliases("cortex-edit", editFields, both)).toBe(both);
    const other = { path: "/a.md", new: "z" };
    expect(renameToolFieldAliases("cortex-write", editFields, other)).toBe(
      other,
    );
  });

  it("unwraps a repeated call with its own mode, and keeps a conflicting one", () => {
    const input = { url: "https://example.com" };
    const repeated = { toolName: "fetch-url", input, callbackMode: "wait" };
    expect(
      normalizeExecuteToolArgs({ toolName: "fetch-url", input: repeated }),
    ).toEqual(repeated);
    const conflict = { toolName: "fetch-url", input: repeated, callbackMode: "endLoop" };
    expect(normalizeExecuteToolArgs(conflict)).not.toEqual(repeated);
  });

  it("drops a remark on a filled field of a media call", () => {
    const fields = ["prompt", "model", "aspectRatio", "inputMediaUrl"];
    expect(
      renameToolFieldAliases("generate_image", fields, {
        prompt: "a fox",
        aspectRatio: "1:1",
        aspectRatio_note: "square as asked",
      }),
    ).toEqual({ prompt: "a fox", aspectRatio: "1:1" });
    const alone = { prompt: "a fox", aspectRatio_note: "square" };
    expect(renameToolFieldAliases("generate_image", fields, alone)).toBe(alone);
  });

  it("reads seconds as the nearest music length", () => {
    // prod 2027-01-01 yTC83Lgl: generate_music { prompt, duration: 5 }.
    const fields = ["prompt", "model", "duration", "inputMediaUrl"];
    expect(
      renameToolFieldAliases("generate_music", fields, {
        prompt: "ambient synth",
        duration: 5,
      }),
    ).toEqual({ prompt: "ambient synth", duration: "post.duration.short" });
    const named = { prompt: "ambient synth", duration: "post.duration.long" };
    expect(renameToolFieldAliases("generate_music", fields, named)).toBe(named);
    const video = { prompt: "waves", duration: 5 };
    expect(renameToolFieldAliases("generate_video", fields, video)).toBe(video);
  });

  it("drops explicit null inputMediaUrl for image and music generation tools", () => {
    // prod T3WgBpmNrUKzS7oA: uncensored-lm-v1.2 passed inputMediaUrl: null.
    const mediaFields = ["prompt", "model", "aspectRatio", "inputMediaUrl"];
    expect(
      renameToolFieldAliases("generate_image", mediaFields, {
        prompt: "mountain sunrise",
        inputMediaUrl: null,
      }),
    ).toEqual({ prompt: "mountain sunrise" });
    expect(
      renameToolFieldAliases("generate_music", mediaFields, {
        prompt: "ambient synth",
        inputMediaUrl: null,
      }),
    ).toEqual({ prompt: "ambient synth" });
    // Non-null invalid values still reach Zod validation.
    const invalid = { prompt: "mountain sunrise", inputMediaUrl: 42 };
    expect(renameToolFieldAliases("generate_image", mediaFields, invalid)).toBe(
      invalid,
    );
  });
});

describe("normalizeExecuteToolArgs: a GLM field read into the tool name (prod 2026-12-30 VCl3oMio)", () => {
  const code = 'rows = {"a": "<b>"}\nprint(rows)';
  const input = JSON.stringify({ code });

  it.each(["", "</arg_value>"])("puts the input back under its key (ending: %p)", (ending) => {
    expect(
      normalizeExecuteToolArgs({
        toolName: `run_code<arg_key>input</arg_key><arg_value>${input}${ending}`,
      }),
    ).toEqual({ toolName: "run_code", input: { code } });
  });

  it("keeps the input the call already has", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "web-search<arg_key>callbackMode</arg_key><arg_value>wait",
        input: { query: "tea" },
      }),
    ).toEqual({ toolName: "web-search", callbackMode: "wait", input: { query: "tea" } });
  });

  it("leaves a second input and an undeclared key for validation", () => {
    for (const toolName of [
      `run_code<arg_key>input</arg_key><arg_value>${input}`,
      "run_code<arg_key>other</arg_key><arg_value>x",
    ]) {
      expect(normalizeExecuteToolArgs({ toolName, input: { code } })["toolName"]).toBe(toolName);
    }
  });
});

describe("normalizeExecuteToolArgs: inputtoolName and null inputMediaUrl (prod 2026-12-14)", () => {
  it("repairs MiniMax inputtoolName prefix on execute-tool (prod ReElg3wFozBEHsjo)", () => {
    expect(
      normalizeExecuteToolArgs({
        inputtoolName: "memory-list",
      }),
    ).toEqual({ toolName: "memory-list" });
    expect(
      normalizeExecuteToolArgs({
        inputtoolName: "generate_image",
        input: { prompt: "sunset" },
      }),
    ).toEqual({ toolName: "generate_image", input: { prompt: "sunset" } });
    expect(
      normalizeExecuteToolArgs({
        inputtoolName: "rename-thread",
        inputinput: { title: "Plans", description: "Q1" },
      }),
    ).toEqual({
      toolName: "rename-thread",
      input: { title: "Plans", description: "Q1" },
    });
    // Ambiguous when toolName is already present.
    const conflict = { toolName: "tool-help", inputtoolName: "memory-list" };
    expect(normalizeExecuteToolArgs(conflict)).toEqual({
      toolName: "tool-help",
      input: { inputtoolName: "memory-list" },
    });
  });

  it("strips explicit null and empty-sentinel inputMediaUrl inside execute-tool generate_image input (prod T3WgBpmNrUKzS7oA / 0XaqUIPLnedGMyjA)", () => {
    for (const empty of [
      null,
      "",
      "  ",
      "none",
      "None",
      "null",
      "N/A",
      "undefined",
    ]) {
      expect(
        normalizeExecuteToolArgs({
          toolName: "generate_image",
          input: { prompt: "night skyline", inputMediaUrl: empty },
        }),
      ).toEqual({
        toolName: "generate_image",
        input: { prompt: "night skyline" },
      });
    }
    // Preserves non-empty values (including invalid ones for validation).
    for (const invalidValue of ["not-a-url", "photo.png"]) {
      const invalid = {
        toolName: "generate_image",
        input: { prompt: "night skyline", inputMediaUrl: invalidValue },
      };
      expect(normalizeExecuteToolArgs(invalid)).toEqual(invalid);
    }
  });
});

describe("normalizeExecuteToolArgs: hand-written JSON around a source file (prod 2026-12-17)", () => {
  // A whole Arduino sketch as cortex-write content, written into the input
  // string without JSON escaping: raw newlines and tabs, unescaped quotes,
  // C escapes that are no JSON escape, and a `", "` pair inside the code.
  const sketchLines = [
    "#include <Arduino.h>",
    '#include "SD.h"',
    '#define FW_TAG "HHv2DIV_V21"',
    "",
    "void setup() {",
    "\tSerial.begin(115200);",
    "\tif (!SD.begin(5)) {",
    '\t\tSerial.println("SD.begin failed, \\"retrying\\"");',
    "\t}",
    "\tchar term = '\\0';",
    '\tSerial.printf("%s, %d\\n", FW_TAG, 21);',
    '\tconst char *esc = "\\x1b[2J";',
    "}",
    "",
  ];
  const body = Array.from(Array.from({ length: 40 }).keys(), (i) =>
    sketchLines.map((line) => line.replace("21", String(i))).join("\n"),
  ).join("\n");
  const path = "/documents/HHv2DIV/ESP32-DIV-V2-HandheldV1.ino";
  const broken = `{"path": "${path}", "content": "${body}"}`;

  it("is broken JSON as sent", () => {
    expect(() => JSON.parse(broken)).toThrow();
    expect(broken.length).toBeGreaterThan(10000);
  });

  it("parses the input into path and the exact file text", () => {
    const out = normalizeExecuteToolArgs({
      toolName: "cortex-write",
      input: broken,
    });
    expect(out["input"]).toEqual({ path, content: body });
  });

  it("keeps a later member after the large string", () => {
    const out = normalizeExecuteToolArgs({
      toolName: "cortex-write",
      input: `{"content": "${body}", "path": "${path}"}`,
    });
    expect(out["input"]).toEqual({ content: body, path });
  });

  it("leaves a truncated file as a string so the model resends it", () => {
    const truncated = broken.slice(0, Math.floor(broken.length / 2));
    const out = normalizeExecuteToolArgs({
      toolName: "cortex-write",
      input: truncated,
    });
    expect(out["input"]).toBe(truncated);
  });

  it("decodes a local rename input with one surplus closing brace", () => {
    const body = { title: "Weekend plans", description: "Train routes" };
    const request = {
      toolName: "rename-thread",
      input: `${JSON.stringify(body)}}`,
    };
    expect(normalizeExecuteToolArgs(request)).toEqual({
      ...request,
      input: body,
    });
    const remote = { ...request, instanceId: "fixture-peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual({
      ...remote,
      input: body,
    });
  });

  it("leaves text after the object as a string", () => {
    const trailing = `${broken} and some prose`;
    const out = normalizeExecuteToolArgs({
      toolName: "cortex-write",
      input: trailing,
    });
    expect(out["input"]).toBe(trailing);
  });
});

describe("normalizeExecuteToolArgs: escaped lines, unescaped quotes (prod 2026-12-17)", () => {
  it("keeps JSON escapes and escapes only the bare quotes", () => {
    // Newlines sent as \n escapes, but the code's quotes left bare.
    const input =
      '{"path": "/documents/a.ino", "content": "#include \\"SD.h\\"\\nconst char *t = "V22";\\nSerial.println("ok");\\n"}';
    const out = normalizeExecuteToolArgs({ toolName: "cortex-write", input });
    expect(out["input"]).toEqual({
      path: "/documents/a.ino",
      content:
        '#include "SD.h"\nconst char *t = "V22";\nSerial.println("ok");\n',
    });
  });
});

describe("describeWrappedJsonFailure", () => {
  it("records the masked shape of a broken input string, never its text (prod 8iUbp1fJ)", () => {
    const evidence = describeWrappedJsonFailure(
      '{"name": "Ann", "message": "Hi there" 42}',
      "malformed-json",
    );
    expect(evidence.wrapperInputJsonShape).toBe('{"a": "a", "a": "a a" 9}');
    expect(evidence.wrapperInputJsonTailShape).toBeNull();
    expect(describeWrappedJsonFailure({ a: "b" }, "json-object")).toEqual({});
  });
});

describe("renameToolFieldAliases: cortex-save-media (prod 2026-12-22 hBzoUFGo0aTrLPBe)", () => {
  it("maps name to title when title is absent", () => {
    const out = normalizeExecuteToolArgs({
      toolName: "cortex-save-media",
      input: {
        source: "/gens/fixture.png",
        name: "Sunset banner",
      },
    });
    expect(out).toEqual({
      toolName: "cortex-save-media",
      input: {
        source: "/gens/fixture.png",
        title: "Sunset banner",
      },
    });
  });
});

describe("renameToolFieldAliases: tool-help nested collision (prod 2026-12-22 63yZ97QX81IBIVmV)", () => {
  it("maps toolNameArg to toolName and drops null toolName2", () => {
    const out = normalizeExecuteToolArgs({
      input: {
        toolName: "tool-help",
        toolName2: null,
        toolNameArg: "fetch-url",
      },
    });
    expect(out).toEqual({
      toolName: "tool-help",
      input: {
        toolName: "fetch-url",
      },
    });
  });

  it("keeps non-null toolName2 so validation rejects ambiguous targets", () => {
    const out = normalizeExecuteToolArgs({
      input: {
        toolName: "tool-help",
        toolName2: "web-search",
        toolNameArg: "fetch-url",
      },
    });
    expect(out).toEqual({
      toolName: "tool-help",
      input: {
        toolName: "fetch-url",
        toolName2: "web-search",
      },
    });
  });
});

describe("normalizeExecuteToolArgs: file search sent to tool-help (prod 63yZ97QX81IBIVmV)", () => {
  it("runs a query inside a folder as cortex-search", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "tool-help",
        input: { query: "plan", path: "/documents", pageSize: 100 },
      }),
    ).toEqual({
      toolName: "cortex-search",
      input: { query: "plan", path: "/documents", maxResults: 50 },
    });
  });

  it("keeps a call whose path is no folder for tool-help to refuse", () => {
    const call = {
      toolName: "tool-help",
      input: { query: "plan", path: "tools" },
    };
    expect(normalizeExecuteToolArgs(call)).toEqual(call);
  });
});

describe("normalizeExecuteToolArgs: self-targeted run_code (prod 2026-12-22 rNimmhmGSzMmRUAk)", () => {
  it("routes local self-targeted execute-tool calls with code-only input to run_code", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { code: "print(1 + 1)" },
      }),
    ).toEqual({
      toolName: "run_code",
      input: { code: "print(1 + 1)" },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { code: "import pandas", files: ["/documents/data.csv"] },
      }),
    ).toEqual({
      toolName: "run_code",
      input: { code: "import pandas", files: ["/documents/data.csv"] },
    });
  });

  it("recovers a blank local target from complete Run Code fields", () => {
    const input = { code: "print(1)", files: ["/documents/data.csv"] };
    expect(normalizeExecuteToolArgs({ toolName: "", input })).toEqual({
      toolName: "run_code",
      input,
    });
    const explicit = { toolName: "other-tool", input };
    expect(normalizeExecuteToolArgs(explicit)).toEqual(explicit);
    const remote = { toolName: "", instanceId: "peer", input };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("leaves self-targeted envelopes with extra or non-run_code fields ambiguous", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { code: "print(1)", path: "/documents/a.md" },
      }),
    ).toEqual({
      toolName: "execute-tool",
      input: { code: "print(1)", path: "/documents/a.md" },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        instanceId: "thea",
        input: { code: "print(1)" },
      }),
    ).toEqual({
      toolName: "execute-tool",
      instanceId: "thea",
      input: { code: "print(1)" },
    });
  });
});

describe("normalizeExecuteToolArgs: targetless cortex-read (prod 2026-12-22 66Xrw0M_SZAFu7HW)", () => {
  it("restores cortex-read when toolName is omitted and input has path + maxLines or startByte", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { path: "/documents/notes.md", maxLines: 30 },
        callbackMode: "wait",
      }),
    ).toEqual({
      toolName: "cortex-read",
      input: { path: "/documents/notes.md", maxLines: 30 },
      callbackMode: "wait",
    });
    expect(
      normalizeExecuteToolArgs({
        input: { path: "/documents/notes.md", startByte: 0, maxLines: 50 },
      }),
    ).toEqual({
      toolName: "cortex-read",
      input: { path: "/documents/notes.md", startByte: 0, maxLines: 50 },
    });
  });

  it("leaves ambiguous targetless path inputs or remote envelopes untouched", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { path: "/documents/notes.md", startLine: 1, endLine: 10 },
        callbackMode: "wait",
      }),
    ).toEqual({
      input: { path: "/documents/notes.md", startLine: 1, endLine: 10 },
      callbackMode: "wait",
    });
    expect(
      normalizeExecuteToolArgs({
        input: { path: "/documents/notes.md", maxLines: 30, newContent: "x" },
      }),
    ).toEqual({
      input: { path: "/documents/notes.md", maxLines: 30, newContent: "x" },
    });
    expect(
      normalizeExecuteToolArgs({
        instanceId: "thea",
        input: { path: "/documents/notes.md", maxLines: 30 },
      }),
    ).toEqual({
      instanceId: "thea",
      input: { path: "/documents/notes.md", maxLines: 30 },
    });
  });
});

describe("renameToolFieldAliases: fetch-url redundant GET method (prod 2026-12-22 LMnxsNR_uNfRB3F-)", () => {
  it("strips redundant HTTP GET method on fetch-url calls", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "fetch-url",
        input: { url: "https://example.com", method: "GET" },
      }),
    ).toEqual({
      toolName: "fetch-url",
      input: { url: "https://example.com" },
    });
    expect(
      renameToolFieldAliases("fetch-url", ["url", "query", "saveTo"], {
        url: "https://example.com",
        method: " get ",
      }),
    ).toEqual({
      url: "https://example.com",
    });
  });

  it("preserves non-GET methods on fetch-url so validation rejects unsupported verbs", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "fetch-url",
        input: { url: "https://example.com", method: "POST" },
      }),
    ).toEqual({
      toolName: "fetch-url",
      input: { url: "https://example.com", method: "POST" },
    });
  });
});

describe("normalizeExecuteToolArgs: web-search with an address (prod I0cQevpi)", () => {
  it("drops an empty url and keeps a filled one for validation", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "web-search",
        input: { query: "tide times", url: " " },
      }),
    ).toEqual({ toolName: "web-search", input: { query: "tide times" } });
    const filled = {
      toolName: "web-search",
      input: { query: "tide times", url: "https://example.com" },
    };
    expect(normalizeExecuteToolArgs(filled)).toEqual(filled);
  });
});

describe("normalizeExecuteToolArgs: targetless fetch-url with saveTo (prod 2026-12-22 66Xrw0M_SZAFu7HW)", () => {
  it("restores fetch-url when toolName is omitted and input has url + saveTo", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          url: "https://example.com/data.csv",
          saveTo: "/documents/data/",
        },
      }),
    ).toEqual({
      toolName: "fetch-url",
      input: {
        url: "https://example.com/data.csv",
        saveTo: "/documents/data/",
      },
    });
    expect(
      normalizeExecuteToolArgs({
        input: {
          url: "https://example.com/data.csv",
          saveTo: "/documents/data/",
          query: "summary",
        },
        callbackMode: "wait",
      }),
    ).toEqual({
      toolName: "fetch-url",
      input: {
        url: "https://example.com/data.csv",
        saveTo: "/documents/data/",
        query: "summary",
      },
      callbackMode: "wait",
    });
  });

  it("leaves targetless url-only, extra-key, or remote envelopes untouched", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { url: "https://example.com" },
      }),
    ).toEqual({
      input: { url: "https://example.com" },
    });
    expect(
      normalizeExecuteToolArgs({
        input: {
          url: "https://example.com/data.csv",
          saveTo: "/documents/data/",
          method: "POST",
        },
      }),
    ).toEqual({
      input: {
        url: "https://example.com/data.csv",
        saveTo: "/documents/data/",
        method: "POST",
      },
    });
    expect(
      normalizeExecuteToolArgs({
        instanceId: "thea",
        input: {
          url: "https://example.com/data.csv",
          saveTo: "/documents/data/",
        },
      }),
    ).toEqual({
      instanceId: "thea",
      input: {
        url: "https://example.com/data.csv",
        saveTo: "/documents/data/",
      },
    });
  });
});

describe("normalizeExecuteToolArgs: self-targeted media generation (prod 2026-12-22 rNimmhmGSzMmRUAk)", () => {
  it("routes nested self-targeted execute-tool calls with a catalog media model and prompt", () => {
    const imageModel = Object.values(ImageGenModelId)[0];
    const videoModel = Object.values(VideoGenModelId)[0];
    const musicModel = Object.values(MusicGenModelId)[0];
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          toolName: "execute-tool",
          callbackMode: "wait",
          input: {
            model: imageModel,
            prompt: "Replace the background with a mountain sunset",
            inputMediaUrl: "/gens/seed.png",
          },
        },
      }),
    ).toEqual({
      toolName: "generate_image",
      callbackMode: "wait",
      input: {
        model: imageModel,
        prompt: "Replace the background with a mountain sunset",
        inputMediaUrl: "/gens/seed.png",
      },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          model: videoModel,
          prompt: "Slow pan over a misty lake",
          durationSeconds: 5,
        },
      }),
    ).toEqual({
      toolName: "generate_video",
      input: {
        model: videoModel,
        prompt: "Slow pan over a misty lake",
        duration: 5,
      },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          model: musicModel,
          prompt: "Ambient lo-fi synth loop",
        },
      }),
    ).toEqual({
      toolName: "generate_music",
      input: {
        model: musicModel,
        prompt: "Ambient lo-fi synth loop",
      },
    });
  });

  it("leaves unknown models, blank prompts, and remote self-targeted envelopes untouched", () => {
    const imageModel = Object.values(ImageGenModelId)[0];
    const unknownModel = {
      toolName: "execute-tool",
      input: {
        model: "not-a-catalog-model",
        prompt: "Edit this image",
        inputMediaUrl: "/gens/seed.png",
      },
    };
    expect(normalizeExecuteToolArgs(unknownModel)).toEqual(unknownModel);

    const blankPrompt = {
      toolName: "execute-tool",
      input: {
        model: imageModel,
        prompt: "   ",
      },
    };
    expect(normalizeExecuteToolArgs(blankPrompt)).toEqual(blankPrompt);

    const remoteCall = {
      toolName: "execute-tool",
      instanceId: "thea",
      input: {
        model: imageModel,
        prompt: "A red barn",
      },
    };
    expect(normalizeExecuteToolArgs(remoteCall)).toEqual(remoteCall);
  });
});

describe("normalizeExecuteToolArgs: unified local target inference for cortex-edit and cortex-write (prod 2026-12-23 66Xrw0M_SZAFu7HW, rNimmhmGSzMmRUAk)", () => {
  it("restores the dispatcher envelope for a complete line edit at the root", () => {
    const input = {
      path: "/documents/notes.md",
      startLine: 2,
      endLine: 4,
      newContent: "Updated section",
    };
    expect(normalizeExecuteToolArgs(input)).toEqual({
      toolName: "cortex-edit",
      input,
    });
    expect(
      normalizeExecuteToolArgs({ ...input, callbackMode: "endLoop" }),
    ).toEqual({
      toolName: "cortex-edit",
      callbackMode: "endLoop",
      input,
    });
    const crossInstance = { ...input, instanceId: "peer" };
    const namedOtherTool = { ...input, toolName: "other-tool" };
    const ambiguous = { ...input, overwrite: true };
    const explicitInput = { ...input, input: { path: "/documents/other.md" } };
    expect(normalizeExecuteToolArgs(crossInstance)).toBe(crossInstance);
    expect(normalizeExecuteToolArgs(namedOtherTool).toolName).toBe(
      "other-tool",
    );
    expect(normalizeExecuteToolArgs(ambiguous)).toBe(ambiguous);
    expect(normalizeExecuteToolArgs(explicitInput)).toBe(explicitInput);
  });

  it("routes missing-toolName and self-targeted execute-tool cortex-edit calls", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          path: "/documents/notes.md",
          find: "Draft",
          replace: "Final",
        },
      }),
    ).toEqual({
      toolName: "cortex-edit",
      input: {
        path: "/documents/notes.md",
        find: "Draft",
        replace: "Final",
      },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        callbackMode: "endLoop",
        input: {
          path: "/documents/notes.md",
          find: "Draft",
          replace: "Final",
        },
      }),
    ).toEqual({
      toolName: "cortex-edit",
      callbackMode: "endLoop",
      input: {
        path: "/documents/notes.md",
        find: "Draft",
        replace: "Final",
      },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          path: "/documents/notes.md",
          startLine: 2,
          endLine: 4,
          newContent: "Updated section",
        },
      }),
    ).toEqual({
      toolName: "cortex-edit",
      input: {
        path: "/documents/notes.md",
        startLine: 2,
        endLine: 4,
        newContent: "Updated section",
      },
    });
  });

  it("routes missing-toolName and self-targeted execute-tool cortex-write calls", () => {
    expect(
      normalizeExecuteToolArgs({
        input: {
          path: "/documents/notes.md",
          content: "# Plan\n",
          createParents: true,
        },
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: {
        path: "/documents/notes.md",
        content: "# Plan\n",
        createParents: true,
      },
    });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: {
          path: "/documents/notes.md",
          content: "# Plan\n",
        },
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: {
        path: "/documents/notes.md",
        content: "# Plan\n",
      },
    });
  });

  it("leaves path-only, mixed-key, and remote envelopes untouched", () => {
    const pathOnly = {
      toolName: "execute-tool",
      input: { path: "/documents/notes.md" },
    };
    expect(normalizeExecuteToolArgs(pathOnly)).toEqual(pathOnly);

    const mixed = {
      input: {
        path: "/documents/notes.md",
        find: "a",
        replace: "b",
        content: "whole",
      },
    };
    expect(normalizeExecuteToolArgs(mixed)).toEqual(mixed);

    const remoteEdit = {
      toolName: "execute-tool",
      instanceId: "thea",
      input: {
        path: "/documents/notes.md",
        find: "Draft",
        replace: "Final",
      },
    };
    expect(normalizeExecuteToolArgs(remoteEdit)).toEqual(remoteEdit);
  });
});

describe("renameToolFieldAliases: generate_video frameReferences role synonyms (prod 2026-12-23 EhLzeJ_j10ZHEZJl)", () => {
  it("normalizes unambiguous role synonyms and unwraps quoted URLs", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_video",
        input: {
          prompt: "Slow zoom out",
          frameReferences: [
            { url: "`/gens/start.png`", role: "start" },
            { url: "/gens/end.png", role: "end_frame" },
            { url: "/gens/ref.png", role: "Image" },
          ],
        },
      }),
    ).toEqual({
      toolName: "generate_video",
      input: {
        prompt: "Slow zoom out",
        frameReferences: [
          { url: "/gens/start.png", role: "first" },
          { url: "/gens/end.png", role: "last" },
          { url: "/gens/ref.png", role: "reference" },
        ],
      },
    });
  });

  it("preserves unknown frame roles so schema validation still rejects them", () => {
    const unknownRole = {
      toolName: "generate_video",
      input: {
        prompt: "Slow zoom out",
        frameReferences: [{ url: "/gens/mid.png", role: "middle" }],
      },
    };
    expect(normalizeExecuteToolArgs(unknownRole)).toEqual(unknownRole);
  });
});

describe("renameToolFieldAliases: one meaning under another name (prod 2026-12-20..26)", () => {
  const uuid = "3f0f7c2e-5a0b-4a57-9d0e-0f6f4b6f2a11";
  const crop = { inputMediaUrl: "/uploads/a.png", cropWidth: 9, cropHeight: 9 };
  it.each([
    ["crop_image", { ...crop, cropX: 1, cropY: 2 }, { ...crop, x: 1, y: 2 }],
    ["contact-form", { name: "A", body: "Hi" }, { name: "A", message: "Hi" }],
    [
      "ai-run",
      { prompt: "Go", context: "Why" },
      { prompt: "Go", instructions: "Why" },
    ],
    ["support-ticket", { id: "T-1" }, { ticketId: "T-1" }],
    [
      "describe_image",
      { inputMediaUrl: "/uploads/a.png" },
      { fileUrl: "/uploads/a.png" },
    ],
    [
      "describe_audio",
      { inputAudioUrl: "/uploads/a.mp3" },
      { fileUrl: "/uploads/a.mp3" },
    ],
    [
      "ai-run",
      { prompt: "Sum", skill: "thea", fileUrl: "/uploads/a.pdf" },
      { prompt: "Sum\nFile: /uploads/a.pdf", skill: "thea" },
    ],
    [
      "ai-run",
      { prompt: "Sum", skill: "thea", fresh: true },
      { prompt: "Sum", skill: "thea" },
    ],
    [
      "generate_image",
      { prompt: "A kite.", negativePrompt: "clouds, text" },
      { prompt: "A kite.\nAvoid: clouds, text" },
    ],
    [
      "generate_image",
      { prompt: "A kite.", negativePrompt: "" },
      { prompt: "A kite." },
    ],
    // prod 2026-12-30/31 efLshwn8: each of these calls was refused, and one
    // person got a text instead of the picture.
    [
      "generate_image",
      { prompt: "Make it red.", targetLayer: "the sky", inputMediaUrl: "latest" },
      { prompt: "Make it red.\nChange: the sky", inputMediaUrl: "latest" },
    ],
    [
      "generate_image",
      { prompt: "Make it red.", targetLayer: " " },
      { prompt: "Make it red." },
    ],
    [
      "generate_image",
      { prompt: "A kite.", model_choice: "some-model", reference_image: "latest" },
      { prompt: "A kite.", model: "some-model", inputMediaUrl: "latest" },
    ],
    [
      "generate_image",
      { prompt: "A kite.", nsfw: true },
      { prompt: "A kite." },
    ],
    [
      "generate_image",
      { prompt: "A kite.", nImages: 1 },
      { prompt: "A kite." },
    ],
    [
      "generate_image",
      { prompt: "A kite.", model: "chroma", duration: 5 },
      { prompt: "A kite.", model: "chroma" },
    ],
    // prod 2027-01-02 TTOybQ_z: a switch named after the tool.
    ["crop_image", { ...crop, crop_image: true }, crop],
    [
      "text-to-speech",
      { text: "Hi", customVoiceId: "kokoro-bella" },
      { text: "Hi", voiceId: "kokoro-bella" },
    ],
    [
      "extract_video_frame",
      { videoUrl: "/uploads/a.mp4", position: "0:04.7" },
      {
        videoUrl: "/uploads/a.mp4",
        position: "timestamp",
        timestamp: "0:04.7",
      },
    ],
  ])("%s", (toolName, input, expected) => {
    expect(renameToolFieldAliases(toolName, null, input)).toEqual(expected);
    // The same call inside the dispatcher.
    expect(normalizeExecuteToolArgs({ toolName, input })).toEqual({
      toolName,
      input: expected,
    });
  });

  it.each([
    ["ai-run", { prompt: "Sum", name: "daily", fresh: true }],
    ["contact-form", { body: "Hi", message: "Other" }],
    ["text-to-speech", { text: "Hi", customVoiceId: uuid }],
    [
      "text-to-speech",
      { text: "Hi", customVoiceId: "kokoro-bella", voiceId: "openai-nova" },
    ],
    ["extract_video_frame", { videoUrl: "/uploads/a.mp4", position: "last" }],
    [
      "extract_video_frame",
      { videoUrl: "/uploads/a.mp4", position: "0:04", timestamp: "0:09" },
    ],
    ["generate_video", { prompt: "A kite.", negativePrompt: "clouds" }],
    ["generate_image", { prompt: "A kite.", nsfw: false }],
    ["generate_image", { prompt: "A kite.", nImages: 2 }],
    ["generate_image", { prompt: "A kite.", duration: 5 }],
    ["generate_image", { prompt: "A kite.", targetLayer: 2 }],
    [
      "generate_image",
      { prompt: "A kite.", reference_image: "a.png", inputMediaUrl: "b.png" },
    ],
  ])("%s keeps input that says something else", (toolName, input) => {
    expect(renameToolFieldAliases(toolName, null, input)).toEqual(input);
  });
});

describe("renameToolFieldAliases: cortex-edit replacement commentary", () => {
  it.each(["replace_note", "replace_hint"])(
    "strips %s from a complete replacement",
    (field) => {
      expect(
        normalizeExecuteToolArgs({
          toolName: "cortex-edit",
          input: {
            path: "/documents/notes.md",
            find: "old",
            replace: "new",
            [field]: "Updated phrasing",
          },
        }),
      ).toEqual({
        toolName: "cortex-edit",
        input: {
          path: "/documents/notes.md",
          find: "old",
          replace: "new",
        },
      });
    },
  );

  it.each(["replace_note", "replace_hint"])(
    "preserves %s when find/replace are incomplete",
    (field) => {
      const incomplete = {
        toolName: "cortex-edit",
        input: {
          path: "/documents/notes.md",
          [field]: "Updated phrasing",
        },
      };
      expect(normalizeExecuteToolArgs(incomplete)).toEqual(incomplete);
    },
  );
});

describe("renameToolFieldAliases: skill-create / skill-update top-level modelSelection (prod 2026-12-23 _cYbyXGf3bbEbveD)", () => {
  const filterModelSelection = {
    selectionType: "enums.selectionType.filters",
    intelligenceRange: {
      min: "enums.intelligence.smart",
      max: "enums.intelligence.brilliant",
    },
    contentRange: {
      min: "enums.content.mainstream",
      max: "enums.content.mainstream",
    },
  };

  it("wraps top-level modelSelection into a default variant when variants is absent", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "skill-create",
        input: {
          name: "Editor",
          tagline: "Sharp copy editor",
          description: "Tightens drafts without changing voice.",
          category: "enums.category.writing",
          isPublic: false,
          systemPrompt: "You edit copy.",
          modelSelection: filterModelSelection,
        },
      }),
    ).toEqual({
      toolName: "skill-create",
      input: {
        name: "Editor",
        tagline: "Sharp copy editor",
        description: "Tightens drafts without changing voice.",
        category: "enums.category.writing",
        isPublic: false,
        systemPrompt: "You edit copy.",
        variants: [
          {
            id: "default",
            isDefault: true,
            modelSelection: filterModelSelection,
          },
        ],
      },
    });
    expect(
      renameToolFieldAliases("skill-update", ["id", "name", "variants"], {
        id: "skill-1",
        name: "Editor",
        modelSelection: filterModelSelection,
      }),
    ).toEqual({
      id: "skill-1",
      name: "Editor",
      variants: [
        {
          id: "default",
          isDefault: true,
          modelSelection: filterModelSelection,
        },
      ],
    });
  });

  it("preserves top-level modelSelection when variants is already present or modelSelection is not an object", () => {
    const withBoth = {
      toolName: "skill-create",
      input: {
        name: "Editor",
        modelSelection: filterModelSelection,
        variants: [{ id: "fast", modelSelection: filterModelSelection }],
      },
    };
    expect(normalizeExecuteToolArgs(withBoth)).toEqual(withBoth);

    const nonObject = {
      toolName: "skill-create",
      input: {
        name: "Editor",
        modelSelection: "kimi-k3",
      },
    };
    expect(normalizeExecuteToolArgs(nonObject)).toEqual(nonObject);
  });

  it("uses the registered selection type for unambiguous skill variant shorthand", () => {
    const variants = [
      {
        id: "fast",
        modelSelection: { selectionType: "manual", manualModelId: "kimi-k3" },
      },
      {
        id: "flexible",
        modelSelection: { ...filterModelSelection, selectionType: "filters" },
      },
      { id: "other", modelSelection: { selectionType: "automatic" } },
    ];
    const normalized = [
      {
        ...variants[0],
        modelSelection: {
          ...variants[0]?.modelSelection,
          selectionType: ModelSelectionType.MANUAL,
        },
      },
      { id: "flexible", modelSelection: filterModelSelection },
      variants[2],
    ];
    expect(
      normalizeExecuteToolArgs({
        toolName: "skill-create",
        input: { variants },
      }),
    ).toEqual({ toolName: "skill-create", input: { variants: normalized } });
    expect(
      renameToolFieldAliases("skill-update", ["variants"], {
        variants,
      }),
    ).toEqual({ variants: normalized });
  });
});

describe("normalizeExecuteToolArgs: targetless web-search (prod 2026-12-24 66Xrw0M_SZAFu7HW)", () => {
  it("restores web-search when toolName is omitted and input has query plus a search-only field", () => {
    expect(
      normalizeExecuteToolArgs({
        input: { query: "ai news", freshness: "week", maxResults: 10 },
      }),
    ).toEqual({
      toolName: "web-search",
      input: { query: "ai news", freshness: "week", maxResults: 10 },
    });
  });

  it("leaves a bare query or unknown fields ambiguous", () => {
    expect(normalizeExecuteToolArgs({ input: { query: "ai news" } })).toEqual({
      input: { query: "ai news" },
    });
    expect(
      normalizeExecuteToolArgs({
        input: { query: "ai news", freshness: "week", url: "https://x.y" },
      }),
    ).toEqual({
      input: { query: "ai news", freshness: "week", url: "https://x.y" },
    });
  });
});

describe("normalizeExecuteToolArgs: self-targeted ai-run (prod 2026-12-24 rNimmhmGSzMmRUAk)", () => {
  it("routes execute-tool envelopes holding prompt and skill/taskTitle to ai-run", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { skill: "researcher", prompt: "Find it", taskTitle: "Find" },
      }),
    ).toEqual({
      toolName: "ai-run",
      input: { skill: "researcher", prompt: "Find it", taskTitle: "Find" },
    });
  });

  it("leaves a bare prompt or foreign fields ambiguous", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { prompt: "Find it" },
      }),
    ).toEqual({ toolName: "execute-tool", input: { prompt: "Find it" } });
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        input: { prompt: "x", skill: "y", path: "/a" },
      }),
    ).toEqual({
      toolName: "execute-tool",
      input: { prompt: "x", skill: "y", path: "/a" },
    });
  });
});

describe("normalizeExecuteToolArgs: run_code text that is still JSON-escaped (prod 2026-12-20 to 12-25)", () => {
  const code = [
    "import os",
    "# it's a list",
    "names = os.listdir('/tmp')",
    "for name in names:",
    '    print("- " + name, end="\\n")',
  ].join("\n");
  const escaped = JSON.stringify({ code });
  const run = (input: string): ReturnType<typeof normalizeExecuteToolArgs> =>
    normalizeExecuteToolArgs({ toolName: "run_code", input });

  it("reads the escapes when one real line break got into the string", () => {
    expect(run(escaped.replace(/"\}$/, '\n"}'))).toEqual({
      toolName: "run_code",
      input: { code: `${code}\n` },
    });
    expect(run(escaped.replace("\\n    print", "\n    print"))).toEqual({
      toolName: "run_code",
      input: { code },
    });
  });

  it("keeps the backslashes of a script pasted with its real line breaks", () => {
    const pasted = [
      "text = '''one \\n two",
      "three \\n four'''",
      "# split on \\n here",
      'print("a\\n", text)',
    ].join("\n");
    expect(run(`{"code": "${pasted}"}`)).toEqual({
      toolName: "run_code",
      input: { code: pasted },
    });
  });

  it("keeps a document that mentions the escape in its text", () => {
    const content = 'Write \\n for a line break.\nSay "hi" here.\nDone.';
    expect(
      normalizeExecuteToolArgs({
        toolName: "cortex-write",
        input: `{"path": "/documents/a.md", "content": "${content}"}`,
      }),
    ).toEqual({
      toolName: "cortex-write",
      input: { path: "/documents/a.md", content },
    });
  });

  it("decodes a script whose object opening was lost", () => {
    expect(run(escaped.slice('{"code":"'.length))).toEqual({
      toolName: "run_code",
      input: { code },
    });
    const dict = 'x = {"a": "b"}';
    expect(run(dict)).toEqual({ toolName: "run_code", input: { code: dict } });
  });
});

describe("normalizeExecuteToolArgs: a complete call under arguments (prod 2026-12-27 rNimmhmGSzMmRUAk)", () => {
  const call = {
    toolName: "generate_image",
    input: { prompt: "A red kite", inputMediaUrl: "https://x.y/kite.png" },
  };

  it("keeps the callback mode sent beside it", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool",
        arguments: call,
        callbackMode: "wait",
      }),
    ).toEqual({ ...call, callbackMode: "wait" });
  });

  it("leaves a call with any other field for validation", () => {
    const args = { toolName: "execute-tool", arguments: call, note: "x" };
    expect(normalizeExecuteToolArgs(args)["toolName"]).toBe("execute-tool");
  });
});

describe("names and spellings with one reading (prod 2026-12-27)", () => {
  it("reads the longer text and the title of a rename", () => {
    expect(
      renameToolFieldAliases("rename-thread", null, {
        title: "A",
        detail: "B",
      }),
    ).toEqual({ title: "A", description: "B" });
  });

  it("reads another name for the one file of a describe tool", () => {
    expect(
      renameToolFieldAliases("describe_image", null, { media_url: "cat.png" }),
    ).toEqual({ fileUrl: "cat.png" });
  });

  it("completes a page address without its scheme and no other text", () => {
    const read = (url: string): string =>
      String(renameToolFieldAliases("fetch-url", null, { url })["url"]);
    expect(read("example.com/a?b=c")).toBe("https://example.com/a?b=c");
    for (const kept of [
      "http://example.com",
      "/documents/a.md",
      "localhost:3000",
      "10.0.0.1",
      "two words.com",
    ]) {
      expect(read(kept)).toBe(kept);
    }
  });

  it("drops the comma after the last field of a text input", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: '{"aspectRatio": "1:1", "prompt": "a cat, }", }',
      }),
    ).toEqual({
      toolName: "generate_image",
      input: { aspectRatio: "1:1", prompt: "a cat, }" },
    });
  });
});

describe("the one text of a tool under another name (prod 2026-12-28 _AE6KaIx)", () => {
  it.each([
    ["cortex-write", "content", ["code", "text", "body", "file_content"]],
    ["folder-project-add-file", "content", ["code", "text", "fileContent"]],
    ["contact-form", "message", ["text", "content", "body"]],
    ["support-ticket-reply", "message", ["text", "content", "body"]],
    ["support-ticket-admin-reply", "body", ["text", "content", "message"]],
    ["projects-task-comment", "body", ["text", "content", "message"]],
    ["mail-send", "body", ["text", "content", "message"]],
    ["mail-reply", "body", ["text", "content", "message"]],
    ["text-to-speech", "text", ["content", "body", "message"]],
  ])("%s takes it as %s", (toolName, field, names) => {
    for (const name of names) {
      expect(
        normalizeExecuteToolArgs({ toolName, input: { id: "a", [name]: "x" } }),
      ).toEqual({ toolName, input: { id: "a", [field]: "x" } });
      // Two different texts are no clear call: both stay for the validator.
      const both = { [field]: "x", [name]: "y" };
      expect(normalizeExecuteToolArgs({ toolName, input: both })).toEqual({
        toolName,
        input: both,
      });
    }
  });

  it("names a field every one of these tools has, and no name it uses itself", async () => {
    const fields = await Promise.all([
      import("next-vibe/agent/cortex/write/definition"),
      import("next-vibe/agent/chat/folders/subfolders/[subFolderId]/project/files/definition"),
      import("@/contact/definition"),
      import("@/contact/tickets/[ticketId]/reply/definition"),
      import("@/contact/tickets/admin/[ticketId]/reply/definition"),
      import("@/projects/task/[taskId]/comment/definition"),
      import("@/messenger/system-mailbox/send/definition"),
      import("@/messenger/system-mailbox/send-markdown/definition"),
      import("@/messenger/system-mailbox/reply/definition"),
      import("@/messenger/system-mailbox/reply-draft/definition"),
      import("next-vibe/agent/media/text-to-speech/definition"),
    ]);
    const names = ["code", "text", "content", "body", "message"];
    expect(
      fields.map(({ default: { POST } }) =>
        names.filter((name) => Object.hasOwn(POST.requestSchema.shape, name)),
      ),
    ).toEqual([
      ["content"],
      ["content"],
      ["message"],
      ["message"],
      ["body"],
      ["body"],
      ["body"],
      ["body"],
      ["body"],
      ["body"],
      ["text"],
    ]);
  });
});

describe("renameToolFieldAliases against the tool's fields", () => {
  it("drops a download flag on a read, whose answer has the link anyway", () => {
    // prod 2027-01-01 2CbOOiUo
    expect(
      renameToolFieldAliases("cortex-read", ["path"], {
        path: "/documents/a.md",
        download: true,
      }),
    ).toEqual({ path: "/documents/a.md" });
  });

  it("writes a pin sent as a field into the file's header (prod D7AK2gwE)", () => {
    const write = (content: string): object =>
      renameToolFieldAliases("cortex-write", null, {
        path: "/memories/context/rule.md",
        content,
        pinned: true,
      });
    const path = "/memories/context/rule.md";
    expect(write("Reply in German.")).toEqual({
      path,
      content: "---\npinned: true\n---\nReply in German.",
    });
    expect(write("---\ntags: a\n---\nText")).toEqual({
      path,
      content: "---\npinned: true\ntags: a\n---\nText",
    });
    // A header that says the opposite stays for validation.
    expect(write("---\npinned: false\n---\nText")).toHaveProperty("pinned");
    // Anything but a note has no header to write into.
    expect(
      renameToolFieldAliases("cortex-write", null, {
        path: "/documents/a.json",
        content: "{}",
        pinned: true,
      }),
    ).toHaveProperty("pinned");
  });

  it("drops the skills filter from a favorites search when it means the own list (prod ONVYm0EP)", () => {
    for (const sourceFilter of ["my", "enums.source.all", ""]) {
      expect(
        renameToolFieldAliases("favorites", null, {
          query: "coder",
          sourceFilter,
        }),
      ).toEqual({ query: "coder" });
    }
    // Another source is not what this list holds, so validation names it.
    expect(
      renameToolFieldAliases("favorites", null, { sourceFilter: "community" }),
    ).toHaveProperty("sourceFilter");
  });

  it("reads a regexp field sent to fetch-url as its query filter (prod LMnxsNR_)", () => {
    const url = "https://example.com/a";
    const read = (extra: Record<string, string>): WidgetData =>
      renameToolFieldAliases("fetch-url", null, { url, ...extra });
    expect(read({ regexp: "price|cost" })).toEqual({
      url,
      query: "price|cost",
    });
    expect(read({ query: "price", regexp: "true" })).toEqual({
      url,
      query: "price",
    });
    expect(read({ query: "price", regexp: "price" })).toEqual({
      url,
      query: "price",
    });
    expect(read({ query: "price", regex: "cost" })).toEqual({
      url,
      query: "price|cost",
    });
  });

  it("drops a caption next to a picture's prompt (prod efLshwn8)", () => {
    expect(
      renameToolFieldAliases("generate_image", null, {
        prompt: "A cedar",
        title: "Cedar",
        description: "A tree",
      }),
    ).toEqual({ prompt: "A cedar" });
    // Without a prompt the description may be the request.
    expect(
      renameToolFieldAliases("generate_image", null, { description: "A tree" }),
    ).toEqual({ description: "A tree" });
  });
});

describe("a file type asked of generate_image (prod 2027-01-02 efLshwn8)", () => {
  it("runs the logged wrapped call without it", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: {
          model: "seedream-5.5-uncensored",
          prompt: "A cedar",
          aspectRatio: "16:9",
          outputFormat: "png",
          inputMediaUrl: "cedar.png",
        },
      }),
    ).toEqual({
      toolName: "generate_image",
      input: {
        model: "seedream-5.5-uncensored",
        prompt: "A cedar",
        aspectRatio: "16:9",
        inputMediaUrl: "cedar.png",
      },
    });
  });

  it("leaves what is no picture type for validation", () => {
    const args = { prompt: "A cedar", outputFormat: "mp4" };
    expect(renameToolFieldAliases("generate_image", null, args)).toEqual(args);
  });
});

describe("one picture sent as concat_image's list (prod 2027-01-02 ZgXUivru)", () => {
  it("crops the logged wrapped call", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "crop_image",
        input: {
          imageUrls: ["cedar.jpeg"],
          layout: "grid",
          width: 2580,
          height: 2580,
        },
      }),
    ).toEqual({
      toolName: "crop_image",
      input: {
        inputMediaUrl: "cedar.jpeg",
        cropWidth: 2580,
        cropHeight: 2580,
      },
    });
  });

  it("keeps two pictures and an unknown layout for validation", () => {
    const two = { imageUrls: ["a.png", "b.png"] };
    expect(renameToolFieldAliases("crop_image", null, two)).toEqual(two);
    const other = { inputMediaUrl: "a.png", layout: "circle" };
    expect(renameToolFieldAliases("crop_image", null, other)).toEqual(other);
    const combine = { imageUrls: ["a.png"], layout: "grid" };
    expect(renameToolFieldAliases("concat_image", null, combine)).toEqual(
      combine,
    );
  });
});

describe("a tool name repeated inside a picture's input (prod 2027-01-02 efLshwn8)", () => {
  const input = {
    model: "qwen-edit",
    prompt: "A cedar",
    inputMediaUrl: "cedar.png",
  };

  it("runs the logged wrapped call without a name of no tool", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "generate_image",
        input: { ...input, toolName: "edit_the_cedar" },
      }),
    ).toEqual({ toolName: "generate_image", input });
  });

  it("drops the tool's own name and the picked model's id", () => {
    for (const toolName of ["generate_image", "qwen-edit"]) {
      expect(
        renameToolFieldAliases("generate_image", null, { ...input, toolName }),
      ).toEqual(input);
    }
  });

  it("leaves another tool or model for validation", () => {
    for (const toolName of ["generate_video", "flux-2-pro"]) {
      const args = { ...input, toolName };
      expect(renameToolFieldAliases("generate_image", null, args)).toEqual(
        args,
      );
    }
  });
});
