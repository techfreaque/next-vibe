export const translations = {
  meta: {
    category: "AI Models",
    title: "Which AI model for what? Task guide | {{appName}}",
    description:
      "Match your task to the right AI model on {{appName}}: animate a photo, edit an image, write uncensored fiction, roleplay, code or create audio, with live credit prices.",
    imageAlt: "Task-based AI model guide on {{appName}}",
    keywords:
      "which AI model to use, animate photo AI, image to video model, uncensored AI writing, AI coding model, {{appName}}",
  },
  breadcrumb: {
    models: "Models",
    guide: "Which model for what",
  },
  hero: {
    title: "Which model for what",
    subtitle:
      "Start from the task you want to finish, not a wall of model names. Every pick below comes from our live catalog with current credit prices and a direct link to run it.",
  },
  tip: {
    title: "How to compare models",
    body: "Hosted chat and self-hosted setups that call a remote provider use the provider's memory. Start with a lower-cost model on a representative task before spending more. If you run models locally, try versions that leave memory for your context, then use the same task to compare answer quality and speed.",
  },
  roles: {
    budget: "Lowest cost to test",
    flagship: "Higher quality",
    uncensored: "Uncensored",
    open: "Open weights",
    voice: "Voice",
  },
  actions: {
    tryModel: "Use this model",
    details: "Specs & price",
    browseAll: "Browse all {{count}} models",
    compareModels: "Compare models side by side",
  },
  tasks: {
    animatePhoto: {
      title: "Animate a photo into video",
      summary:
        "Upload a still photo as the start frame, describe the camera or subject motion and generate a short clip.",
      how: "Open Video Studio, attach your photo as the first frame and pick an image-to-video model below, or attach the photo in chat and ask the assistant to animate it.",
      cta: "Open Video Studio",
    },
    editImage: {
      title: "Edit or restyle an image",
      summary:
        "Change lighting, outfits, backgrounds or style on an existing picture while keeping the subject recognizable.",
      how: "Open Image Studio in Edit mode with a model that accepts image input, or attach your image in chat and describe the change.",
      cta: "Open Image Edit Studio",
    },
    uncensoredWriting: {
      title: "Write uncensored fiction & sensitive topics",
      summary:
        "Stories, satire, political debate and mature themes without mainstream refusal walls.",
      how: "Pick an uncensored or abliterated chat model below (one-time 18+ confirmation required for uncensored models).",
      cta: "Browse writing skills",
    },
    roleplay: {
      title: "Roleplay & custom characters",
      summary:
        "Stay in character across long threads with consistent tone, memory and optional uncensored models.",
      how: "Start directly with one of the roleplay models below, or pick a ready-made character on the Skills page.",
      cta: "Explore character skills",
    },
    coding: {
      title: "Code, debug & review",
      summary:
        "Generate patches, trace bugs, refactor modules and explain unfamiliar codebases.",
      how: "Use a fast model for quick edits and syntax questions, then switch to a flagship model for multi-file debugging.",
      cta: "See all chat models",
    },
    everydayResearch: {
      title: "Research, analysis & everyday questions",
      summary:
        "Summarize documents, compare options, draft emails and work through multi-step reasoning.",
      how: "Use a low-cost model for daily Q&A and drafts; step up to a reasoning model when accuracy matters more than speed.",
      cta: "See all chat models",
    },
    musicVoice: {
      title: "Generate music & spoken voice",
      summary:
        "Create original background tracks, songs or natural voiceovers from text.",
      how: "Open Music Studio or Speech Studio, preview the credit cost per clip and run directly from the browser.",
      cta: "Open Music Studio",
    },
  },
};
