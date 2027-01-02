export const translations = {
  lineShape: {
    positionNumber: "Position",
    section: "Section",
    unit: "Unit",
  },
  category: "Quotes",
  tags: {
    payment: "payment",
    estimate: "quote",
  },
  get: {
    title: "Your quote",
    titleShort: "Quote",
    description: "Read the quote and accept or decline it online",
    response: {
      id: "Quote ID",
      estimateNumber: "Quote number",
      status: "Status",
      canRespond: "Open for your answer",
      companyName: "From",
      companyEmail: "Contact email",
      customerName: "Prepared for",
      title: "Subject",
      currency: "Currency",
      validUntil: "Valid until",
      sentAt: "Sent on",
      notes: "Notes",
      terms: "Terms",
      subtotal: "Net amount",
      taxAmount: "Tax",
      total: "Total",
      acceptedName: "Accepted by",
      acceptedAt: "Accepted on",
      declineReason: "Reason for declining",
      declinedAt: "Declined on",
      lineId: "Line ID",
      lineDescription: "Description",
      quantity: "Qty",
      unitPrice: "Unit price",
      taxRate: "Tax rate",
      lineTotal: "Amount",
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
    },
    success: {
      title: "Quote",
      description: "Your quote",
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
  widget: {
    submit: "Open quote",
    quote: "Quote",
    preparedFor: "Prepared for",
    respondHint:
      "Accept the quote to place the order, or decline it and tell us why.",
    accept: "Accept quote",
    decline: "Decline",
    accepted: "You accepted this quote.",
    acceptedBy: "Accepted by {{name}} on {{date}}.",
    declined: "You declined this quote.",
    declinedOn: "Declined on {{date}}.",
    expired: "This quote has expired.",
    expiredContact: "Need a new one? Write to {{email}}.",
  },
};
