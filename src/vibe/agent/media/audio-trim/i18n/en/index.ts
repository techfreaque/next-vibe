export const translations = {
  tags: {
    audio: "Audio",
    trim: "Trim",
    ai: "AI",
  },
  post: {
    title: "Trim Audio",
    titleShort: "Trim Audio",
    dynamicTitle: "Trim {{start}} to {{end}}",
    description:
      "Cut a recording to the part you need, or convert it to MP3. Free.",
    aiDescription:
      "Cut an audio file to a time range using startMs and endMs (milliseconds from the start; 90 s = 90000). AAC (.m4a) and MP3 files are cut by stream copy with no quality loss, accurate to one audio frame (about 25 ms); other codecs, reencode=true or a format change re-encode sample-accurately to 192 kbps AAC .m4a or MP3. Set format to mp3 when the result goes into concat_audio (it joins MP3 only). Pass inputAudioUrl: the exact audioUrl of a file made here or uploaded by this user (or a public https link; other people's files are refused). A video works too: its sound track is cut. For a cut, supply startMs (default 0), endMs (default end of file), or both. To convert the entire track, set format to mp3 or m4a and leave both times blank. Max 2 hours output. Free, no AI. Returns audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec and reencoded. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Link to your audio file: speech, music or a sound track you made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Start (ms)",
      description:
        "Start in milliseconds (e.g. 12500 for 12.5 s). Leave empty to start at 0.",
    },
    endMs: {
      label: "End (ms)",
      description:
        "End in milliseconds (e.g. 95000 for 1:35). Leave empty to keep until the end.",
    },
    format: {
      label: "Audio format",
      description: "Keep the original codec, or always write MP3 or M4A (AAC).",
      options: {
        auto: "Keep original (AAC or MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Sample-accurate cut",
      description:
        "Re-encode so the cut lands on the exact millisecond instead of the nearest audio frame.",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Trim audio",
      loadingText: "Trimming...",
    },
    response: {
      audioUrl: "Trimmed audio",
      durationSeconds: "Length in seconds",
      durationMs: "Length in milliseconds",
      trimmedStartMs: "Start (ms)",
      trimmedEndMs: "End (ms)",
      codec: "Codec",
      reencoded: "Re-encoded",
    },
    errors: {
      validation_failed: {
        title: "Check your trim range",
        description: "Give an audio link and valid startMs / endMs values.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to trim audio.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Audio not found",
        description: "The audio file does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while trimming the audio.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The audio could not be trimmed.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      audioUnavailable:
        "The audio file could not be opened. Use the exact audioUrl of a file you made or uploaded here.",
      notAudio:
        "This file has no sound this tool can read. Use an MP3, M4A, WAV or a video with sound.",
      boundsMissing:
        "Supply startMs or endMs to trim a section. To convert the entire track, set format to mp3 or m4a.",
      endBeforeStart: "endMs must be greater than startMs.",
      startPastEnd:
        "Start {{start}} is at or past the end of the audio ({{duration}}).",
      endPastEnd: "End {{end}} is past the end of the audio ({{duration}}).",
      tooLong:
        "The trimmed audio would be {{minutes}} minutes long. The limit is {{limit}} minutes.",
      tooLarge: "The file is larger than {{limit}} MB.",
      ffmpegMissing:
        "Audio trimming is not set up on this server yet (ffmpeg is missing).",
      trimFailed: "The audio could not be trimmed. Try again.",
      storeFailed: "The trimmed audio could not be saved. Try again.",
    },
    success: {
      title: "Audio trimmed",
      description: "Your trimmed audio is ready.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Free",
    download: "Download",
    trimming: "Trimming your audio...",
    copied: "Stream copy, no quality loss",
    reencoded: "Sample-accurate re-encode",
  },
};
