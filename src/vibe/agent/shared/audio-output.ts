/**
 * Audio output planning for our own ffmpeg audio tools (extract_video_audio,
 * trim_audio): keep the source codec by stream copy when we can store it
 * as a file every browser plays (AAC in .m4a, MP3 in .mp3), otherwise
 * re-encode to AAC .m4a, or to MP3 when the caller asks for it (concat_audio
 * joins only MP3). Pure functions, client-safe.
 */

/** Output format choice: keep the source codec, or always MP3 / M4A. */
export const AUDIO_OUTPUT_FORMATS = ["auto", "mp3", "m4a"] as const;
export type AudioOutputFormat = (typeof AUDIO_OUTPUT_FORMATS)[number];
export const DEFAULT_AUDIO_OUTPUT_FORMAT: AudioOutputFormat = "auto";

/** Bit rate of a re-encoded track (speech and music both sound clean). */
export const AUDIO_REENCODE_BITRATE = "192k";

export interface AudioOutputPlan {
  mode: "copy" | "reencode";
  /** Codec of the written track: "aac" or "mp3". */
  codec: "aac" | "mp3";
  extension: "m4a" | "mp3";
  mimeType: "audio/mp4" | "audio/mpeg";
  /** ffmpeg arguments for the codec and muxer, placed before the output. */
  codecArgs: string[];
}

const M4A = {
  codec: "aac",
  extension: "m4a",
  mimeType: "audio/mp4",
} as const;
const MP3 = {
  codec: "mp3",
  extension: "mp3",
  mimeType: "audio/mpeg",
} as const;

function copyPlan(target: typeof M4A | typeof MP3): AudioOutputPlan {
  return {
    mode: "copy",
    ...target,
    codecArgs:
      target.codec === "aac"
        ? ["-c:a", "copy", "-f", "ipod", "-movflags", "+faststart"]
        : ["-c:a", "copy", "-f", "mp3"],
  };
}

function reencodePlan(target: typeof M4A | typeof MP3): AudioOutputPlan {
  return {
    mode: "reencode",
    ...target,
    codecArgs:
      target.codec === "aac"
        ? [
            "-c:a",
            "aac",
            "-b:a",
            AUDIO_REENCODE_BITRATE,
            "-f",
            "ipod",
            "-movflags",
            "+faststart",
          ]
        : ["-c:a", "libmp3lame", "-b:a", AUDIO_REENCODE_BITRATE, "-f", "mp3"],
  };
}

/**
 * Pick copy or re-encode for a source track. `reencode` forces a re-encode
 * (sample-accurate cuts); the source codec is kept when it is AAC or MP3.
 */
export function planAudioOutput(params: {
  sourceCodec: string;
  format?: AudioOutputFormat;
  reencode?: boolean;
}): AudioOutputPlan {
  const format = params.format ?? DEFAULT_AUDIO_OUTPUT_FORMAT;
  const source = params.sourceCodec.toLowerCase();
  const target =
    format === "mp3"
      ? MP3
      : format === "m4a"
        ? M4A
        : source === "mp3"
          ? MP3
          : M4A;
  if (!params.reencode && source === target.codec) {
    return copyPlan(target);
  }
  return reencodePlan(target);
}

/**
 * ffmpeg arguments that write the first audio track of `input` to `output`,
 * optionally cut to startMs..endMs (input seeking: exact to the sample on
 * re-encode, to the nearest audio frame on copy).
 */
export function buildAudioOutputArgs(params: {
  input: string;
  output: string;
  plan: AudioOutputPlan;
  startMs?: number;
  endMs?: number;
}): string[] {
  const { input, output, plan, startMs = 0, endMs } = params;
  return [
    ...(startMs > 0 ? ["-ss", (startMs / 1000).toFixed(3)] : []),
    "-i",
    input,
    ...(endMs !== undefined
      ? ["-t", ((endMs - startMs) / 1000).toFixed(3)]
      : []),
    "-map",
    "0:a:0",
    "-vn",
    "-sn",
    "-dn",
    "-map_metadata",
    "-1",
    ...plan.codecArgs,
    output,
  ];
}
