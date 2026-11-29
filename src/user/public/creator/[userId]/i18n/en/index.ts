export const translations = {
  category: "Creator Profile",
  tags: {
    creator: "creator",
    profile: "profile",
    public: "public",
  },
  get: {
    title: "Get Creator Profile",
    titleShort: "Creator Profile",
    description:
      "Get public creator profile with bio, social links, and skills",
    form: {
      title: "Creator Profile",
      description: "Public profile for a skill creator",
      creatorId: {
        label: "Creator ID",
        description: "The creator's ID or slug",
      },
    },
    response: {
      title: "Creator Profile",
      description: "Public creator profile data",
      publicName: "Display Name",
      avatarUrl: "Avatar",
      bio: "Bio",
      websiteUrl: "Website",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorAccentColor: "Accent Color",
      creatorHeaderImageUrl: "Header Image",
      referralCode: "Referral Code",
      appName: "App Name",
      leadMagnetActive: "Lead Magnet Active",
      leadMagnetHeadline: "Lead Magnet Headline",
      leadMagnetButtonText: "Lead Magnet Button",
      skills: "Skills",
    },
    errors: {
      validation: { title: "Validation Error", description: "Invalid request" },
      unauthorized: { title: "Unauthorized", description: "Not authorized" },
      forbidden: { title: "Forbidden", description: "Access denied" },
      notFound: {
        title: "Not Found",
        description: "Creator not found",
        detail: "No creator profile exists for {{userId}}",
      },
      conflict: { title: "Conflict", description: "Request conflict" },
      network: { title: "Network Error", description: "Network error" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Unsaved changes",
      },
      internal: {
        title: "Server Error",
        description: "Internal error",
        detail: "Could not load this creator profile: {{error}}",
      },
      unknown: { title: "Unknown Error", description: "Unknown error" },
    },
    success: {
      title: "Creator Profile",
      description: "Creator profile retrieved",
    },
  },
  widget: {
    notFound: {
      title: "Creator not found",
      description: "This profile doesn't exist or has been removed.",
      back: "Back to home",
    },
    skills: {
      title: "Skills",
    },
    referral: {
      label: "Referral code",
    },
    nav: {
      backArrow: "\u2190",
      copyright: "\u00a9",
    },
  },
  meta: {
    title: "{{publicName}} - Creator Profile",
    description:
      "{{publicName}} builds custom AI skills on {{appName}}. Browse their public skills, compare models, and start chatting in your browser.",
    notFound: "Creator Not Found - {{appName}}",
  },
};
