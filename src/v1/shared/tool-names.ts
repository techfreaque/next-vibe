import "server-only";

import { createHash } from "node:crypto";

import type { InferenceRequest } from "./inference";

/** What every provider takes as a tool name; their own rules are wider. */
const PORTABLE_NAME = /^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/;
const MAX_CHARS = 64;

export interface PortableToolNames {
  /** The request with names every provider accepts. */
  request: InferenceRequest;
  /** The client's own name for a name the model called. */
  clientName: (name: string) => string;
}

function shortForm(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/^(?![a-zA-Z_])/, "_");
}

/**
 * Clients may name tools freely ("mcp.files.read", 128 characters), and some
 * providers refuse such a name. The provider gets a portable one, the client
 * only ever sees its own.
 */
export function withPortableToolNames(
  request: InferenceRequest,
): PortableToolNames {
  const names = new Set(request.tools?.map((spec) => spec.name));
  for (const message of request.messages) {
    if (Array.isArray(message.content)) {
      for (const part of message.content) {
        if ("toolName" in part) {
          names.add(part.toolName);
        }
      }
    }
  }
  const foreign = [...names].filter((name) => !PORTABLE_NAME.test(name));
  if (foreign.length === 0) {
    return { request, clientName: (name): string => name };
  }

  const wanted = new Map<string, number>();
  for (const name of names) {
    const form = shortForm(name);
    wanted.set(form, (wanted.get(form) ?? 0) + 1);
  }
  const portable = new Map<string, string>();
  const original = new Map<string, string>();
  for (const name of foreign) {
    const form = shortForm(name);
    // The hash keeps two names apart that differ only in what was replaced or
    // cut, and gives a name the same form on every turn.
    const alias =
      form.length <= MAX_CHARS && wanted.get(form) === 1
        ? form
        : `${form.slice(0, MAX_CHARS - 9)}_${createHash("sha256").update(name).digest("hex").slice(0, 8)}`;
    portable.set(name, alias);
    original.set(alias, name);
  }
  const toPortable = (name: string): string => portable.get(name) ?? name;

  return {
    request: {
      ...request,
      tools: request.tools?.map((spec) => ({
        ...spec,
        name: toPortable(spec.name),
      })),
      toolChoice:
        typeof request.toolChoice === "object"
          ? { toolName: toPortable(request.toolChoice.toolName) }
          : request.toolChoice,
      messages: request.messages.map((message) => {
        if (message.role === "assistant" && Array.isArray(message.content)) {
          return {
            ...message,
            content: message.content.map((part) =>
              "toolName" in part
                ? { ...part, toolName: toPortable(part.toolName) }
                : part,
            ),
          };
        }
        if (message.role === "tool") {
          return {
            ...message,
            content: message.content.map((part) =>
              "toolName" in part
                ? { ...part, toolName: toPortable(part.toolName) }
                : part,
            ),
          };
        }
        return message;
      }),
    },
    clientName: (name): string => original.get(name) ?? name,
  };
}
