import "server-only";

import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4FilePart,
} from "@ai-sdk/provider";
import { APICallError } from "ai";

import type { ModelOptionBase } from "../../../models/models";
import {
  announcedImageLimit,
  limitPromptPictures,
  mediaLimitsOf,
  rememberAnnouncedImageLimit,
} from "../../repository/context/media-limits";

/** Media below this travels in the JSON string like any other field. */
const REFERENCED_MIN_CHARS = 64 * 1024;
/** Real bytes kept in front of the reference: the SDK reads the image type there. */
const HEAD_CHARS = 256;
/** One piece of work. Four base64 characters hold three bytes. */
const SLICE_CHARS = 64 * 1024;
/** The event loop gets a turn after this many characters. */
const CHARS_PER_TURN = 1024 * 1024;

const BASE64 = /^[A-Za-z0-9+/=]*$/;
/** Base64 characters only, so no JSON encoder escapes or splits a reference. */
const REFERENCE = /VibeMediaRef([0-9a-f]{32})x(\d+)x(\d+)x/g;

type PromptMessage = LanguageModelV4CallOptions["prompt"][number];
type MediaData = Extract<
  LanguageModelV4FilePart["data"],
  { type: "data" }
>["data"];

function nextTurn(): Promise<void> {
  return new Promise((resolve) => {
    setImmediate(resolve);
  });
}

function base64Length(data: MediaData): number {
  return typeof data === "string"
    ? data.length
    : Math.ceil(data.byteLength / 3) * 4;
}

/**
 * Characters a media field has on the wire, references counted at the size of
 * what they stand for. For request evidence written above the final fetch.
 */
export function wireMediaChars(text: string): number {
  let chars = text.length;
  for (const match of text.matchAll(REFERENCE)) {
    // The media's head stands in front of the reference already.
    chars += Number(match[3]) - HEAD_CHARS - match[0].length;
  }
  return chars;
}

/** Bytes a body has on the wire, references counted as the media they carry. */
export function wireMediaBytes(body: string): number {
  return Buffer.byteLength(body) + wireMediaChars(body) - body.length;
}

/**
 * Keeps inline media out of the request JSON until the bytes are sent.
 *
 * A chat body is a few hundred KB of text plus megabytes of base64. Every
 * layer between the SDK and the socket (SDK encoder, adapters, budget, price
 * routing) parses and encodes the whole body again, and each round fills fresh
 * memory. Prod 2026-12-27 14:51: a 5 MB body with pictures took 22,810 page
 * faults and held the event loop for 1,596 ms, 1,548 ms of it in the kernel.
 *
 * The model gets a short reference in place of the media. `fetch`, the last
 * layer before the network, writes the real base64 back into one buffer,
 * slice by slice. The bytes sent are the same as before.
 */
export class RequestMedia {
  private readonly id = crypto.randomUUID().replaceAll("-", "");
  private readonly media: MediaData[] = [];
  /** A turn sends the same pictures on every step: hold each one once. */
  private readonly indexes = new Map<MediaData, number>();

  /**
   * `route` carries the catalog's picture limits, `failover` the route that
   * gets the same body when the first one fails. `null` for API clients:
   * their prompt is sent as they wrote it.
   */
  constructor(
    private readonly route: ModelOptionBase | null,
    private readonly failover?: ModelOptionBase,
  ) {}

  /** The provider whose models hand their large inline media over here. */
  provider<TProvider extends { chat: (modelId: string) => LanguageModelV4 }>(
    provider: TProvider,
  ): TProvider {
    const { chat } = provider;
    return Object.assign(provider, {
      chat: (modelId: string): LanguageModelV4 => this.attach(chat(modelId)),
    });
  }

  /**
   * Sends the prompt with as many pictures as the route takes. A route that
   * refuses the request and names a lower limit gets it once more within that
   * limit, so the person is not left with a chat no model answers.
   */
  private async send<TResult>(
    options: LanguageModelV4CallOptions,
    call: (options: LanguageModelV4CallOptions) => PromiseLike<TResult>,
  ): Promise<TResult> {
    const { route, failover } = this;
    if (route === null) {
      return call(await this.withReferences(options));
    }
    const limits = mediaLimitsOf(route);
    const failoverChars = failover && mediaLimitsOf(failover).inlineChars;
    const first = limitPromptPictures(options, {
      ...limits,
      inlineChars:
        failoverChars === undefined
          ? limits.inlineChars
          : Math.min(failoverChars, limits.inlineChars ?? failoverChars),
    });
    const referenced = await this.withReferences(first);
    const sent = Promise.resolve(call(referenced));
    return sent.catch(async (error) => {
      const smaller =
        APICallError.isInstance(error) && !options.abortSignal?.aborted
          ? this.withinStatedLimit(first, error)
          : first;
      return smaller === first
        ? sent
        : call(await this.withReferences(smaller));
    });
  }

  /** The prompt within the picture limit a refusal states, if it states one. */
  private withinStatedLimit(
    options: LanguageModelV4CallOptions,
    refusal: APICallError,
  ): LanguageModelV4CallOptions {
    const text = `${refusal.message} ${refusal.responseBody ?? ""}`;
    const limit = announcedImageLimit(text);
    if (limit === null) {
      return options;
    }
    // The failover route's refusal says nothing about the first one.
    if (this.route && this.failover?.mediaLimits?.images !== limit) {
      rememberAnnouncedImageLimit(this.route, text);
    }
    return limitPromptPictures(options, { images: limit });
  }

  private attach(model: LanguageModelV4): LanguageModelV4 {
    const generate = model.doGenerate.bind(model);
    const stream = model.doStream.bind(model);
    // Same object: cost receipts are looked up by model identity.
    model.doGenerate = async (
      options,
    ): Promise<Awaited<ReturnType<LanguageModelV4["doGenerate"]>>> =>
      this.send(options, generate);
    model.doStream = async (
      options,
    ): Promise<Awaited<ReturnType<LanguageModelV4["doStream"]>>> =>
      this.send(options, stream);
    return model;
  }

  /** The network fetch, sending the media the body refers to. */
  fetch(fetchImpl: typeof globalThis.fetch): typeof globalThis.fetch {
    return Object.assign(
      async (
        input: RequestInfo | URL,
        init?: RequestInit,
      ): Promise<Response> => {
        const body = init?.body;
        if (typeof body !== "string" || this.media.length === 0) {
          return fetchImpl(input, init);
        }
        const bytes = await this.encode(body);
        return fetchImpl(input, bytes ? { ...init, body: bytes } : init);
      },
      { preconnect: fetchImpl.preconnect },
    );
  }

  private async withReferences(
    options: LanguageModelV4CallOptions,
  ): Promise<LanguageModelV4CallOptions> {
    const prompt: PromptMessage[] = [];
    let changed = false;
    for (const message of options.prompt) {
      if (message.role === "user") {
        const content = await Promise.all(
          message.content.map(async (part) =>
            part.type === "file" ? this.withReference(part) : part,
          ),
        );
        changed ||= content.some((part, i) => part !== message.content[i]);
        prompt.push({ ...message, content });
      } else if (message.role === "tool") {
        const content: typeof message.content = [];
        for (const part of message.content) {
          if (part.type !== "tool-result" || part.output.type !== "content") {
            content.push(part);
            continue;
          }
          const { value } = part.output;
          const referenced = await Promise.all(
            value.map(async (item) =>
              item.type === "file" ? this.withReference(item) : item,
            ),
          );
          changed ||= referenced.some((item, i) => item !== value[i]);
          content.push({
            ...part,
            output: { ...part.output, value: referenced },
          });
        }
        prompt.push({ ...message, content });
      } else {
        prompt.push(message);
      }
    }
    return changed ? { ...options, prompt } : options;
  }

  private async withReference<
    TPart extends Pick<LanguageModelV4FilePart, "data" | "mediaType">,
  >(part: TPart): Promise<TPart> {
    if (
      part.data.type !== "data" ||
      base64Length(part.data.data) < REFERENCED_MIN_CHARS ||
      // The SDK decodes text files, and reads past the head of an ID3 audio
      // file to find a type nobody named.
      !/^(?:image|video|audio\/[a-z0-9]|application\/pdf)/i.test(part.mediaType)
    ) {
      return part;
    }
    const reference = await this.reference(part.data.data);
    return reference === undefined
      ? part
      : { ...part, data: { type: "data", data: reference } };
  }

  private async reference(data: MediaData): Promise<string | undefined> {
    let index = this.indexes.get(data);
    if (index === undefined) {
      if (typeof data === "string") {
        for (let start = 0; start < data.length; start += SLICE_CHARS) {
          if (start > 0 && start % CHARS_PER_TURN === 0) {
            await nextTurn();
          }
          // Anything a JSON encoder would escape stays with the encoder.
          if (!BASE64.test(data.slice(start, start + SLICE_CHARS))) {
            return undefined;
          }
        }
      }
      index = this.media.push(data) - 1;
      this.indexes.set(data, index);
    }
    return `${this.slice(data, 0, HEAD_CHARS)}VibeMediaRef${this.id}x${String(
      index,
    )}x${String(base64Length(data))}x`;
  }

  /** `start` and `end` are base64 offsets divisible by four. */
  private slice(data: MediaData, start: number, end: number): string {
    return typeof data === "string"
      ? data.slice(start, end)
      : Buffer.from(
          data.buffer,
          data.byteOffset + (start / 4) * 3,
          Math.min((end / 4) * 3, data.byteLength) - (start / 4) * 3,
        ).toString("base64");
  }

  /** The body with every reference replaced, or undefined without any. */
  private async encode(
    body: string,
  ): Promise<Uint8Array<ArrayBuffer> | undefined> {
    const parts: { text: string; data?: MediaData }[] = [];
    let size = 0;
    let cursor = 0;
    for (const match of body.matchAll(REFERENCE)) {
      const data =
        match[1] === this.id ? this.media[Number(match[2])] : undefined;
      if (data === undefined) {
        continue;
      }
      const text = body.slice(cursor, match.index);
      parts.push({ text, data });
      size += Buffer.byteLength(text) + base64Length(data) - HEAD_CHARS;
      cursor = match.index + match[0].length;
    }
    if (parts.length === 0) {
      return undefined;
    }
    const tail = body.slice(cursor);
    parts.push({ text: tail });
    size += Buffer.byteLength(tail);

    const bytes = Buffer.from(new ArrayBuffer(size));
    let offset = 0;
    let turn = 0;
    for (const { text, data } of parts) {
      offset += bytes.write(text, offset);
      if (data === undefined) {
        continue;
      }
      const chars = base64Length(data);
      // The head is already in the text.
      for (let start = HEAD_CHARS; start < chars; ) {
        const end = Math.min(start + SLICE_CHARS, chars);
        offset += bytes.write(this.slice(data, start, end), offset, "latin1");
        turn += end - start;
        start = end;
        if (turn >= CHARS_PER_TURN) {
          turn = 0;
          await nextTurn();
        }
      }
    }
    return bytes;
  }
}
