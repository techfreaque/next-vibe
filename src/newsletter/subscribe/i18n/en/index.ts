export const translations = {
  category: "Newsletter",
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Product News",
      companyUpdates: "Company Updates",
      industryInsights: "Industry Insights",
      events: "Events",
    },
    creditBonus: {
      active: "Bonus active",
      pendingConfirmation: "Confirm your email to unlock",
      claimedElsewhere: "Already claimed by another account",
      accountRequired: "Free account required",
    },
  },
  tags: {
    newsletter: "Newsletter",
    subscription: "Subscription",
  },
  email: {
    label: "Email Address",
    description: "Your email address for newsletter subscription",
    placeholder: "user@example.com",
    helpText: "We'll use this to send you newsletter updates",
  },
  name: {
    label: "Name",
    description: "Your name (optional)",
    placeholder: "John Doe",
    helpText: "Help us personalize your newsletter experience",
  },
  preferences: {
    label: "Newsletter Preferences",
    description: "Select the types of newsletters you'd like to receive",
    placeholder: "Select your preferences",
    helpText: "You can change these preferences anytime",
  },
  leadId: {
    label: "Lead ID",
    description: "Optional lead identifier",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Internal use only",
  },
  response: {
    success: "Successfully subscribed to newsletter",
    message: "Success Message",
    leadId: "Lead Identifier",
    subscriptionId: "Subscription ID",
    userId: "User ID",
    creditBonus: "Free-credit bonus",
    bonusCredits: "Bonus credits per month",
    alreadySubscribed:
      "This email address is already subscribed to our newsletter",
  },
  errors: {
    email_generation_failed: "Failed to generate email",
    badRequest: {
      title: "Bad Request",
      description: "Invalid request parameters provided",
    },
    internal: {
      title: "Internal Error",
      description: "An error occurred while processing your subscription",
      detail: "Subscription failed: {{error}}",
    },
  },
  post: {
    title: "Newsletter Subscription",
    titleShort: "Subscribe",
    description: "Subscribe to newsletter updates and notifications",
    form: {
      title: "Newsletter Subscription",
      description: "Configure your newsletter subscription preferences",
    },
    response: {
      title: "Subscription Response",
      description: "Newsletter subscription confirmation data",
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
      internal: {
        title: "Internal Error",
        description: "An error occurred while processing your subscription",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      conflict: {
        title: "Already Subscribed",
        description:
          "This email address is already subscribed to our newsletter",
      },
      badRequest: {
        title: "Bad Request",
        description: "Invalid request parameters provided",
      },
    },
    success: {
      title: "Successfully Subscribed",
      description: "You have been successfully subscribed to our newsletter",
    },
  },
  repository: {
    starting: "Starting newsletter subscription",
    linking_to_lead: "Linking newsletter subscription to lead",
    lead_found: "Lead found for newsletter subscription",
    lead_updated: "Lead updated with newsletter subscription data",
    lead_update_failed: "Failed to update lead with newsletter data",
    lead_not_found: "Lead not found or not eligible for update",
    lead_linking_error: "Error during lead linking from newsletter",
    missing_lead_id: "Newsletter subscription attempted without leadId",
    already_subscribed: "User already subscribed to newsletter",
    reactivating: "Reactivating newsletter subscription",
    creating_new: "Creating new newsletter subscription",
    created_successfully: "Successfully created newsletter subscription",
    subscription_failed: "Newsletter subscription failed",
  },
  sms: {
    no_phone_number: "No phone number available for newsletter welcome SMS",
    sending_welcome: "Sending welcome SMS to newsletter subscriber",
    welcome_error: "Error sending newsletter welcome SMS",
    no_admin_phone:
      "No admin phone number configured, skipping SMS notification",
    sending_admin_notification:
      "Sending admin notification SMS for newsletter subscription",
    admin_notification_error: "Error sending admin notification SMS",
    welcome: {
      message:
        "Hi {{name}}! Welcome to our newsletter. Stay tuned for updates!",
    },
    admin_notification: {
      message:
        "New newsletter subscription: {{displayName}} ({{email}}) has subscribed",
    },
  },
  route: {
    sms_failed_continuing: "SMS notifications failed but continuing",
  },
  emailTemplates: {
    welcome: {
      name: "Newsletter Welcome Email",
      description: "Welcome email sent to new newsletter subscribers",
      category: "newsletter",
      preview: {
        email: {
          label: "Email Address",
          description: "Subscriber's email address",
        },
        name: {
          label: "Subscriber Name",
          description: "Subscriber's name (optional)",
        },
        leadId: {
          label: "Lead ID",
          description: "Lead tracking identifier for analytics",
        },
        userId: {
          label: "User ID",
          description: "User account identifier (optional)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "Uncensored AI updates. Zero lectures.",
      subject: "You're on the list. New uncensored AI models first.",
      confirm_subject:
        "Confirm your newsletter signup and claim {{bonusCredits}} extra credits every month",
      preview: "New models, comparisons and news on features.",
      greeting_with_name: "Hi {{name}},",
      greeting: "Hi,",
      message:
        "Which new AI models are out? How do they differ? Which ones also answer controversial questions? The {{appName}} newsletter tells you what changes on the platform and what it means for you.",
      what_to_expect: "What you get:",
      benefit_1:
        "New uncensored and open-source models as soon as they go live",
      benefit_2:
        "Direct tests showing where mainstream AIs refuse and ours answer",
      benefit_3: "News on models and features",
      benefit_4: "A heads-up on new chat features",
      frequency:
        "You get the newsletter when there is relevant news. You can unsubscribe at any time with one click.",
      unsubscribe_text: "Don't want to receive these emails?",
      unsubscribe_link: "Unsubscribe",
      confirm_title:
        "Your benefit: {{bonusCredits}} more free credits every month",
      confirm_text:
        "With a free account and an active newsletter subscription you get {{bonusCredits}} extra free credits every month, {{totalCredits}} in total. Confirm your newsletter signup now.",
      confirm_button: "Confirm newsletter and claim extra credits",
      confirm_ignore:
        "Didn’t sign up for our newsletter? You can ignore this email.",
    },
    admin_notification: {
      trends: "Compare recent signups and unsubscribes",
      confirmation: "Confirmation status",
      pending: "Awaiting confirmation",
      title: "New Newsletter Subscription",
      subject: "New Newsletter Subscription",
      preview: "A new user has subscribed to the newsletter",
      message: "A new user has subscribed to the newsletter.",
      subscriber_details: "Subscriber Details",
      email: "Email",
      name: "Name",
      preferences: "Preferences",
      view_in_admin: "View in Admin Panel",
    },
  },
};
