export const translations = {
  tags: {
    video: "Video",
    concat: "Join",
    ai: "AI",
  },
  post: {
    title: "Join Video Clips",
    titleShort: "Join Videos",
    dynamicTitle: "Join {{count}} clips",
    description:
      "Join your clips into one video, with transitions if you like. Free.",
    aiDescription:
      "Join 1 to 20 video clips into one MP4 file, in the order given. Use it to turn several generated scenes into one video, or pass a single clip to re-encode and shrink it. Pass videoUrls: the exact videoUrl values of clips made here or uploaded by this user (or a public https link; other people's files are refused). Matching MP4 clips join without quality loss; mixed clips, transitions or re-encode requests are encoded to CFR H.264 + 48 kHz stereo AAC with faststart. Optional transition (none default, crossfade, fadeToBlack) and transitionDuration (0.1 to 5 seconds, default 0.5) add smooth video and audio transitions between clips and trigger a re-encode. Optional quality (compact for still-image or smallest files, balanced default, high), crf (0-51) and fps (5-60) trigger a re-encode. Max 30 minutes in total. Free. Returns videoUrl, durationSeconds, clipCount and reencoded. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    videoUrls: {
      label: "Clips in playing order",
      description:
        "One video link per line, first clip first. Your own clips (made or uploaded in your chats or the studio) or public https links.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Re-encode video",
      description:
        "Rebuild timestamps and encode an H.264 MP4. A single clip is always re-encoded.",
    },
    quality: {
      label: "Quality preset",
      description:
        "Optional. compact targets small files for still-image or voiceover videos (10 fps, still-image tune, 128k audio). balanced (default) fits general clips (128k audio). high preserves maximum detail (192k audio). Setting a value re-encodes the video.",
      options: {
        compact: "Compact (smallest file, still-image tuned)",
        balanced: "Balanced (general video, default)",
        high: "High (maximum detail, 192k audio)",
      },
    },
    crf: {
      label: "Video quality (CRF)",
      description:
        "Optional override from 0 (lossless) to 51 (smallest). Defaults to the preset (30 for compact, 23 for balanced, 18 for high). Setting a value re-encodes the video.",
    },
    fps: {
      label: "Frame rate (FPS)",
      description:
        "Optional constant frame rate from 5 to 60. Defaults to the first clip's rate (or 10 fps for compact). Setting a value re-encodes the video.",
    },
    transition: {
      label: "Transition between clips",
      description:
        "Optional. none (default) cuts directly between clips. crossfade blends one clip into the next. fadeToBlack fades out to black and back in. Any transition re-encodes the video.",
      options: {
        none: "None (hard cut, default)",
        crossfade: "Crossfade",
        fadeToBlack: "Fade to black",
      },
    },
    transitionDuration: {
      label: "Transition duration (seconds)",
      description:
        "Optional length of each transition from 0.1 to 5 seconds (default 0.5). Automatically shortened for very short clips so transitions never overlap.",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Join clips",
      loadingText: "Joining...",
    },
    response: {
      videoUrl: "Joined file",
      durationSeconds: "Length in seconds",
      clipCount: "Clips joined",
      reencoded: "Re-encoded",
    },
    errors: {
      validation_failed: {
        title: "Check your clips",
        description: "Give between 1 and 20 clip links.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to join video clips.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Clip not found",
        description: "One of the clips does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while joining the clips.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The clips could not be joined.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      clipUnavailable:
        "Clip {{position}} could not be opened. Use the exact videoUrl of a clip you made or uploaded here.",
      notVideo:
        "Clip {{position}} is not a video file this tool can read. Use MP4 clips.",
      stillImage:
        "Clip {{position}} is a still image, not a video. Turn each image into a clip with image_audio_to_video first, then join the clips.",
      tooLong:
        "The joined video would be {{minutes}} minutes long. The limit is {{limit}} minutes.",
      tooLarge:
        "The clips add up to more than {{limit}} MB. Join fewer clips at once.",
      ffmpegMissing:
        "Video joining is not set up on this server yet (ffmpeg is missing).",
      joinFailed:
        "The clips could not be joined. Try again, or join fewer clips.",
      storeFailed: "The joined video could not be saved. Try again.",
    },
    success: {
      title: "Video joined",
      description: "Your clips are now one video.",
    },
  },
  widget: {
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Free",
    download: "Download",
    joining: "Joining your clips...",
    copied: "Joined without re-encoding",
    reencoded: "Re-encoded to H.264 + AAC",
  },
};
