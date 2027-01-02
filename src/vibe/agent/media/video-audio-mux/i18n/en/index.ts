export const translations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Video + Audio Mux",
    titleShort: "Video + Audio",
    description: "Add music or a voice to a video, or replace its sound. Free.",
    aiDescription:
      "Combine one video clip and one audio track into a single MP4 (H.264 + 48 kHz stereo AAC with faststart). Use it to add music or voiceover to silent video clips (like Grok Imagine) or to replace or mix with existing video audio. Pass inputVideoUrl and audioUrl: the exact URLs of a video and an audio file made here or uploaded by this user (or a public https link; other people's files are refused). Optional audioMode ('replace' default, or 'mix' with existing video sound), audioVolume (0-4, default 1), videoAudioVolume (0-4, default 1 when mixing), and audioFit ('trim' default to cut/pad to video length, or 'loop' to repeat short audio across the full video). Stream-copies H.264 video without quality loss when possible. Max 30 minutes. Free, no AI. Returns videoUrl, durationSeconds, width, height, appliedAudioMode, mixedExistingAudio and reencodedVideo. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link to your video clip: a file made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link to your audio track (music, voiceover, or sound effect).",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Audio mode",
      description:
        "Replace removes any existing sound on the video. Mix blends the new audio with the video's existing sound.",
      options: {
        replace: "Replace video audio (default)",
        mix: "Mix with existing video audio",
      },
    },
    audioFit: {
      label: "Fit audio to video",
      description:
        "Trim cuts longer audio (or pads short audio with silence) to match the video. Loop repeats short audio until the video ends.",
      options: {
        trim: "Trim / pad to video length (default)",
        loop: "Loop audio to fill video",
      },
    },
    audioVolume: {
      label: "Added audio volume",
      description:
        "Volume multiplier for the added audio track (0 to 4, default 1.0, e.g. 0.3 for background music).",
    },
    videoAudioVolume: {
      label: "Original video audio volume",
      description:
        "Volume multiplier for the video's existing audio when mixing (0 to 4, default 1.0).",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Combine video & audio",
      loadingText: "Combining...",
    },
    response: {
      videoUrl: "Combined video",
      durationSeconds: "Length in seconds",
      width: "Width",
      height: "Height",
      appliedAudioMode: "Audio mode",
      mixedExistingAudio: "Mixed with existing audio",
      reencodedVideo: "Video re-encoded",
    },
    errors: {
      validation_failed: {
        title: "Check your files",
        description: "Give one video link, one audio link, and valid options.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to combine video and audio.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "File not found",
        description: "The video or audio file does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while combining video and audio.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The video and audio could not be combined.",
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
        "The video could not be opened. Use the exact URL of a video you made or uploaded here.",
      audioUnavailable:
        "The audio could not be opened. Use the exact URL of an audio file you made or uploaded here.",
      notVideo:
        "The video file is not a video this tool can read. Use an MP4 or video clip.",
      notAudio: "The audio file has no sound track this tool can read.",
      videoTooLarge: "The video is larger than {{limit}} MB.",
      audioTooLarge: "The audio is larger than {{limit}} MB.",
      tooLong:
        "The video is {{minutes}} minutes long. The limit is {{limit}} minutes.",
      ffmpegMissing:
        "Video muxing is not set up on this server yet (ffmpeg is missing).",
      muxFailed: "The video and audio could not be combined. Try again.",
      storeFailed: "The combined video could not be saved. Try again.",
    },
    success: {
      title: "Video ready",
      description: "Your video and audio are now combined.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Free",
    download: "Download",
    working: "Combining video and audio...",
    replaced: "Audio track added (AAC)",
    mixed: "Mixed with original audio (AAC)",
  },
};
