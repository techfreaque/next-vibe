export const translations = {
  category: "Estimates",
  tags: {
    payment: "payment",
    estimate: "estimate",
  },
  post: {
    title: "Accept quote",
    titleShort: "Accept quote",
    description: "Accept the quote with your full name. This places the order.",
    response: {
      status: "Status",
      acceptedName: "Accepted by",
      acceptedAt: "Accepted on",
      orderNumber: "Order number",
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
      declined: "This quote was declined and can no longer be accepted.",
      expired: "This quote has expired and can no longer be accepted.",
    },
    success: {
      title: "Quote accepted",
      description: "Thank you. Your order is confirmed.",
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
  name: {
    label: "Your full name",
    description: "Typed as your signature on this quote",
    placeholder: "Jane Doe",
  },
  confirmTerms: {
    label: "I accept the quote and its terms",
    description: "Accepting places a binding order at the prices shown",
  },
  widget: {
    intro:
      "Type your full name as your signature. Accepting places a binding order at the prices shown.",
    submit: "Accept and order",
    cancel: "Back",
    doneTitle: "Quote accepted",
    doneBy: "Accepted by {{name}} on {{date}}. Thank you.",
    doneDescription: "Thank you. Your order is confirmed.",
    orderNumber: "Order number: {{number}}",
  },
};
