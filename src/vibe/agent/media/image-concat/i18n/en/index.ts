export const translations = {
  tags: {
    image: "Image",
    concat: "Combine",
    ai: "AI",
  },
  post: {
    title: "Combine Images",
    titleShort: "Combine Images",
    dynamicTitle: "Combine {{count}} images",
    description:
      "Put several pictures into one: side by side, stacked or as a grid. Free.",
    aiDescription:
      "Combine 2 to 12 images into one image, in the order given: side by side (layout horizontal, default), stacked (vertical) or in rows and columns (grid, optional columns). Images are scaled to the same height (horizontal, grid) or width (vertical) of the smallest one; nothing is cropped. Optional gap in pixels (0-400) and background as #rrggbb, #rrggbbaa or transparent (default #000000). format webp (default), jpeg or png. Pass imageUrls: the exact imageUrl values of images made here or uploaded by this user (or a public https link; other people's files are refused). No AI, free. The result works as one inputMediaUrl for generate_image. Returns imageUrl, width, height and imageCount. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    imageUrls: {
      label: "Images in order",
      description:
        "One image link per line, first image left or on top. Only your own images: files made or uploaded in your chats or the studio. A public https link works too.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Layout",
      description:
        "Side by side, stacked, or rows and columns. All images get the same height (or width when stacked).",
      options: {
        horizontal: "Side by side",
        vertical: "Stacked",
        grid: "Grid",
      },
    },
    columns: {
      label: "Grid columns",
      description:
        "Images per row in a grid. Empty: as square as possible (4 images = 2 x 2).",
    },
    gap: {
      label: "Gap (px)",
      description: "Space between the images, 0 to 400 pixels.",
    },
    background: {
      label: "Background",
      description:
        "Use #rgb, #rrggbb, #rrggbbaa or transparent for gaps and empty grid cells.",
      placeholder: "#000000",
    },
    format: {
      label: "File format",
      description:
        "PNG keeps every pixel. WebP files are much smaller. JPEG opens everywhere.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Combine images",
      loadingText: "Combining...",
    },
    response: {
      imageUrl: "Combined image",
      width: "Width in pixels",
      height: "Height in pixels",
      imageCount: "Images combined",
    },
    errors: {
      validation_failed: {
        title: "Check your images",
        description:
          "Give between 2 and 12 image links and a valid layout, gap and background.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to combine images.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Image not found",
        description: "One of the images does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while combining the images.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The images could not be combined.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      imageUnavailable:
        "Image {{position}} could not be opened. Use the exact imageUrl of an image you made or uploaded here.",
      notAnImage:
        "Image {{position}} is not a PNG, JPEG, WebP, GIF or AVIF image, or it has more than {{megapixels}} megapixels.",
      fileTooLarge: "Image {{position}} is larger than {{limit}} MB.",
      tooLarge:
        "With this gap the combined image gets too large. Use a smaller gap or fewer images.",
      combineFailed: "The images could not be combined. Try again.",
      storeFailed: "The combined image could not be saved. Try again.",
    },
    success: {
      title: "Images combined",
      description: "Your images are now one file.",
    },
  },
  widget: {
    images: "{{count}} images",
    size: "{{width}} x {{height}} px",
    free: "Free",
    download: "Download",
    open: "Open full size",
    combining: "Combining your images...",
  },
};
