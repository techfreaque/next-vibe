export const translations = {
  category: "Lead Management",
  tags: {
    leads: "Leads",
    search: "Search",
  },
  get: {
    title: "Search Leads",
    titleShort: "Find by email or name",
    description: "Search leads with filtering and pagination",
    form: {
      title: "Lead Search Form",
      description: "Enter search criteria to find leads",
    },
    search: {
      label: "Search Query",
      description:
        "Search by email address, business name, lead ID, IP address, or notes.",
      placeholder: "Enter search term...",
    },
    status: {
      label: "Status Filter",
      description: "Filter leads by status",
    },
    limit: {
      label: "Results Limit",
      description: "Maximum number of results to return (1-100)",
    },
    offset: {
      label: "Results Offset",
      description: "Number of results to skip for pagination",
    },
    response: {
      title: "Search Results",
      description: "Paginated search results with lead data",
      leads: {
        title: "Leads",
        item: "Lead",
      },
      total: "Total Results",
      hasMore: "Has More Results",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to search leads",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid search parameters provided",
      },
      server: {
        title: "Server Error",
        description: "Internal server error occurred while searching leads",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred while searching leads",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred while searching leads",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden for lead search",
      },
      notFound: {
        title: "No Results",
        description: "No leads found matching search criteria",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "There are unsaved changes in the search form",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred while searching leads",
      },
    },
    success: {
      title: "Search Complete",
      description: "Lead search completed successfully",
    },
  },
  widget: {
    unnamedLead: "Unnamed lead",
    previous: "Previous",
    next: "Next",
    page: "Page {{page}} of {{pages}}",
    title: "Search Leads",
    filterLabel: "Filter:",
    clearFilter: "Clear",
    noResultsTitle: "No results found",
    noResultsSubtitle:
      "Try an email address, business name, lead ID, IP address, or text from the notes.",
    createLead: "Create Lead",
    noLeadsMatchFilter: "No leads match the selected filters.",
    clearFilters: "Clear filters",
    loadMore: "Load more",
    openRateSuffix: "% open",
    noEmails: "no emails",
    converted: "Converted",
    emailsSentSuffix: "sent",
    copyEmailTitle: "Copy email",
    editLeadTitle: "Edit lead",
    deleteLeadTitle: "Delete lead",
    statusNew: "New",
    statusPending: "Pending",
    statusCampaign: "Campaign",
    statusWebUser: "Web User",
    statusNewsletter: "Newsletter",
    statusInContact: "In Contact",
    statusSignedUp: "Signed Up",
    statusSubscribed: "Subscribed",
    statusUnsub: "Unsub",
    statusBounced: "Bounced",
    statusInvalid: "Invalid",
  },
  enums: {
    leadStatus: {
      new: "New",
      pending: "Pending",
      campaignRunning: "Campaign Running",
      websiteUser: "Website User",
      newsletterSubscriber: "Newsletter Subscriber",
      inContact: "In Contact",
      signedUp: "Signed Up",
      subscriptionConfirmed: "Subscription Confirmed",
      unsubscribed: "Unsubscribed",
      bounced: "Bounced",
      invalid: "Invalid",
    },
  },
};
