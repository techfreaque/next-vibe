export const translations = {
  tags: {
    image: "Image",
    crop: "Crop",
    ai: "AI",
  },
  post: {
    title: "Crop Image",
    titleShort: "Crop Image",
    dynamicTitle: "Crop to {{ratio}}",
    description:
      "Crop and resize an image without AI. Free. Pass inputMediaUrl: the exact imageUrl of an image made here or uploaded by this user (outside links are refused). Optional steps, applied in this order: 1) cut out a box with x, y (top-left corner, default 0), cropWidth and cropHeight in source pixels. 2) aspectRatio as W:H (e.g. 9:16) and/or targetWidth/targetHeight (up to 8192). fit decides how a new shape is reached: crop (default) cuts the edges evenly and keeps the centre, pad fits the whole image and fills the rest with background (#rrggbb, #rrggbbaa or transparent), stretch scales width and height apart. One target side alone keeps the shape. format webp (default) or png. Returns imageUrl, width, height, sourceWidth and sourceHeight. Copy the path character for character from an imageUrl or fileUrl you were shown; never type or rebuild a file id.",
    inputMediaUrl: {
      label: "Image",
      description:
        "Link to one of your images: made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Left (x)",
      description: "Pixels from the left edge to the crop box. Default 0.",
    },
    y: {
      label: "Top (y)",
      description: "Pixels from the top edge to the crop box. Default 0.",
    },
    cropWidth: {
      label: "Box width",
      description: "Width of the crop box in pixels of the original image.",
    },
    cropHeight: {
      label: "Box height",
      description: "Height of the crop box in pixels of the original image.",
    },
    aspectRatio: {
      label: "Aspect ratio",
      description: "New shape as width:height, for example 9:16 or 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Fit",
      description:
        "How the new shape is reached: cut the edges, add borders, or stretch.",
      options: {
        crop: "Cut edges (keep centre)",
        pad: "Add borders",
        stretch: "Stretch",
      },
    },
    targetWidth: {
      label: "Final width",
      description:
        "Exact width in pixels. Alone, the height follows the shape.",
    },
    targetHeight: {
      label: "Final height",
      description:
        "Exact height in pixels. Alone, the width follows the shape.",
    },
    background: {
      label: "Border colour",
      description:
        "Fills the borders when fit is pad: #rrggbb, #rrggbbaa or transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "File format",
      description: "PNG keeps every pixel. WebP files are much smaller.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Crop image",
      loadingText: "Cropping...",
    },
    response: {
      imageUrl: "Cropped image",
      width: "Width in pixels",
      height: "Height in pixels",
      sourceWidth: "Original width",
      sourceHeight: "Original height",
    },
    errors: {
      validation_failed: {
        title: "Check your input",
        description:
          "Add an image link. Sizes are whole pixels, the ratio looks like 9:16.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to crop images.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Image not found",
        description: "The image does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while cropping the image.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The image could not be cropped.",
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
        "The image could not be opened. Use the exact imageUrl of an image you made or uploaded here.",
      imageNotStoredHere:
        "The image could not be opened: no file with that id is stored in this chat. Your images stored here, newest first:\n{{files}}\nCopy one of these paths exactly.",
      notAnImage:
        "This file is not a PNG, JPEG, WebP, GIF or AVIF image, or it has more than {{megapixels}} megapixels.",
      fileTooLarge: "The image is larger than {{limit}} MB.",
      badRatio:
        "{{ratio}} is not an aspect ratio. Write it as width:height, for example 9:16.",
      boxIncomplete:
        "A crop box needs cropWidth and cropHeight (x and y default to 0).",
      boxOutside:
        "The crop box reaches past the image edge. The image is {{width}} x {{height}} pixels: x + cropWidth and y + cropHeight must stay inside.",
      ratioConflict:
        "targetWidth and targetHeight give a different shape than aspectRatio. Send one of them, or matching values.",
      tooLarge:
        "The result would be larger than {{limit}} pixels on a side. The image is {{width}} x {{height}} pixels.",
      cropFailed: "The image could not be cropped. Try again.",
      storeFailed: "The cropped image could not be saved. Try again.",
    },
    success: {
      title: "Image cropped",
      description: "Your cropped image is ready.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "from {{width}} x {{height}} px",
    free: "Free",
    download: "Download",
    open: "Open full size",
    cropping: "Cropping your image...",
  },
};
