export const translations = {
  tags: {
    support: "Support",
  },
  fields: {
    owner: {
      label: "Owner",
      description: "User ID or lead ID the file belongs to.",
    },
    file: {
      label: "File",
      description: "File reference from the list: folder/name.",
    },
  },
  get: {
    title: "Find a user's generated files",
    titleShort: "User files",
    description:
      "Lists the stored images, videos and audio of one user or guest: time, model, size and charge. No prompts, no previews. For users who paid but can't reach their file.",
    fields: {
      owner: {
        label: "User, guest or charge",
        description:
          "User ID, email, lead ID, generation ID or ledger charge ID.",
      },
      page: "Page",
      lookup: "Found by",
      userId: "User ID",
      leadId: "Lead ID",
      sharedLeads: "Shared browsers",
      createdAt: "Created",
      kind: "Type",
      size: "Size",
      model: "Model",
      credits: "Credits",
      hidden: "Not listed",
    },
    success: {
      title: "Files found",
      description: "The owner's stored files are listed below.",
    },
  },
  post: {
    title: "Create a link to a user's file",
    titleShort: "File link",
    description:
      "Creates a download link to one stored file, valid for 7 days, to send to its owner. Every link is logged with admin, owner and file.",
    fields: {
      url: "Download link",
      expiresAt: "Valid until",
    },
    success: {
      title: "Link created",
      description:
        "Send it only to the owner. Anyone with the link can open the file.",
    },
  },
  widget: {
    search: "Find files",
    previous: "Previous",
    next: "Next",
    pageOf: "Page {{page}} of {{count}}",
    empty: {
      title: "No generated files",
      message:
        "Nothing is stored for this owner or charge. Older files may not turn up by charge: search by user or lead ID.",
    },
    sharedHint:
      "Several accounts signed in on these browsers, so their files are not listed here. Search the lead ID or the charge itself:",
    hidden: "{{count}} uploaded or deleted files on this page are not listed.",
    createLink: "Create 7-day link",
    copy: "Copy link",
    copied: "Copied",
    copyFailed: "Copy failed. Select the link and copy it by hand.",
    validUntil: "Valid until {{date}}",
    byTime: "matched by time",
    credits: "{{credits}} credits",
    unknownModel: "Model unknown",
    privacy: "Metadata only. What users create stays private.",
    allFiles: "All files of this owner",
    lookup: {
      user: "User",
      lead: "Guest or browser",
      generation: "Generation",
      charge: "Charge",
    },
    kind: {
      image: "Image",
      video: "Video",
      audio: "Audio",
      other: "Other",
    },
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in with an admin account.",
    },
    forbidden: {
      title: "Admins only",
      description: "Only admins can look up files and create links.",
    },
    server: {
      title: "Lookup failed",
      description: "Check the server logs for the cause.",
    },
    unknown: {
      title: "Something went wrong",
      description: "Check the server logs for the cause.",
    },
    validation: {
      title: "Check your input",
      description:
        "Enter a user, lead, generation or charge ID, or an email address.",
    },
    notFound: {
      title: "Owner not found",
      description: "No user, lead, generation or charge matches this.",
    },
    conflict: {
      title: "File changed",
      description: "Search again to see the current files.",
    },
    network: {
      title: "Network error",
      description: "The request did not reach the server. Try again.",
    },
    unsaved: {
      title: "Unsaved changes",
      description: "Submit or discard the form first.",
    },
    fileNotFound:
      "This generated file is not in storage. It may have been deleted.",
    ownerMismatch:
      "This file does not belong to this owner. No link was created.",
  },
};
