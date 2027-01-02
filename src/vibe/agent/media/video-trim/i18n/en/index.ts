export const translations = {
  tags: {
    video: "Video",
    trim: "Trim",
    ai: "AI",
  },
  post: {
    title: "Trim Video",
    titleShort: "Trim Video",
    dynamicTitle: "Trim {{start}} to {{end}}",
    description: "Cut a video to the part you need. Free.",
    aiDescription:
      "Cut a video clip at millisecond precision using startMs and endMs. Stream-copies only when both cuts fall cleanly on keyframes of a B-frame-free H.264 MP4; otherwise re-encodes frame-accurately to CFR H.264 + 48 kHz stereo AAC with faststart so the cut lands within one frame. Pass inputVideoUrl: the exact URL of a video made here or uploaded by this user (or a public https link; other people's files are refused). Provide startMs (milliseconds from start, default 0), endMs (milliseconds from start, default end of video), or both. Optional reencode forces a frame-accurate re-encode. Max 30 minutes output. Free, no AI. Returns videoUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, width, height and reencoded. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link to your video: a clip you made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Start (ms)",
      description:
        "Start timestamp in milliseconds (e.g. 1250 for 1.25 s). Leave empty to start from 0 ms.",
    },
    endMs: {
      label: "End (ms)",
      description:
        "End timestamp in milliseconds (e.g. 4500 for 4.5 s). Leave empty to keep until the end of the video.",
    },
    reencode: {
      label: "Force re-encode",
      description:
        "Always re-encode frame-accurately to H.264 + AAC even when the cut lands on keyframes.",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Trim video",
      loadingText: "Trimming...",
    },
    response: {
      videoUrl: "Trimmed video",
      durationSeconds: "Length in seconds",
      durationMs: "Length in milliseconds",
      trimmedStartMs: "Start (ms)",
      trimmedEndMs: "End (ms)",
      width: "Width",
      height: "Height",
      reencoded: "Re-encoded",
    },
    errors: {
      validation_failed: {
        title: "Check your trim range",
        description: "Give a video link and valid startMs / endMs values.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to trim videos.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Video not found",
        description: "The video does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while trimming the video.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The video could not be trimmed.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      videoUnavailable:
        "The video could not be opened. Use the exact videoUrl of a clip you made or uploaded here.",
      notVideo:
        "This file is not a video this tool can read. Use an MP4 or video clip.",
      boundsMissing:
        "Provide at least startMs or endMs to define the trim range.",
      endBeforeStart: "endMs must be greater than startMs.",
      startPastEnd:
        "Start {{start}} is at or past the end of the video ({{duration}}).",
      endPastEnd: "End {{end}} is past the end of the video ({{duration}}).",
      tooLong:
        "The trimmed clip would be {{minutes}} minutes long. The limit is {{limit}} minutes.",
      tooLarge: "The video is larger than {{limit}} MB.",
      ffmpegMissing:
        "Video trimming is not set up on this server yet (ffmpeg is missing).",
      trimFailed: "The video could not be trimmed. Try again.",
      storeFailed: "The trimmed video could not be saved. Try again.",
    },
    success: {
      title: "Video trimmed",
      description: "Your trimmed clip is ready.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Free",
    download: "Download",
    trimming: "Trimming your video...",
    copied: "Exact stream copy",
    reencoded: "Frame-accurate re-encode",
  },
};
