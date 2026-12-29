/**
 * Which chat models an API key's user may call. Single source: the same model
 * pool and per-user filtering the chat UI uses for provider availability and admin access.
 */

import "server-only";

import type { ChatModelId } from "next-vibe/agent/ai-stream/models";
import {
  type ChatModelOption,
  chatModelOptionsPool,
  filterChatModels,
  isChatModelId,
} from "next-vibe/agent/ai-stream/models";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { ApiProvider, filterRoleModels } from "next-vibe/agent/models/models";
import { ModelSelectionType } from "next-vibe/agent/skills/enum";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

/** Text-in / text-out chat models only (no image/audio generators). */
function isTextChatModel(model: ChatModelOption): boolean {
  return model.inputs.includes("text") && model.outputs.includes("text");
}

/** The current (non-legacy) models this user can call right now. */
export function listUserChatModels(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption[] {
  const pool = availability.unbottledForce
    ? chatModelOptionsPool.filter(
        (m) => m.apiProvider === ApiProvider.UNBOTTLED,
      )
    : chatModelOptionsPool;
  return filterRoleModels(pool, null, user, availability).filter(
    isTextChatModel,
  );
}

/**
 * One entry per model id, as GET /v1/models must list it. The pool holds one
 * option per provider route, so the same id can appear several times; each id
 * is reported as the variant a request with that id actually runs on.
 */
export function listUserCallableModels(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption[] {
  const seen = new Set<string>();
  const models: ChatModelOption[] = [];
  for (const candidate of listUserChatModels(user, availability)) {
    if (seen.has(candidate.id)) {
      continue;
    }
    seen.add(candidate.id);
    const served = getUserTextChatRoute(candidate.id, user, availability);
    models.push(served?.id === candidate.id ? served : candidate);
  }
  return models;
}

/**
 * Spellings of the same model other clients send: date-stamped Anthropic ids,
 * dashed version numbers, the [1m] context suffix, -latest aliases, provider
 * prefixes (anthropic/claude-..., openai/gpt-...).
 */
export function modelIdCandidates(requested: string): string[] {
  const candidates: string[] = [requested];
  const add = (id: string): void => {
    if (id && !candidates.includes(id)) {
      candidates.push(id);
    }
  };
  let base = requested.trim().toLowerCase();
  add(base);
  base = base.replace(/^[a-z0-9-]+\//, "");
  add(base);
  base = base
    .replace(/\[[^\]]*\]$/, "")
    .replace(/-latest$/, "")
    .replace(/-\d{8}$/, "")
    .replace(/@\d{8}$/, "");
  add(base);
  // claude-sonnet-4-5 -> claude-sonnet-4.5 ; claude-opus-5-5-fast -> claude-opus-5.5-fast
  add(base.replace(/^(claude-[a-z]+-\d+)-(\d+)(?=$|-)/, "$1.$2"));
  // claude-3-5-sonnet style -> claude-sonnet-3.5
  const legacy = /^claude-(\d+)(?:-(\d+))?-([a-z]+)$/.exec(base);
  if (legacy) {
    add(`claude-${legacy[3]}-${legacy[1]}${legacy[2] ? `.${legacy[2]}` : ""}`);
  }
  // gpt-5.5 -> gpt-55 ; gpt-5.3-codex -> gpt-53-codex
  add(base.replace(/^gpt-(\d)\.(\d)(?=$|-)/, "gpt-$1$2"));
  return candidates;
}

/** Resolve vendor spellings to the same catalog model before checking routes. */
export function requestedChatModelId(
  requested: string,
): ChatModelId | undefined {
  return modelIdCandidates(requested).find(isChatModelId);
}

export function getUserTextChatRoute(
  modelId: ChatModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption | undefined {
  const [match] = filterChatModels(
    { selectionType: ModelSelectionType.MANUAL, manualModelId: modelId },
    user,
    availability,
  );
  if (!match || match.id !== modelId || !isTextChatModel(match)) {
    return undefined;
  }
  return match;
}
