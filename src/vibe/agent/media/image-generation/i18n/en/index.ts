// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/en";

export const translations = {
  tags: {
    image: "Image",
    generation: "Generation",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "Try with an uncensored model",
      running: "Generating with {{model}}...",
      usedModel: "Model used: {{model}}",
      cancel: "Cancel",
    },
    title: "Generate Image",
    titleShort: "Generate Image",
    dynamicTitle: "Image: {{prompt}}",
    description:
      "Generate a new image from a prompt or edit one supplied image with a compatible model, and use crop_image for cropping uploads.",
    form: {
      title: "Image Generation",
      description: "Enter a prompt to generate an image",
    },
    prompt: {
      label: "Prompt",
      description: "Describe the image you want to generate",
      placeholder: "A sunset over a mountain lake, photorealistic...",
    },
    model: {
      label: "Model",
      description:
        "Image generation model id. Leave blank for user default. Use the models tool (modelType=image) to browse available models.",
    },
    approxCost: "~credits",
    size: {
      label: "Size",
      description: "Select output image dimensions",
      square1024: "Square (1024×1024)",
      landscape1792: "Landscape (1792×1024)",
      portrait1792: "Portrait (1024×1792)",
    },
    quality: {
      label: "Quality",
      description: "Select output image quality",
      standard: "Standard",
      hd: "HD",
    },
    aspectRatio: {
      label: "Aspect Ratio",
      description:
        "Output aspect ratio: 16:9 or 21:9 landscape, 9:16 portrait, 4:3, 3:4, 3:2, 2:3, 1:1. Leave blank for the user's saved Studio default; \"auto\" sends no ratio and the model picks its own shape. Each model gets the closest ratio it supports; the result reports the real width, height and ratio, so describe the image by those, never by what you asked for. Qwen Edit ignores it when editing a reference image and keeps the reference's shape, so leave it blank there.",
    },
    inputMediaUrl: {
      label: "Reference Image URL",
      description:
        "Optional direct image file URL (PNG, JPEG, WebP, or GIF), chat attachment path, or Cortex upload path for editing or restyling an existing image. Pass a direct image file, not a web page link. Copy the full URL or path verbatim: a bare file name alone is not a link. Leave blank for text-to-image generation and never invent a placeholder URL. Only works with models that support image input.",
      placeholder: "https://example.com/image.jpg",
    },
    download: "Download",
    slowProvider:
      "{{vendor}} is slower than usual right now. Your image is still in their queue and shows up here as soon as it is done.",
    dimensionSeparator: "×",
    backButton: {
      label: "Back",
    },
    format: {
      label: "Format",
      square: "Square",
      landscape: "Landscape",
      portrait: "Portrait",
      wide: "Wide",
    },
    moreOptions: "More options",
    availableBalance: "Balance: {{count}} credits",
    enterPromptReason: "Enter a prompt to generate an image.",
    submitButton: {
      text: "Generate image",
      label: "Generate image",
      withCost: "Generate image · {{cost}}",
      loadingText: "Generating...",
    },
    response: {
      imageUrl: "Generated image URL",
      creditCost: "Credits used",
      jobId: "Async job ID",
      width: "Width (px)",
      height: "Height (px)",
      outputAspectRatio: "Aspect ratio",
      slowProvider: "Slow provider",
    },
    errors: {
      unknownModelId:
        "Unknown image model ID. Call models with modelType=image and copy the exact id field of the chosen model into model. For an edit, add inputType=image to list only models that take a picture. If no compatible model has been chosen for the edit, ask the user to choose before retrying.",
      closestModelIds: "Closest ids: {{ids}}.",
      promptTooLong:
        "{{model}} takes prompts up to {{limit}} characters. Yours has {{length}}. Shorten it or pick a model with a higher limit.",
      venicePromptTooLong:
        "Shorten the Venice image prompt to {{limit}} characters or fewer. It currently has {{length}}.",
      referenceAspectRatio:
        "The reference image is a {{shape}} strip ({{width}}×{{height}} px). {{model}} only takes images between {{min}} and {{max}}. Crop it or pick a less extreme image.",
      referenceTooSmall:
        "The reference image is only {{width}}×{{height}} px. {{model}} needs at least {{minSide}} px per side. Use a larger image.",
      referenceTooFewPixels:
        "The reference image is only {{width}}×{{height}} px. {{model}} needs at least {{minPixels}} pixels in total. Use a larger image.",
      referenceTooLarge:
        "The reference image has {{width}}×{{height}} px, more than the {{maxMegapixels}} megapixels {{model}} accepts. Scale it down or use a smaller image.",
      providerRejectedInput:
        "The image provider rejected one of this request's inputs as invalid (HTTP {{status}}). Nothing was charged. Try another reference image or pick another model.",
      referenceNotImage:
        "The link on {{host}} opens a web page, not an image file. Use a direct image link (right-click the picture, copy image address) or upload the image.",
      referenceUnreachable:
        "The image link on {{host}} does not load (HTTP {{status}}). Check the link or upload the image instead. You were not charged.",
      referenceUnavailable:
        "The reference image is not available. It was deleted, or it belongs to a chat you cannot open. Use an image from this chat or upload it again.",
      referenceFileTooLarge:
        "The reference image is {{sizeMb}} MB. {{model}}, the provider of this model, accepts reference files up to {{maxMb}} MB. Nothing was charged. Save it as JPEG or use a smaller image.",
      referenceUnreadable:
        "{{model}} could not read this reference image. Nothing was charged. Save it as PNG or JPEG and upload it again, or pick another model.",
      validation_failed: {
        title: "Validation Error",
        description: "Please check your prompt and settings",
      },
      network_error: {
        title: "Network Error",
        description: "Failed to connect to image generation service",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Please sign in to generate images",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to use this feature",
      },
      not_found: {
        title: "Not Found",
        description: "The requested model was not found",
      },
      server_error: {
        title: "Server Error",
        description: "An unexpected error occurred during image generation",
      },
      unknown_error: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      unsaved_changes: {
        title: "Unsaved Changes",
        description: "Please save your changes before generating",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred during image generation",
      },
      notAnImageModel:
        "The selected model does not support image generation. Please select an image model.",
      notConfigured:
        "{{label}} is not configured. Add {{envKey}} to your .env file. Get your key at {{url}}",
      providerUnavailable:
        "{{label}} is unavailable right now. Pick another model at {{url}}",
      insufficientCredits:
        "Insufficient credits. Balance: {{balance}}, required: {{minimum}}",
      balanceCheckFailed: "Failed to check your credit balance",
      unsupportedSize:
        "Model {{model}} does not support size {{size}}. Supported sizes: {{supported}}",
      unsupportedQuality:
        "Model {{model}} does not support quality {{quality}}. Supported qualities: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} does not support aspect ratio {{aspectRatio}}. Supported ratios: {{supported}}",
      modelNoReferenceImage:
        "{{model}} does not accept a reference image. Choose which model to use for your image: {{models}}.",
      noImageReferenceModel:
        "{{model}} does not accept a reference image. No available model can use a reference image here.",
      referenceEditPrice: "{{credits}} credits at default settings",
      referenceEditEstimate: "about {{credits}} credits, based on token use",
      generationFailed: "Image generation failed",
      generationFailedWithReason: "Image generation failed: {{error}}",
      contentRejected:
        "The image provider's content filter refused this prompt: {{error}}. This model will refuse the same prompt again, so do not send it unchanged. A reference file sent with it can also be the reason, and then a new prompt alone does not help. Models with looser content rules: {{models}}. Offer one to the user or rephrase the prompt. You were not charged.",
      contentRejectedNoAlternative:
        "The image provider's content filter refused this prompt: {{error}}. This model will refuse the same prompt again, so do not send it unchanged. A reference file sent with it can also be the reason, and then a new prompt alone does not help. Rephrase the prompt once. After a second refusal, change the reference file or the model instead of trying again. You were not charged.",
      providerPromptRejected:
        "The image provider rejected this prompt. Try a different prompt or model. No credits were charged.",
      modelRefusedWithAlternatives:
        "{{model}} refused this request under its content policy. No credits were charged. Uncensored models that can handle it: {{models}}.",
      modelRefused:
        "{{model}} refused this request under its content policy. Try a different prompt or model. No credits were charged.",
      providerUsagePolicyRestricted:
        "The image provider restricted access to this model under its usage policy. No credits were charged.",
      providerRequestBlocked:
        "The image provider is blocking requests from your account until {{until}}. That block comes from the provider, not from us. Pick another image model until then. No credits were charged.",
      providerAccountUnavailable:
        "This model is unavailable right now because of an issue on our side. Pick another model or try again later. You were not charged.",
      providerOutage:
        "The image provider is down or overloaded right now: {{error}}. This is an outage, not a refusal. Try again in a minute or pick another model. You were not charged.",
      providerError: "Image provider error: {{error}}",
      noImageUrl: "No image URL returned from provider",
      noImageGenerated:
        "The model returned no image. This usually means the prompt was refused (for example weapons, real people, or copyrighted characters) or the request is not supported by this model. Try rephrasing the prompt, or pick a different image model. Note: reference images are not used by text-to-image models like this one. You were not charged for this attempt.",
      blankImage:
        "The model returned an all-black image, so it was discarded. You were not charged. Try again, or pick a different image model.",
      blankImageEdit:
        "{{model}} returned an all-black image, so it was discarded. You were not charged. Repeating the same edit can come back black again. These models edit pictures through another provider: {{models}}. Pick one of them or change the instruction.",
      creditsFailed: "Failed to deduct credits for image generation",
      apiKeyNotConfigured: "API key not configured",
      externalServiceError: "External service error: {{message}}",
      requestAborted: "Request was aborted",
      requestTimedOut: "Request timed out waiting for image generation",
      requestFailed: "Request failed: {{message}}",
      pollFailed: "Poll request failed with status {{status}}",
      nonJsonResponse:
        "Provider returned a non-JSON response (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Image Generated",
      description: "Your image has been generated successfully",
    },
  },
  models: modelTranslations,
};
