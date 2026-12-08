export const translations = {
  tags: {
    studio: "Media Studio",
    defaults: "Defaults",
  },

  get: {
    title: "Studio defaults",
    titleShort: "Studio defaults",
    description:
      "The model and format the image and video Studio start with. They also apply when a generate_image or generate_video call leaves a field out. A value set in the call always wins.",
    response: {
      image: "Image",
      video: "Video",
      model: "Model",
      aspectRatio: "Aspect ratio",
      size: "Size",
      quality: "Quality",
      duration: "Length in seconds",
      resolution: "Resolution",
    },
    success: {
      title: "Defaults loaded",
      description: "Your saved Studio defaults.",
    },
  },

  post: {
    title: "Save Studio defaults",
    titleShort: "Save defaults",
    description:
      "Saves the model and format one Studio tool starts with. Send the full set for that tool: a field you leave out has no default. A default the chosen model does not support is skipped, never forced.",
    fields: {
      kind: {
        label: "Tool",
        description: "image or video.",
        image: "Image",
        video: "Video",
      },
      model: {
        label: "Model",
        description:
          "Model id from the image or video catalog, e.g. qwen-edit. Empty = the usual pick.",
      },
      aspectRatio: {
        label: "Aspect ratio",
        description:
          'Default ratio, e.g. 9:16. "auto" = send no ratio, so the model decides (edit models keep the source image\'s shape).',
        auto: "Not set (model decides)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (video)",
      },
      size: {
        label: "Size",
        description: "Image only. For models that take a size preset.",
        square: "Square 1024",
        landscape: "Landscape 1792",
        portrait: "Portrait 1792",
      },
      quality: {
        label: "Quality",
        description: "Image only. For models with a quality setting.",
        standard: "Standard",
        hd: "HD",
      },
      duration: {
        label: "Length in seconds",
        description: "Video only, e.g. 5 or 10.",
      },
      resolution: {
        label: "Resolution",
        description: "Video only, e.g. 720p or 1080p.",
      },
    },
    submit: "Save defaults",
    success: {
      title: "Defaults saved",
      description: "The Studio starts with these from now on.",
    },
    errors: {
      wrongKind: "{{field}} does not apply to {{kind}} defaults.",
      unknownModel: "{{model}} is not in the {{kind}} model catalog.",
      ratio: "{{ratio}} is not available for images.",
    },
  },

  widget: {
    empty: "No defaults saved. The Studio opens with its usual picks.",
    notSet: "Not set",
    usual: "Usual pick",
    secondsValue: "{{seconds}} s",
    openStudio: "Open the {{kind}} Studio",
    loading: "Loading defaults…",
  },

  errors: {
    validation: {
      title: "Invalid defaults",
      description: "Check the tool, model and format, then try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to save Studio defaults.",
    },
    forbidden: {
      title: "No access",
      description: "You can only change your own defaults.",
    },
    notFound: {
      title: "Nothing saved",
      description: "No Studio defaults are saved yet.",
    },
    server: {
      title: "Could not save",
      description: "Your defaults could not be saved. Please try again.",
    },
    network: {
      title: "Connection lost",
      description: "Check your connection and try again.",
    },
    unknown: {
      title: "Something went wrong",
      description: "Please try again.",
    },
    conflict: {
      title: "Changed elsewhere",
      description:
        "Your defaults changed in another tab. Reload and try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
  },
};
