export const translations = {
  title: "Corrected invoice arrived",
  description:
    "Enter the supplier's corrected invoice. The VAT then goes back in the right month.",
  billId: "Bill",
  documentNumber: "Number of the corrected invoice",
  documentNumberPlaceholder: "As printed on the document",
  receivedOn: "Arrived on",
  amount: "VAT that goes back",
  bookedOn: "Booked on",
  submit: "Book the correction",
  back: "Back",
  openBill: "Open bill",
  success: {
    title: "VAT correction booked",
    description: "It counts in the VAT return of the month it was booked in.",
  },
  waiting: {
    title: "Corrected invoice still missing",
    text: "The supplier's discount lowers the VAT you deducted. {{amount}} goes back in the month the supplier's corrected invoice arrives, or on {{date}} if it does not.",
  },
  booked: {
    withDocument:
      "{{amount}} of VAT went back on {{date}}, with corrected invoice {{number}}.",
    withoutDocument:
      "{{amount}} of VAT went back on {{date}}. No corrected invoice had arrived by then.",
  },
  nothingWaiting: "No VAT correction is waiting on this bill.",
  invalidDay: "Choose a day from the payment on {{date}} through today.",
  closedPeriod:
    "The VAT belongs to {{date}}, but that period is closed. Reopen it, then book the correction again.",
  overdue: {
    title: "Book overdue VAT corrections",
    description:
      "Books the VAT of discounts and write-offs whose corrected invoice did not arrive in time.",
    booked: "Corrections booked",
    blocked: "Held back by a closed period",
  },
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    validation: {
      title: "Validation error",
      description: "Enter the number and the day the document arrived",
    },
    server: {
      title: "Server error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown error",
      description: "An unknown error occurred",
    },
    network: {
      title: "Network error",
      description: "Network error occurred",
    },
    forbidden: {
      title: "Forbidden",
      description: "You need the accountant role to book VAT corrections",
    },
    notFound: {
      title: "Not found",
      description: "Bill not found",
    },
    conflict: {
      title: "Conflict",
      description: "No VAT correction is waiting on this bill",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "There are unsaved changes",
    },
  },
  tags: {
    payment: "payment",
    bill: "bill",
  },
};
