export const translations = {
  title: "Recover a media job",
  action: "Recover",
  description:
    "Fetches a video, song or sound the provider finished after we stopped waiting, adds it to the owner's Studio history and marks it free.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "Studio generation ID",
      description: "The ID of the failed or stuck Studio generation.",
    },
    recovered: { label: "Recovered" },
    url: { label: "Stored file" },
    bytes: { label: "Size" },
    attempts: { label: "Provider answers" },
  },
  states: {
    ready: "finished, recovered",
    running: "still running",
    failed: "failed at the provider",
    noRetriever: "no retrieve API wired",
  },
  result: {
    yes: "Yes",
    no: "No",
    noRoutes: "This model has no provider route in the catalog.",
  },
  success: {
    title: "Provider checked",
    description: "The provider's answer for this job is listed below.",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in with an admin account.",
    },
    forbidden: {
      title: "Admins only",
      description: "Only admins can recover media jobs.",
    },
    server: {
      title: "Recovery failed",
      description: "Check the server logs for the cause.",
    },
    unknown: {
      title: "Recovery failed",
      description: "Check the server logs for the cause.",
    },
    validation: {
      title: "Invalid ID",
      description: "Enter the UUID of a Studio generation.",
    },
    notFound: {
      title: "Generation not found",
      description: "No Studio generation has this ID.",
    },
    conflict: {
      title: "Already completed",
      description: "This generation already has its file.",
    },
    network: {
      title: "Network error",
      description: "The request did not reach the server. Try again.",
    },
    unsaved: {
      title: "Unsaved changes",
      description: "Submit or discard the form first.",
    },
    alreadyCompleted: {
      description: "This generation is already completed.",
    },
    noProviderJob: {
      description:
        "This generation has no provider job ID, so the provider cannot be asked for it.",
    },
    unsupportedKind: {
      description: "Only video, music and sound generations can be recovered.",
    },
  },
};
