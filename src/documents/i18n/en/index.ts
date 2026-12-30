export const translations = {
  category: "Documents",
  tags: {
    documents: "Documents",
    attachments: "Attachments",
  },
  enums: {
    recordType: {
      company: "General company file",
      privateCompany: "Private company file",
      invoice: "Invoice",
      estimate: "Quote",
      bill: "Vendor bill",
      salesOrder: "Sales order",
      purchaseOrder: "Purchase order",
      journalEntry: "Journal entry",
      product: "Product",
      contact: "Contact",
      bankStatementLine: "Bank statement line",
      expenseReport: "Expense report",
      vendorCredit: "Supplier credit note",
    },
  },
  linkCustomer: {
    pick: "Choose a customer",
    search: "Find a customer by name",
    title: "Link to customer",
    description: "Choose the customer this file belongs to.",
    done: "{{filename}} is now attached to {{customerName}}.",
    conflict:
      "This file is already linked, or the customer already has the same file.",
    customerMissing: "Choose a customer from this company.",
  },
  filing: {
    copyAddress: "Copy file address",
    duplicateNext:
      "Pick a different file or go back to Documents and search for the filename above.",
    fileFormat: "File format",
    technicalDetails: "Technical details",
    formatCode: "Format code",
    checkValue: "File check value (SHA-256)",
    folder: "Folder",
    folderHelp: "Use an existing folder name or enter a new one.",
    withoutFolder: "No folder",
    inFolder: "In “{{folder}}”",
    save: "Save file",
    saved: "“{{filename}}” is saved.",
    back: "Back to documents",
    linkRecord: "Link to a customer or another record",
    extras: "Notes and keywords",
    share: "Copy link for a colleague",
    copied: "Link copied",
    shareAccess:
      "Colleagues who already have access to this file can open the address.",
    afterCopy:
      "Paste it into a message to a colleague who already has access to this file.",
    copyError: "Try copying the link again.",
    keepExtension: "Keep the original file extension.",
    open: "File details",
  },
  errors: {
    recordRequired: "Choose a record to attach the file to.",
    validation: {
      title: "Check the file details",
      description: "Some fields are missing or have the wrong format.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Sign in to work with company files.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "This file or record does not exist in the company.",
    },
    conflict: {
      title: "Already attached",
      description: "This exact file is already attached to the record.",
    },
    server: {
      title: "Could not save",
      description: "The server failed. Try again in a moment.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    unknown: {
      title: "Something failed",
      description: "An unexpected error happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Upload or discard the selected file first.",
    },
    tooLarge: "The file is larger than {{size}}.",
    badType:
      "Allowed: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT and ODS. The content must match the file extension.",
    invalidContent: "The file content could not be read.",
    duplicate: "This exact file is already attached as {{filename}}.",
    evidence:
      "This file is retained as accounting evidence and cannot be deleted. Upload a newer version instead.",
    recordClosed:
      "This expense report is posted, paid or cancelled and takes no new files.",
    deleteRole: "Only the uploader, an owner or an admin can delete this file.",
    includeDeleted: "Only owners and admins can see deleted files.",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company that owns the file.",
    },
    recordType: {
      label: "Record type",
      description: "What kind of record the file belongs to.",
    },
    recordId: {
      label: "Record",
      description: "Id of the invoice, order, entry, product or contact.",
    },
    filename: {
      label: "File name",
      description: "Name with extension, e.g. signed-order.pdf.",
    },
    mimeType: {
      label: "File type",
      description: "Mime type of the file, e.g. application/pdf.",
    },
    contentBase64: {
      label: "File",
      description: "The file content, base64 encoded. Max 10 MB.",
    },
    note: {
      label: "Note",
      description: "Optional: what the file is, e.g. signed by the customer.",
    },
    tags: {
      label: "Tags",
      description: "Optional labels to find the file later.",
    },
    tag: {
      label: "Tag",
      description: "Show only files with this tag.",
    },
    search: {
      label: "Search",
      description:
        "Find a file by its name, note, or the linked record’s name or number.",
      placeholder: "Search files",
    },
    includeDeleted: {
      label: "Show deleted",
      description: "Include deleted files (owners and admins).",
    },
    page: { label: "Page", description: "Page number." },
    pageSize: { label: "Per page", description: "Files per page." },
    attachmentId: {
      label: "File",
      description: "Id of the attached file.",
    },
    reason: {
      label: "Reason",
      description: "Why the file is removed. Kept in the audit trail.",
    },
  },
  response: {
    id: "File id",
    filename: "File name",
    mimeType: "Type",
    length: "Size",
    recordType: "Record type",
    recordId: "Record id",
    recordLabel: "Record",
    note: "Note",
    tags: "Tags",
    uploadedBy: "Uploaded by",
    createdAt: "Uploaded",
    deletedAt: "Deleted",
    sha256: "SHA-256",
    total: "Files",
    canWrite: "Can upload",
    contentBase64: "Content",
    bytesNote: "Download",
    isEvidence: "Accounting evidence",
  },
  upload: {
    title: "Upload file",
    description: "Upload a company file or attach it to a record.",
    success: {
      title: "File attached",
      description: "The file is stored on the record.",
    },
    widget: {
      destination: "Attach to",
      privateFileHint: "Only company owners and admins can open this file.",
      chooseTypeHint:
        "Upload a general company file or choose the record it belongs to.",
      pick: "Choose file",
      reading: "Reading file...",
      submit: "Attach",
      attached: "Attached {{filename}}",
      another: "Attach another",
      hint: "PDF, images, office files, XML, TXT or CSV. Maximum size: {{size}}.",
    },
  },
  list: {
    title: "Documents",
    titleShort: "Documents",
    description:
      "Documents uploaded for the company and files attached to its records.",
    success: {
      title: "Files loaded",
      description: "The file list is up to date.",
    },
    widget: {
      upload: "Upload file",
      empty: "No files yet.",
      emptyHint:
        "Upload a general company file or choose the record it belongs to.",
      emptyRecord: "No files on this record yet.",
      count: "{{count}} files",
      countOne: "1 file",
      presetRecent: "Recent uploads",
      presetInvoices: "Invoices",
      presetBills: "Vendor bills",
      presetOrders: "Sales orders",
      presetEntries: "Journal entries",
      download: "Download",
      openRecord: "Open record",
      delete: "Delete",
      deleted: "Deleted",
      evidence: "Evidence",
      by: "by {{name}}",
      noCompany: "Join or create a company to store files.",
      panelTitle: "Files",
      attach: "Attach file",
      allTypes: "All types",
      back: "Back",
      retry: "Try again",
      loading: "Loading files...",
      emptyFiltered: "No files match these filters.",
      clearFilters: "Clear filters",
      colFile: "File",
      colRecord: "Record",
      colSize: "Size",
      colUploaded: "Uploaded",
    },
  },
  download: {
    title: "Download file",
    description: "Get one attached file with its name and type.",
    success: {
      title: "File ready",
      description: "The file is ready to download.",
    },
    agentNote:
      "The file bytes are not sent to AI or MCP callers. Open the record in the web app to download or preview it.",
    widget: {
      download: "Download",
      noPreview: "No preview for this file type. Download it to open it.",
      webOnly: "Open the web app to download this file.",
      back: "Back",
      openPdf: "Open PDF",
      details: "File details",
      previewExcerpt:
        "This preview shows the beginning. Download the file to read the rest.",
      previewAlt: "Preview of {{filename}}",
    },
  },
  delete: {
    title: "Delete file",
    description:
      "Remove a file from a record. Files on posted accounting records stay as evidence.",
    success: {
      title: "File deleted",
      description:
        "The file is hidden from the record and kept in the audit trail.",
    },
    widget: {
      confirm: "Delete file",
      done: "Deleted {{filename}}",
      warning:
        "The file disappears from the record. Owners and admins can still see it in the deleted files.",
    },
  },
};
