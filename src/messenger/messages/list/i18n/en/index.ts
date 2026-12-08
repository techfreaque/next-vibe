export const translations = {
  category: "Emails",
  tags: {
    emails: "Emails",
  },
  title: "Email List",
  titleShort: "Email log",
  description:
    "Retrieve a paginated list of emails with filtering and pagination",
  container: {
    title: "Email List",
    description: "Configure email list parameters and view results",
  },
  filters: {
    title: "Filters",
    description: "Filter and search emails",
  },
  displayOptions: {
    title: "Display Options",
  },
  fields: {
    dateRange: {
      title: "Date Range",
    },
    page: {
      label: "Page",
      description: "Page number for pagination",
      placeholder: "Enter page number",
    },
    limit: {
      label: "Limit",
      description: "Number of items per page",
      placeholder: "Enter limit",
    },
    search: {
      label: "Search",
      description: "Search emails by subject, recipient, or sender",
      placeholder: "Search emails...",
    },
    status: {
      label: "Status",
      description: "Filter by email status",
      placeholder: "Select status",
    },
    channel: {
      label: "Channel",
      description: "Filter by message channel",
    },
    type: {
      label: "Type",
      description: "Filter by email type",
      placeholder: "Select type",
    },
    sortBy: {
      label: "Sort By",
      description: "Field to sort by",
      placeholder: "Select sort field",
    },
    sortOrder: {
      label: "Sort Order",
      description: "Sort order direction",
      placeholder: "Select sort order",
    },
    dateFrom: {
      label: "Date From",
      description: "Filter emails from this date",
      placeholder: "Select start date",
    },
    dateTo: {
      label: "Date To",
      description: "Filter emails until this date",
      placeholder: "Select end date",
    },
  },
  response: {
    emails: {
      title: "Emails",
      emptyState: {
        title: "No emails found",
        description: "No emails match your current filters",
      },
      item: {
        title: "Email",
        description: "Email details",
        id: "ID",
        subject: "Subject",
        recipientEmail: "Recipient Email",
        recipientName: "Recipient Name",
        senderEmail: "Sender Email",
        senderName: "Sender Name",
        type: "Type",
        status: "Status",
        channel: "Channel",
        templateName: "Template Name",
        emailProvider: "Email Provider",
        externalId: "External ID",
        sentAt: "Sent At",
        deliveredAt: "Delivered At",
        openedAt: "Opened At",
        clickedAt: "Clicked At",
        retryCount: "Retry Count",
        error: "Error",
        userId: "User ID",
        leadId: "Lead ID",
        createdAt: "Created At",
        updatedAt: "Updated At",
        emailCore: {
          title: "Core Information",
        },
        emailParties: {
          title: "Sender & Recipient",
        },
        emailMetadata: {
          title: "Metadata",
        },
        emailEngagement: {
          title: "Engagement Tracking",
        },
        technicalDetails: {
          title: "Technical Details",
        },
        associatedIds: {
          title: "Associated IDs",
        },
        timestamps: {
          title: "Timestamps",
        },
      },
    },
    pagination: {
      title: "Pagination",
      description: "Pagination information",
      page: "Current Page",
      limit: "Items Per Page",
      total: "Total Items",
      totalPages: "Total Pages",
    },
    filters: {
      title: "Applied Filters",
      description: "Currently applied filters",
      status: "Status Filter",
      type: "Type Filter",
      search: "Search Query",
      dateFrom: "Start Date",
      dateTo: "End Date",
    },
  },
  errors: {
    validation: {
      title: "Validation Error",
      description: "The provided parameters are invalid",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "You must be authenticated to access this resource",
    },
    forbidden: {
      title: "Forbidden",
      description: "You do not have permission to access this resource",
    },
    notFound: {
      title: "Not Found",
      description: "The requested resource was not found",
    },
    server: {
      title: "Server Error",
      description: "An internal server error occurred",
      detail_list: "Couldn't load messages: {{error}}",
      detail_get: "Couldn't load the message: {{error}}",
      detail_create: "Couldn't save the message: {{error}}",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unexpected error occurred",
    },
    unsaved: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
    conflict: {
      title: "Conflict",
      description: "The request conflicts with the current state",
    },
    network: {
      title: "Network Error",
      description: "A network error occurred",
    },
  },
  success: {
    title: "Success",
    description: "Emails retrieved successfully",
  },
  widget: {
    to: "To",
    retries: "Retries",
    opened: "Opened",
    clicked: "Clicked",
    stats: "Stats",
    graphs: "Graphs",
    refresh: "Refresh",
    searchPlaceholder: "Search emails...",
    clearSearch: "Clear",
    emptyState: "No emails found",
    emptyFiltered: "No emails match your filters",
    page: "Page",
    previousPage: "Previous page",
    nextPage: "Next page",
    tabs: {
      all: "All",
      sent: "Sent",
      delivered: "Delivered",
      opened: "Opened",
      failed: "Failed",
      bounced: "Bounced",
    },
  },
  enums: {
    status: {
      pending: "Pending",
      sent: "Sent",
      delivered: "Delivered",
      opened: "Opened",
      clicked: "Clicked",
      bounced: "Bounced",
      failed: "Failed",
      unsubscribed: "Unsubscribed",
    },
    statusFilter: {
      any: "All Statuses",
    },
    type: {
      transactional: "Transactional",
      marketing: "Marketing",
      notification: "Notification",
      system: "System",
      leadCampaign: "Lead Campaign",
      userCommunication: "User Communication",
    },
    typeFilter: {
      any: "All Types",
    },
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "All Channels",
    },
    sortField: {
      subject: "Subject",
      recipientEmail: "Recipient Email",
      recipientName: "Recipient Name",
      type: "Type",
      status: "Status",
      sentAt: "Sent At",
      createdAt: "Created At",
    },
    sortOrder: {
      asc: "Ascending",
      desc: "Descending",
    },
  },
};
