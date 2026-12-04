export const translations = {
  tag: "API access",
  enums: {
    unlockSource: {
      noCardPayment: "No card payment",
      waitingPeriod: "Waiting period over",
      verified: "ID checked",
      admin: "Admin account",
      locked: "Limited",
    },
    verificationStatus: {
      pending: "Waiting for review",
      approved: "Approved",
      rejected: "Rejected",
    },
    documentType: {
      passport: "Passport",
      idCard: "ID card",
      drivingLicence: "Driving licence",
    },
    rejectReason: {
      nameMismatch: "the name does not match the name on the card payment",
      unreadable: "the photo is too blurry or cut off to read",
      notAnId: "the file is not a passport, ID card or driving licence",
      expired: "the document has expired",
      other: "we could not confirm it from this photo",
    },
    decision: {
      approve: "Approve",
      reject: "Reject",
    },
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Sign in to see or unlock your API access.",
    },
    server: {
      title: "Something broke on our side",
      description: "We could not finish this. Try again in a minute.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Your account cannot do this.",
    },
    notFound: {
      title: "Not found",
      description: "We could not find this account or ID check.",
    },
    conflict: {
      title: "Not possible right now",
      description:
        "This conflicts with the current state. Reload and try again.",
    },
    unsaved: {
      title: "Unsaved changes",
      description: "Send or discard your changes first.",
    },
  },
  status: {
    title: "API unlock",
    titleShort: "API unlock",
    description:
      "Why your API use is limited, when it unlocks, and how to unlock it right away with an ID check.",
    response: {
      status: "Unlock status",
    },
    success: {
      title: "Status loaded",
      description: "Your API unlock status is up to date.",
    },
    widget: {
      lockedTitle: "Your API use is limited for now",
      why: "Stolen cards get used to drain AI credits through the API, and every chargeback costs us a fee on top. So credits paid by card unlock the full API {{days}} days after your first card payment, or right away once we have checked your ID.",
      meanwhile:
        "Your credits work in the chat as usual. The API can bill up to {{cap}} credits a day, enough to test your integration.",
      usedToday: "API credits used today: {{spent}} of {{cap}}",
      resets: "The daily allowance resets at midnight UTC.",
      trusted:
        "Plus {{credits}} credits from crypto payments or gifts that the API can use in full.",
      unlocksAt: "Unlocks on its own in {{remaining}}, on {{date}}.",
      remainingDays: "{{count}} days",
      remainingHours: "{{count}} hours",
      verifyOnly:
        "Because of a refund, a dispute or a rejected ID check, this account unlocks only with an approved ID check.",
      pending:
        "ID check sent on {{date}}. A person on our team reviews it, usually within one working day. We email you the result.",
      rejected:
        "Your last ID check was rejected: {{reason}}. You can send a new one.",
      verifyCta: "Unlock now with an ID check",
      unlockedTitle: "Full API access",
      source: {
        noCardPayment:
          "No card payment on this account, so there is nothing to unlock.",
        waitingPeriod:
          "Unlocked: your first card payment is more than {{days}} days old.",
        verified: "Unlocked by your approved ID check.",
        admin: "Admin account: never limited.",
      },
      loading: "Loading your API status...",
    },
  },
  submit: {
    title: "Unlock the API with an ID check",
    titleShort: "ID check",
    description:
      "Send a photo of your passport, ID card or driving licence. We compare the name with the name on your card payment and unlock the API.",
    intro:
      "Send a photo of your passport, ID card or driving licence. We compare the name with the name on your card payment. If they match, the full API unlocks right away.",
    privacy: {
      title: "What happens with your photo",
      manual:
        "A person on our team checks it by hand. No automated face matching, no outside ID service.",
      noStorage:
        "The photo is never saved in our app or database. It exists only in our review mailbox until we decide.",
      deletion:
        "We delete it the moment we decide, approved or not. We keep only the decision and its date.",
      redact:
        "You may black out the document number. We only need your name and your photo to be readable.",
    },
    fields: {
      documentType: {
        label: "Document",
        description: "Which document is in the photo.",
      },
      document: {
        label: "Photo of the document",
        description:
          "JPG, PNG, WebP, HEIC or PDF, up to 8 MB. The side with your name and photo.",
        validation: {
          required: "Add a photo of your document.",
          tooLarge: "The file is larger than 8 MB.",
        },
      },
      selfie: {
        label: "Selfie holding the document (optional)",
        description:
          "Speeds up the check. On a phone you can take it with the camera right here.",
      },
      consent: {
        label:
          "I agree that unbottled.ai checks this document to unlock my API access and deletes it after the decision.",
        description: "Required. Without it we cannot look at the document.",
        validation: {
          required: "Tick the box so we may check the document.",
        },
      },
    },
    response: {
      verificationId: "ID check",
      status: "Status",
    },
    backButton: "Back",
    submitButton: {
      label: "Send for review",
      loading: "Sending...",
    },
    success: {
      title: "ID check sent",
      description:
        "A person on our team reviews it, usually within one working day. We email you the result.",
    },
    done: "Got it. We check it by hand, usually within one working day, and email you the result. Your photo is deleted as soon as we decide.",
    errors: {
      alreadyUnlocked:
        "Your API access is already unlocked. No ID check needed.",
      alreadyPending:
        "You already sent an ID check. Wait for the result before you send another.",
      badDocument:
        "We could not read this file. Send a JPG, PNG, WebP, HEIC or PDF up to 8 MB.",
      badSelfie:
        "We could not read the selfie. Send a JPG, PNG, WebP or HEIC up to 8 MB.",
      mailFailed:
        "We could not pass your ID check on for review. Nothing was kept. Try again in a few minutes.",
    },
  },
  review: {
    list: {
      title: "ID checks to review",
      titleShort: "ID checks",
      description:
        "ID checks from card buyers who want the full API before the waiting period ends. The images are in the review mail.",
      response: {
        pending: "Waiting for a decision",
      },
      success: {
        title: "List loaded",
        description: "These ID checks wait for a decision.",
      },
      widget: {
        empty: "No ID checks waiting.",
        submitted: "Sent {{date}}",
        selfie: "selfie attached",
        sameDocument: "{{count}} other account(s) sent this exact file",
        approve: "Approve",
        reject: "Reject",
      },
    },
    decide: {
      title: "Decide an ID check",
      titleShort: "Decide",
      description:
        "Approve or reject an ID check. Deleting the review mail with the images happens right after.",
      fields: {
        verificationId: {
          label: "ID check",
          description: "The id from the review mail subject.",
        },
        decision: {
          label: "Decision",
          description: "Approve unlocks the API at once.",
        },
        rejectReason: {
          label: "Reason (for a rejection)",
          description: "Shown to the user in the result email.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Decided at",
        documentDeleted: "Review mail deleted",
      },
      backButton: "Back",
      submitButton: {
        label: "Save decision",
        loading: "Saving...",
      },
      success: {
        title: "Decision saved",
        description: "The user gets an email with the result.",
      },
      widget: {
        deleted: "The review mail with the images is deleted.",
        notDeleted:
          "The review mail could not be deleted. Delete it from the mailbox by hand now.",
      },
      errors: {
        reasonRequired: "Pick a reason for the rejection.",
        notPending: "This ID check does not exist or was already decided.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Your API access is unlocked",
      greeting: "Hi {{name}},",
      body: "we checked your ID. Your API access is unlocked: no daily limit anymore, your credits work on the API in full.",
    },
    rejected: {
      subject: "Your ID check did not go through",
      greeting: "Hi {{name}},",
      body: "we could not approve your ID check: {{reason}}.",
      next: "You can send a new photo on your API keys page. Your credits keep working in the chat, and the API keeps its daily allowance.",
    },
    deleted: "We deleted your document photo after this decision.",
    link: "Your API keys: {{url}}",
  },
};
