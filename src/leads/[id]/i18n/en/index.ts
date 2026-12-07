import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

export const translations = {
  traffic: {
    burstNetwork: "Burst network: {{count}} leads in 30 days",
    sharedAgent: "Shared user agent: {{count}} leads",
    title: "Traffic and network",
    subtitle:
      "Agent class, first touch and how many leads share this network or agent.",
    agent: "Agent",
    firstTouch: "First touch",
    referrer: "Referrer",
    landingPath: "Landing page",
    refCode: "Ref code",
    freeCredits: "Free credits burned",
    network: "Network",
    sameAgent: "Same user agent",
    agentLeadsIn30d: "{{count}} leads in 30 days",
    openLeads: "Open leads",
  },
  category: "Leads",
  tags: {
    leads: "Leads",
    management: "Management",
  },

  get: {
    title: "Get Lead Details",
    titleShort: "Lead Details",
    description: "Retrieve detailed information about a specific lead",
    backButton: {
      label: "Back to Leads",
    },
    editButton: {
      label: "Edit Lead",
    },
    deleteButton: {
      label: "Delete Lead",
    },
    id: {
      label: "Lead ID",
      description: "Unique identifier for the lead",
    },
    form: {
      title: "Lead Details Request",
      description: "Request parameters for retrieving lead information",
    },
    response: {
      title: "Lead Information",
      description: "Complete lead details and history",
      basicInfo: {
        title: "Basic Information",
        description: "Core lead identification and status",
      },
      id: {
        content: "Lead ID",
      },
      email: {
        content: "Email Address",
      },
      businessName: {
        content: "Business Name",
      },
      contactName: {
        content: "Contact Name",
      },
      status: {
        content: "Lead Status",
      },
      contactDetails: {
        title: "Contact Details",
        description: "Contact information and preferences",
      },
      phone: {
        content: "Phone Number",
      },
      website: {
        content: "Website URL",
      },
      country: {
        content: "Country",
      },
      language: {
        content: "Language",
      },
      campaignTracking: {
        title: "Campaign Tracking",
        description: "Email campaign and tracking information",
      },
      source: {
        content: "Lead Source",
      },
      currentCampaignStage: {
        content: "Current Campaign Stage",
      },
      emailJourneyVariant: {
        content: "Email Journey Variant",
      },
      emailsSent: {
        content: "Emails Sent",
      },
      lastEmailSentAt: {
        content: "Last Email Sent",
      },
      engagement: {
        title: "Engagement Metrics",
        description: "Email engagement and interaction data",
      },
      emailsOpened: {
        content: "Emails Opened",
      },
      emailsClicked: {
        content: "Emails Clicked",
      },
      lastEngagementAt: {
        content: "Last Engagement",
      },
      unsubscribedAt: {
        content: "Unsubscribed At",
      },
      conversion: {
        title: "Conversion Tracking",
        description: "Lead conversion and milestone tracking",
      },
      convertedUserId: {
        content: "Converted User ID",
      },
      convertedAt: {
        content: "Converted At",
      },
      signedUpAt: {
        content: "Signed Up At",
      },
      subscriptionConfirmedAt: {
        content: "Subscription Confirmed At",
      },
      metadata: {
        title: "Additional Information",
        description: "Notes and metadata",
        content: "Metadata",
      },
      notes: {
        content: "Notes",
      },
      createdAt: {
        content: "Created At",
      },
      updatedAt: {
        content: "Updated At",
      },
      identity: {
        title: "Device & Identity",
        description: "Tracking identity and device information",
      },
      ipAddress: {
        content: "IP Address",
      },
      userAgent: {
        content: "User Agent",
      },
      deviceType: {
        content: "Device Type",
      },
      browser: {
        content: "Browser",
      },
      os: {
        content: "Operating System",
      },
      referralCode: {
        content: "Referral Code",
      },
      lifecycle: {
        title: "Lifecycle",
        description: "Additional lifecycle timestamps",
      },
      bouncedAt: {
        content: "Bounced At",
      },
      invalidAt: {
        content: "Invalid At",
      },
      campaignStartedAt: {
        content: "Campaign Started At",
      },
      linkedLeads: {
        title: "Linked Leads",
        description: "Leads identified as the same person",
        linkedLeadId: {
          content: "Linked Lead ID",
        },
        linkReason: {
          content: "Link Reason",
        },
        linkedAt: {
          content: "Linked At",
        },
        email: {
          content: "Email",
        },
        businessName: {
          content: "Business Name",
        },
        status: {
          content: "Status",
        },
        ipAddress: {
          content: "IP Address",
        },
        userAgent: {
          content: "User Agent",
        },
        createdAt: {
          content: "Created At",
        },
      },
      linkedUsers: {
        title: "Linked User Accounts",
        description: "User accounts associated with this lead",
        userId: {
          content: "User ID",
        },
        linkReason: {
          content: "Link Reason",
        },
        linkedAt: {
          content: "Linked At",
        },
        email: {
          content: "Email",
        },
        publicName: {
          content: "Display Name",
        },
      },
      referralHistory: {
        title: "Referral History",
        description: "Referral codes this lead clicked before signing up",
        code: {
          content: "Referral Code",
        },
        ownerUserId: {
          content: "Code Owner",
        },
        clickedAt: {
          content: "Clicked At",
        },
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "The provided lead ID is invalid",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to access lead details",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to view this lead",
      },
      notFound: {
        title: "Lead Not Found",
        description: "No lead found with the provided ID",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while retrieving lead details",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Data Conflict",
        description: "The lead data has been modified",
      },
    },
    success: {
      title: "Success",
      description: "Lead details retrieved successfully",
    },
  },
  patch: {
    title: "Update Lead",
    titleShort: "Edit Lead",
    description: "Update lead information and status",
    backButton: {
      label: "Back to Lead",
    },
    deleteButton: {
      label: "Delete Lead",
    },
    submitButton: {
      label: "Save changes",
      loadingText: "Saving...",
    },
    id: {
      label: "Lead ID",
      description: "Unique identifier for the lead to update",
    },
    form: {
      title: "Edit lead",
      description: "Modify lead information",
    },
    updates: {
      title: "Lead Updates",
      description: "Fields to update",
    },
    basicInfo: {
      title: "Basic Information",
      description: "Update core lead information",
    },
    email: {
      label: "Email",
      description: "Lead's email address",
      placeholder: "email@example.com",
    },
    businessName: {
      label: "Business name",
      description: "Name of the business",
      placeholder: "Acme Corporation",
    },
    contactName: {
      label: "Contact name",
      description: "Primary contact person",
      placeholder: "John Doe",
    },
    status: {
      label: "Status",
      description: "Current status of the lead",
      placeholder: "Select status",
    },
    contactDetails: {
      title: "Contact Details",
      description: "Update contact information",
    },
    phone: {
      label: "Phone",
      description: "Contact phone number",
      placeholder: "+1234567890",
    },
    website: {
      label: "Website",
      description: "Business website URL",
      placeholder: "https://example.com",
    },
    country: {
      label: "Country",
      description: "Business country",
      placeholder: "Select country",
    },
    language: {
      label: "Language",
      description: "Preferred language",
      placeholder: "Select language",
    },
    campaignManagement: {
      title: "Campaign Management",
      description: "Manage campaign settings",
    },
    source: {
      label: "Source",
      description: "Origin of the lead",
      placeholder: "Select source",
    },
    currentCampaignStage: {
      label: "Campaign stage",
      description: "Current email campaign stage",
      placeholder: "Select stage",
    },
    additionalDetails: {
      title: "Additional Details",
      description: "Notes and metadata",
    },
    notes: {
      label: "Notes",
      description: "Internal notes about the lead",
      placeholder: "Add notes here",
    },
    metadata: {
      label: "Metadata",
      description: "Additional metadata (JSON)",
      placeholder: '{"key": "value"}',
    },
    convertedUserId: {
      label: "Converted User ID",
      description: "ID of the converted user account",
      placeholder: "User ID",
    },
    subscriptionConfirmedAt: {
      label: "Subscription Confirmed At",
      description: "Date when subscription was confirmed",
      placeholder: "Select date",
    },
    response: {
      title: "Updated Lead",
      description: "Updated lead information",
      basicInfo: {
        title: "Basic Information",
        description: "Updated core lead information",
      },
      id: {
        content: "Lead ID",
      },
      email: {
        content: "Email Address",
      },
      businessName: {
        content: "Business Name",
      },
      contactName: {
        content: "Contact Name",
      },
      status: {
        content: "Lead Status",
      },
      contactDetails: {
        title: "Contact Details",
        description: "Updated contact information",
      },
      phone: {
        content: "Phone Number",
      },
      website: {
        content: "Website URL",
      },
      country: {
        content: "Country",
      },
      language: {
        content: "Language",
      },
      campaignTracking: {
        title: "Campaign Tracking",
        description: "Updated campaign information",
      },
      source: {
        content: "Lead Source",
      },
      currentCampaignStage: {
        content: "Current Campaign Stage",
      },
      emailJourneyVariant: {
        content: "Email Journey Variant",
      },
      emailsSent: {
        content: "Emails Sent",
      },
      lastEmailSentAt: {
        content: "Last Email Sent",
      },
      engagement: {
        title: "Engagement Metrics",
        description: "Email engagement data",
      },
      emailsOpened: {
        content: "Emails Opened",
      },
      emailsClicked: {
        content: "Emails Clicked",
      },
      lastEngagementAt: {
        content: "Last Engagement",
      },
      unsubscribedAt: {
        content: "Unsubscribed At",
      },
      conversion: {
        title: "Conversion Tracking",
        description: "Conversion milestone tracking",
      },
      convertedUserId: {
        content: "Converted User ID",
      },
      convertedAt: {
        content: "Converted At",
      },
      signedUpAt: {
        content: "Signed Up At",
      },
      subscriptionConfirmedAt: {
        content: "Subscription Confirmed At",
      },
      metadata: {
        title: "Additional Information",
        description: "Notes and metadata",
        content: "Metadata",
      },
      notes: {
        content: "Notes",
      },
      createdAt: {
        content: "Created At",
      },
      updatedAt: {
        content: "Updated At",
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "The provided data is invalid",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to update leads",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to update this lead",
      },
      notFound: {
        title: "Lead Not Found",
        description: "No lead found with the provided ID",
      },
      conflict: {
        title: "Update Conflict",
        description: "The lead was modified by another user",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while updating the lead",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Lead updated successfully",
    },
  },
  post: {
    title: "[id]",
    description: "[id] endpoint",
    form: {
      title: "[id] Configuration",
      description: "Configure [id] parameters",
    },
    response: {
      title: "Response",
      description: "[id] response data",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      server: {
        title: "Server Error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      notFound: {
        title: "Not Found",
        description: "Resource not found",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Operation completed successfully",
    },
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
    leadSource: {
      website: "Website",
      referral: "Referral",
      socialMedia: "Social Media",
      emailCampaign: "Email Campaign",
      csvImport: "CSV Import",
      api: "API",
      manual: "Manual",
      other: "Other",
    },
    emailCampaignStage: {
      notStarted: "Not Started",
      initial: "Initial Contact",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Nurture",
      reactivation: "Reactivation",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Uncensored Convert",
      sideHustle: "Side Hustle",
      quietRecommendation: "Quiet Recommendation",
    },
  },
  journey: {
    reviewUnavailable:
      "Wallet, consent and journey records could not be loaded.",
    title: "Lead journey",
    subtitle: "Oldest first · recent activity and recorded milestones",
    unavailable: "Journey evidence could not be loaded",
    campaign: "Campaign queue",
    emailScheduled: "Next scheduled email",
    campaignRunning: "Campaign in progress",
    noQueue: "No email is scheduled",
    openQueue: "Open lead queue",
    openAccount: "Open account",
    openLead: "Open lead",
    attributionOnly:
      "Attribution links are clues to review. A shared IP or tracking visit can involve more than one person.",
    recordedAccountLink: "Recorded account link",
    recordedConversion: "Account recorded at conversion",
    attributedAccount: "Account recorded in growth attribution",
    previewIpMatches: "Preview IP matching across leads",
    wallets: "Wallet records",
    noWallets: "No wallet records found",
    thisLeadWallet: "This lead’s wallet",
    accountWallet: "Account wallet",
    relatedLeadWallet: "Related lead’s wallet",
    newsletterConsent: "Newsletter consent records",
    noNewsletter: "No linked newsletter records",
    consentRecorded: "Consent recorded",
    consentAbsent: "No consent recorded",
    confirmedOn: "Confirmed {{date}}",
    confirmationMissing: "Confirmation date missing",
    guestConsent: "Guest consent for uncensored models",
    consentVersion: "Consent version {{version}}",
    leadReference: "Lead ID {{id}}",
    accountReference: "Account ID {{id}}",
    leadSource: "Lead source · {{source}}",
    guestConsentOn: "Uncensored model consent recorded {{date}}",
    guestConsentMissing: "No uncensored model consent recorded",
    consentVersionMissing: "Consent version missing",
    firstTouch: "First visit · {{touch}}",
    lastTouch: "Latest attributed visit · {{touch}}",
    attributionMissing: "No growth attribution recorded",
    linkEvidenceUnavailable: "Consent and attribution details unavailable",
    optedOutOn: "Opt-out recorded {{date}}",
    optOutDateMissing: "No opt-out date recorded",
    events: {
      created: "Lead created",
      campaignStarted: "Campaign started",
      emailSent: "Campaign email sent",
      emailBounced: "Campaign email bounced",
      bounced: "Lead marked as bounced",
      unsubscribed: "Lead unsubscribed",
      invalid: "Lead marked invalid",
      signup: "Account signed up",
      converted: "Conversion recorded",
      subscriptionConfirmed: "Subscription confirmed",
      firstTouch: "First recorded visit",
      lastTouch: "Latest attributed visit",
      firstChat: "First chat",
      firstPayment: "First paid conversion",
      leadLink: "Related lead linked",
      accountLink: "Account link recorded",
      referral: "Referral code used",
      interaction: "Interaction recorded",
      newsletterSubscribed: "Newsletter signup recorded",
      newsletterConfirmed: "Newsletter email confirmed",
      newsletterUnsubscribed: "Newsletter unsubscribed",
    },
    evidence: {
      ipMatch: "Shared IP match",
      trackPage: "Tracking visit and visitor cookie",
      referral: "Referral link",
      manual: "Manual link",
      test: "Test link",
      login: "Linked at login",
      signup: "Linked at signup",
      merge: "Historical merge link",
    },
  },
  widget: {
    loading: "Loading lead...",
    notFound: "Lead not found.",
    loadFailed: "Lead could not load",
    retryLoad: "Try again",
    back: "Back",
    leadFallbackTitle: "Lead",
    edit: "Edit",
    delete: "Delete",
    converted: "Converted",
    quickActions: "Quick Actions",
    editLead: "Edit Lead",
    sendTestEmail: "Send test email",
    viewInSearch: "View in search",
    userProfile: "User Profile",
    userDetail: "User Detail",
    creditHistory: "Credit History",
    campaignFunnel: "Campaign Funnel",
    sourceLabel: "Source:",
    lastEmailLabel: "Last email:",
    campaignPerformance: "Campaign Performance",
    emailsSent: "Emails Sent",
    opened: "Opened",
    clicked: "Clicked",
    openRate: "Open Rate",
    clickRate: "Click Rate",
    clickToOpenRate: "Click-to-Open Rate",
    contactDetails: "Contact Details",
    country: "Country",
    language: "Language",
    engagement: "Engagement",
    emailsOpened: "Emails Opened",
    emailsClicked: "Emails Clicked",
    lastEngagement: "Last Engagement",
    unsubscribed: "Unsubscribed",
    conversion: "Conversion",
    signedUp: "Signed Up",
    convertedAt: "Converted At",
    subscriptionConfirmed: "Subscription Confirmed",
    convertedUserId: "Converted User ID",
    activeSubscriberSince: "Active subscriber since",
    viewUserProfile: "View User Profile",
    viewUserDetail: "View User Detail",
    notesAndMetadata: "Notes & Metadata",
    notes: "Notes",
    metadata: "Metadata",
    created: "Created",
    lastUpdated: "Last Updated",
    daysOld: "days old",
    lastEngaged: "Last engaged",
    ago: "ago",
    variant: "Variant:",
    copyEmail: "email",
    copyId: "ID",
    copyPhone: "phone",
    copyUserId: "user ID",
    stageNotStarted: "Not Started",
    stageInitial: "Initial",
    stageFollowup1: "Follow-up 1",
    stageFollowup2: "Follow-up 2",
    stageFollowup3: "Follow-up 3",
    stageNurture: "Nurture",
    stageReactivation: "Reactivation",
    tabOverview: "Overview",
    tabDetails: "Details",
    tabIdentity: "Identity",
    tabBasic: "Basic",
    tabCampaign: "Campaign",
    tabAdvanced: "Advanced",
    deviceIdentity: "Device & Identity",
    ipAddress: "IP Address",
    userAgent: "User Agent",
    deviceType: "Device Type",
    browser: "Browser",
    os: "Operating System",
    referralCode: "Referral Code",
    lifecycleTimestamps: "Lifecycle",
    bouncedAt: "Bounced At",
    invalidAt: "Invalid At",
    campaignStartedAt: "Campaign Started At",
    linkedLeadsSection: "Linked Leads",
    linkedLeadsEmpty: "No linked leads",
    linkedUsersSection: "Linked User Accounts",
    linkedUsersEmpty: "No linked user accounts",
    linkReason: "Link reason:",
    linkedAt: "Linked at:",
    copyIp: "IP",
    copyLinkedLeadId: "lead ID",
    copyUserId2: "user ID",
    more: "More",
    copyLeadId: "Copy lead ID",
    kpiFirstTouch: "First touch",
    kpiStage: "Campaign stage",
    kpiEmails: "Emails opened",
    kpiOpenRate: "{{percent}}% open rate",
    kpiAge: "Lead age",
    kpiAgeValue: "{{count}} days",
    kpiAgeHint: "Created {{date}}",
    kpiCredits: "Free credits used",
    kpiCreditsHint: "Burned on the free tier",
    notTracked: "Not tracked",
    selectLead: "Select Lead",
    groupContact: "Contact",
    groupPipeline: "Pipeline",
    smartLinked: "Linked",
  },
  delete: {
    title: "Delete lead",
    titleShort: "Delete lead",
    description:
      "Permanently delete this lead and its journey. This cannot be undone.",
    container: {
      title: "Delete Lead",
      description: "Are you sure you want to permanently delete this lead?",
    },
    backButton: {
      label: "Cancel",
    },
    submitButton: {
      label: "Delete lead",
      loadingText: "Deleting...",
    },
    actions: {
      delete: "Delete Lead",
      deleting: "Deleting Lead...",
    },
    id: {
      label: "Lead ID",
      description: "Unique identifier for the lead to delete",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "The provided lead ID is invalid",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to delete leads",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to delete this lead",
      },
      notFound: {
        title: "Lead Not Found",
        description: "No lead found with the provided ID",
      },
      conflict: {
        title: "Delete Conflict",
        description: "The lead cannot be deleted due to existing dependencies",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while deleting the lead",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Lead Deleted",
      description: "The lead has been successfully deleted",
    },
  },
  countries: {
    ...regionalCountryNames("en"),
    global: "Global",
    de: "Germany",
    pl: "Poland",
    fr: "France",
    us: "United States",
  },
  languages: {
    it: "Italian",
    es: "Spanish",
    sk: "Slovak",
    hi: "Hindi",
    pt: "Portuguese",
    id: "Indonesian",
    en: "English",
    de: "German",
    pl: "Polish",
    fr: "French",
  },
};
