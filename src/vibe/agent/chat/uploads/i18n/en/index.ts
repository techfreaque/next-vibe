export const translations = {
  category: "AI",
  tags: {
    uploads: "Uploads",
  },
  start: {
    title: "Start large upload",
    description:
      "Start uploading a video or audio file that is too big for one message.",
    container: {
      title: "Start large upload",
      description:
        "Start uploading a video or audio file that is too big for one message.",
    },
    threadId: {
      label: "Thread ID",
      description: "Chat the file is uploaded for.",
    },
    rootFolderId: {
      label: "Root folder",
      description:
        "Folder of the chat. Incognito uploads belong to this browser.",
    },
    filename: {
      label: "File name",
      description: "Name of the file as picked.",
    },
    mimeType: {
      label: "File type",
      description: "MIME type of the file.",
      validation: "Only video and audio files use the large upload.",
    },
    size: {
      label: "Size in bytes",
      description: "Exact size of the file.",
      validation: "File is larger than the upload limit.",
    },
    response: {
      uploadToken: "Upload token",
      partSize: "Bytes per part",
      partCount: "Number of parts",
    },
    success: {
      title: "Upload started",
      description: "Send the parts next.",
    },
    errors: {
      validation: {
        title: "Invalid upload",
        description: "Check the file and try again.",
      },
      network: {
        title: "Connection lost",
        description: "The upload was interrupted. Try again.",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in or reload the page, then try again.",
      },
      forbidden: {
        title: "Not allowed",
        description: "This upload belongs to someone else.",
      },
      notFound: {
        title: "Upload not found",
        description: "Start the upload again.",
      },
      server: {
        title: "Upload failed",
        description: "Storage did not accept the file. Try again.",
      },
      unknown: {
        title: "Upload failed",
        description: "Something went wrong. Try again.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Finish or cancel the upload first.",
      },
      conflict: {
        title: "Upload conflict",
        description: "This upload already finished. Start a new one.",
      },
    },
  },
  part: {
    title: "Upload part",
    description: "Store one part of a large upload.",
    container: {
      title: "Upload part",
      description: "Store one part of a large upload.",
    },
    uploadToken: {
      label: "Upload token",
      description: "Signed token from the start step.",
    },
    partNumber: {
      label: "Part number",
      description: "Position of this part, starting at 1.",
    },
    chunk: {
      label: "Part data",
      description: "The bytes of this part.",
      validation: "Part is empty or bigger than the part size.",
    },
    response: {
      etag: "Part checksum",
    },
    success: {
      title: "Part stored",
      description: "Part saved.",
    },
    errors: {
      validation: {
        title: "Invalid upload",
        description: "Check the file and try again.",
      },
      network: {
        title: "Connection lost",
        description: "The upload was interrupted. Try again.",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in or reload the page, then try again.",
      },
      forbidden: {
        title: "Not allowed",
        description: "This upload belongs to someone else.",
      },
      notFound: {
        title: "Upload not found",
        description: "Start the upload again.",
      },
      server: {
        title: "Upload failed",
        description: "Storage did not accept the file. Try again.",
      },
      unknown: {
        title: "Upload failed",
        description: "Something went wrong. Try again.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Finish or cancel the upload first.",
      },
      conflict: {
        title: "Upload conflict",
        description: "This upload already finished. Start a new one.",
      },
    },
  },
  complete: {
    title: "Finish large upload",
    description: "Join the parts into one stored file.",
    container: {
      title: "Finish large upload",
      description: "Join the parts into one stored file.",
    },
    uploadToken: {
      label: "Upload token",
      description: "Signed token from the start step.",
    },
    parts: {
      label: "Parts",
      description: "Every part number with the checksum it returned.",
    },
    response: {
      fileUrl: "File link",
      fileId: "File ID",
      filename: "File name",
      mimeType: "File type",
      size: "Size in bytes",
    },
    success: {
      title: "Upload finished",
      description: "The file is ready to attach.",
    },
    errors: {
      validation: {
        title: "Invalid upload",
        description: "Check the file and try again.",
      },
      network: {
        title: "Connection lost",
        description: "The upload was interrupted. Try again.",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in or reload the page, then try again.",
      },
      forbidden: {
        title: "Not allowed",
        description: "This upload belongs to someone else.",
      },
      notFound: {
        title: "Upload not found",
        description: "Start the upload again.",
      },
      server: {
        title: "Upload failed",
        description: "Storage did not accept the file. Try again.",
      },
      unknown: {
        title: "Upload failed",
        description: "Something went wrong. Try again.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Finish or cancel the upload first.",
      },
      conflict: {
        title: "Upload conflict",
        description: "This upload already finished. Start a new one.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "File type {{fileType}} cannot be attached.",
    storageFailed: "Storage did not accept the file. Try again.",
    partMismatch:
      "A part of the file arrived with the wrong size. Send the file again.",
    partsIncomplete: "Not every part of the file arrived. Send the file again.",
    sessionExpired: "This upload expired. Send the file again.",
    sessionInvalid: "This upload is not valid. Send the file again.",
    uploadInterrupted:
      "The file upload did not finish. Check your connection and send again.",
  },
};
