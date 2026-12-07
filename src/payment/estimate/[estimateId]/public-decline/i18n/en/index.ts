export const translations = {
  category: "Estimates",
  tags: {
    payment: "payment",
    estimate: "estimate",
  },
  post: {
    title: "Decline quote",
    titleShort: "Decline quote",
    description: "Decline the quote and tell the seller why",
    response: {
      status: "Status",
      declineReason: "Reason",
      declinedAt: "Declined on",
    },
    errors: {
      unauthorized: {
        title: "Sign-in required",
        description: "This action needs a signed-in user",
      },
      validation: {
        title: "Check your input",
        description: "Some fields are missing or invalid",
      },
      server: {
        title: "Server error",
        description: "Something went wrong on our side. Try again in a minute",
      },
      unknown: {
        title: "Unknown error",
        description: "Something unexpected happened",
      },
      network: {
        title: "Connection problem",
        description: "Check your internet connection and try again",
      },
      forbidden: {
        title: "Link not valid",
        description:
          "This quote link is wrong or incomplete. Use the link from your email",
      },
      notFound: {
        title: "Quote not found",
        description: "This quote does not exist or was not sent yet",
      },
      conflict: {
        title: "Quote already answered",
        description: "This quote can no longer be changed",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have changes that are not saved",
      },
      accepted:
        "This quote was already accepted. Contact the seller to change the order.",
      expired: "This quote has expired. There is nothing left to decline.",
    },
    success: {
      title: "Quote declined",
      description: "Thanks for letting us know.",
    },
  },
  estimateId: {
    label: "Quote",
    description: "The quote this link opens",
  },
  token: {
    label: "Access code",
    description: "The code from the link in your quote email",
  },
  reason: {
    label: "Why are you declining?",
    description: "A short reason helps the seller send a better offer",
    placeholder: "Price is above our budget",
  },
  widget: {
    intro: "Tell the seller why. They see your answer right away.",
    submit: "Decline quote",
    cancel: "Back",
    doneTitle: "Quote declined",
    doneDescription: "Thanks for letting us know. The seller sees your reason.",
  },
};
