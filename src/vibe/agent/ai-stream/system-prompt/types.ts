/**
 * System Prompt Fragment Types
 *
 * Each fragment lives in a single flat file:
 *   <module>/system-prompt.ts   - fragment definition only, build() fetches inline
 *
 * Priority: lower = earlier in the section.
 * Built-ins use multiples of 100. Module fragments use gaps (e.g. 150, 250).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  DefaultFolderId,
  ToolExecutionContext,
} from "../../../core/execution-context";
import type { ProjectRecallCache } from "../../chat/folders/subfolders/[subFolderId]/project/recall-cache";
import type { PinnedRule } from "../../cortex/_shared/pinned-rules";
import type { MediaModelSource } from "../../media/media-studio/defaults/apply";
import type { MediaPromptLimit } from "../../models/limits/prompt-limits";

/** Remote instance connection info — pre-fetched once, shared by 3 fragments. */
export interface RemoteInstancesContext {
  remoteConnections: Array<{ instanceId: string }>;
  instanceId: string | null | undefined;
  knownInstanceIds: string[];
  isAdmin: boolean;
  appName: string;
  appUrl: string;
  isLocalMode: boolean;
  isDev: boolean;
  totalModelCount: number;
  sshConnectionCount: number;
}

/**
 * Standard params passed to every fragment's build() function.
 * Fields used by multiple fragments are pre-fetched by loadAllPromptFragments
 * and passed here so each fragment reads without re-fetching.
 */
export interface SystemPromptServerParams {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  skillId: string | null | undefined;
  isIncognito: boolean;
  isExposedFolder: boolean;
  /** Model-pipe relay receiver — blank this instance's own identity fragment. */
  suppressSelfIdentity?: boolean;
  /**
   * Relay RECEIVER only: the caller instance id that OWNS this thread. When set,
   * thread-mutating housekeeping tools (rename-thread) must round-trip to the
   * caller — the fragment prefixes the tool name `<caller>__rename-thread` so the
   * rename lands on the OWNER, not this executor's local copy.
   */
  relayCallerInstanceId?: string | null;
  excludeMemories?: boolean;
  /** No tool schemas reach the model, so the prompt must omit tool instructions. */
  toolsDisabled?: boolean;
  /** The model cannot call a tool after its answer (ModelFeatures). */
  answerEndsTurn?: boolean;
  /** A CLI on an own subscription: it has its own shell and file tools. */
  bringsOwnTools?: boolean;
  /** Whether running in headless mode (no human present) */
  headless?: boolean;
  /** Sub-agent nesting depth (0 = top-level, 1+ = sub-agent) */
  subAgentDepth: number;
  /** Whether in voice call mode (TTS autoplay) */
  callMode?: boolean;
  /** Extra per-request instructions to append */
  extraInstructions?: string;
  /**
   * Fired user-message embed. The cortex fragment awaits it before its vector
   * search so the just-written message's stored vector is present (no race, no
   * blocking the message write). Absent → nothing to await.
   */
  messageEmbedReady?: Promise<void>;
  projectRecallCache?: ProjectRecallCache;
  /** Set when this prompt is sent: keeps which pinned rules it carries. */
  recordCarriedRules?: (rules: readonly PinnedRule[]) => void;
  /** Reports how long one stage of the prompt build took (turn timing). */
  reportPromptStage?: (stage: string, elapsedMs: number) => void;
  /** Active thread ID — passed to fragments that need thread context (e.g. rename) */
  threadId?: string | null;
  /**
   * The system-prompt debug preview built WITHOUT a thread (a fresh chat that
   * does not exist yet). Thread-bound fragments skip silently here; a real
   * stream that reaches the builder without a threadId is still a bug.
   */
  threadlessPreview?: boolean;
  /** Incognito only: client-sent current thread title (no DB row exists to read it from). */
  incognitoThreadTitle?: string | null;
  /** Incognito only: client-sent current thread description. */
  incognitoThreadDescription?: string | null;
  /** The stream run this prompt is built for (same-turn incognito renames). */
  streamRunId?: string;
  /** Tokens of memory this prompt may carry (getMemoryBudget), null = default. */
  memoryLimit?: number | null;
  /** Resolved media generation capabilities for the current request */
  mediaCapabilities?: MediaCapabilitiesParams;
  /** Fixture thread id — cortex vector-search embeddings bind it. */
  toolExecutionContext: ToolExecutionContext;
  /** Pre-fetched: whether user has no memories and no tasks (used by bootstrap + guest fragments). */
  isFreshUser?: boolean;
  /** Pre-computed app name from i18n config (used by identity, platform, bootstrap, guest fragments). */
  appName?: string;
  /** Pre-fetched remote instances + SSH context (used by system-context, remote-instances, ssh-connections fragments). */
  remoteInstancesContext?: RemoteInstancesContext;
}

/** Resolved media generation model info passed from stream-setup to the system prompt fragment. */
export interface MediaCapabilitiesParams {
  /** Native outputs of the primary LLM (e.g. ["image"] for image-native models) */
  nativeOutputs: string[];
  imageGenModelName: string | null;
  musicGenModelName: string | null;
  videoGenModelName: string | null;
  /** Where each configured model comes from, so the AI can tell the user where to change it. */
  modelSources?: Record<"image" | "music" | "video", MediaModelSource>;
  /** Representative credit cost from the price catalog (with markup) for each configured media model */
  imageGenCreditCost?: number | null;
  musicGenCreditCost?: number | null;
  videoGenCreditCost?: number | null;
  /** Longest prompt the image gen model takes (without / with a reference image) */
  imageGenPromptLimit?: MediaPromptLimit | null;
  /**
   * Whether the configured image model takes a reference image, and the ids
   * of the models that do, so the AI never sends one to a model that cannot
   * use it (rejected before any charge, never swapped).
   */
  imageGenReference?: {
    accepted: boolean;
    referenceModels: readonly string[];
  } | null;
  /** Longest prompt the music gen model takes */
  musicGenPromptLimit?: number | null;
  /** Longest prompt the video gen model takes */
  videoGenPromptLimit?: number | null;
  /** true when the chat model IS the image gen model (same model ID) - tool is redundant */
  imageGenIsSameAsChatModel: boolean;
  /** true when the chat model IS the music gen model (same model ID) - tool is redundant */
  musicGenIsSameAsChatModel: boolean;
  /** true when the chat model IS the video gen model (same model ID) - tool is redundant */
  videoGenIsSameAsChatModel: boolean;
  /** Capabilities of the resolved video gen model */
  videoGenCapabilities: {
    requiresImage?: boolean;
    supportedDurations?: readonly string[];
    supportedAspectRatios?: readonly string[];
    supportedResolutions?: readonly string[];
    supportedFrameImages?: readonly string[];
    allowedPassthroughParameters?: readonly string[];
    /** The provider that may refuse content and bills the refusal (media-refusal.ts). */
    billedRefusal?: { provider: string; credits: number };
  } | null;
}

/**
 * A fragment that contributes content to the leading or trailing system prompt.
 * build() receives the full params and fetches what it needs inline.
 * Return null to omit the fragment entirely.
 */
export interface SystemPromptFragment {
  id: string;
  placement: "leading" | "trailing";
  priority: number;
  build: (params: SystemPromptServerParams) => Promise<string | null>;
}

/** Shape of a dynamically-imported prompt module (each named export is a fragment). */
export type PromptFragmentModule = Record<string, SystemPromptFragment>;
