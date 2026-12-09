export const DESCRIBE_AUDIO_ALIAS = "describe_audio" as const;

/**
 * What the audio model is asked for: the content, then a technical quality
 * check an agent can act on before joining or publishing clips.
 */
export const DESCRIBE_AUDIO_PROMPT = [
  "Listen to this audio and describe it.",
  "1. Content: what is said (summarise speech, quote key lines), voices (count, gender, tone, pace), music, sound effects and background sounds.",
  "2. Sound quality: say for each point whether you hear it and where (timestamps): muffled or dull sound (missing highs), clipping or distortion, background noise or hiss, robotic or metallic artifacts, glitches, clicks or pops, sudden volume changes, cut-off words at the start or end, long silences.",
  "3. Verdict: one line, either 'Quality OK' or the problems to fix.",
  "Do not invent sounds you cannot hear.",
].join("\n");
