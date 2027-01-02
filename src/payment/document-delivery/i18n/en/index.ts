export const translations = {
  tags: {
    payment: "payment",
    pdf: "pdf",
    email: "email",
  },
  pdf: {
    invoiceTitle: "Invoice PDF",
    invoiceDescription:
      "Download the branded PDF/A-3 invoice with legal fields, payment QR code and embedded ZUGFeRD XML.",
    estimateTitle: "Quote PDF",
    estimateDescription: "Download the branded PDF quote.",
    success: "PDF generated",
    downloadAction: "Download PDF",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 embedded",
    qrBadgeEpc: "EPC / GiroCode SEPA QR included",
    qrBadgePayBySquare: "PAY by square QR included",
    filename: "Filename",
    documentNumber: "Document number",
    paymentUrl: "Online payment link",
    qrSection: "Payment QR code",
    back: "Back",
  },
  deliver: {
    notSent: "Email not sent",
    retryAction: "Send again",
    checkOriginal:
      "We can’t confirm that the mail server accepted this email. Check the original submission before sending another copy.",
    retryUnavailable: "This email can’t be sent again right now.",
    logTitle: "Email delivery log",
    logDescription:
      "Review sent invoice emails and resend the PDF attachment through the platform mailer.",
    logSuccess: "Delivery log loaded",
    sendTitle: "Send invoice by email",
    sendCreditTitle: "Send credit note by email",
    sendCreditDescription:
      "The customer gets the credit note as a PDF attachment.",
    sendCreditSuccess: "Credit note sent",
    sendDescription: "The customer gets the invoice as a PDF attachment.",
    sendEInvoice:
      "The customer gets an e-invoice (ZUGFeRD): a PDF that their software can read too.",
    sendSuccess: "Email sent with PDF attachment",
    recipientEmail: "Recipient email",
    recipientName: "Recipient name",
    customMessage: "Personal message (optional)",
    isResend: "Resend",
    sendAction: "Send email with PDF",
    resendAction: "Resend PDF",
    emptyLog: "No emails sent yet",
    emptyLogHint: "Send the PDF above to record the delivery here.",
    sentAt: "Sent at",
    sender: "From",
    status: "Status",
    attachment: "Attachment",
    statusSent: "Sent",
    statusFailed: "Failed",
    resendBadge: "Resent",
    subjectInvoice: "Invoice {{number}} from {{company}}",
    subjectCreditNote: "Credit note {{number}} from {{company}}",
    subjectEstimate: "Quote {{number}} from {{company}}",
    bodyIntro: "Please find {{document}} attached as a PDF.",
    bodyPayOnline: "Pay online:",
    bodyViewLink: "View document:",
    theaBlocked: "ERP emails must use the platform hi@ mailer, never thea@.",
    mailerUnavailable:
      "Platform mailer is not configured. Check the default SMTP account.",
    providerIssued:
      "Stripe already issued the invoice for this payment ({{number}}). This record is for bookkeeping only and is not sent.",
    recipientNotCustomer:
      "{{email}} is not a contact of this customer. Documents go only to the email addresses saved for the customer.",
    dailyLimitReached:
      "Daily limit reached: your company has sent {{limit}} document emails today. Sending works again after midnight UTC.",
  },
  fields: {
    invoiceId: "Invoice",
    estimateId: "Quote",
    documentType: "Document type",
    pdfBase64: "PDF data",
    contentType: "Content type",
    hasZugferd: "ZUGFeRD embedded",
    eInvoice: "Sent as an e-invoice",
    qrKind: "QR format",
    qrSvg: "QR preview",
    deliveries: "Deliveries",
    deliveryId: "Delivery",
    messageId: "Message ID",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Provide a valid document and recipient email address.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access document PDFs and email delivery.",
    },
    forbidden: {
      title: "Access denied",
      description: "Your company role does not allow this action.",
    },
    notFound: {
      title: "Document not found",
      description:
        "The requested invoice, credit note or quote does not exist.",
    },
    server: {
      title: "Document delivery failed",
      description: "Could not generate the PDF or send the email. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your changes are still in this form.",
    },
    conflict: {
      title: "Document not ready",
      description: "Issue the document before sending it by email.",
    },
  },
};
