// oxlint-disable boilerplate/route-pattern -- Next.js route shim adds boot-only GET warm-up hook alongside endpointsHandler POST re-export
"use custom";
export * from "../../../../../../../vibe/agent/ai-stream/stream/route";
export { handleAiStreamWarmupGet as GET } from "../../../../../../../vibe/agent/ai-stream/stream/warmup";
