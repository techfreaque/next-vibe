export const translations = {
  bounceSync: {
    action:
      "Check the rejection notices before resending. If the sending network is blocked, resolve the block first.",
    openInbox: "Open the platform inbox",
    alertSubject: "{{provider}} is rejecting email",
    alertBody:
      "{{provider}} rejected email to {{count}} distinct recipients in the current group. SMTP reason: {{reason}}.",
    alertBlocklisted: "{{code}} (sender IP or network blocklist)",
    alertPolicy: "{{code}} (recipient provider policy)",
    title: "Sync signup delivery failures",
    description:
      "Check the system inbox for failed signup confirmation emails.",
    marked: "Signups updated",
    result: "Signups updated: {{count}}",
    productionOnly: "Signup delivery sync runs on production only.",
    mailboxUnavailable:
      "Could not check the system inbox for failed signup emails.",
  },
  events: {
    started: "Signup started",
    emailSent: "Confirmation email sent",
    sendFailed: "Confirmation email failed",
    bounced: "Confirmation email bounced",
    expired: "Confirmation expired",
    confirmed: "Email confirmed",
    reminderSent: "Reminder sent",
  },
  reminder: {
    subject: "Confirm your account and claim your monthly free credits",
    hint: "You already signed up for {{appName}}. Only the confirmation of your email address is missing. Your free account brings {{credits}} free credits every month, with no credit card and no subscription.",
    button: "Activate free account",
    ignore:
      "Didn’t ask to sign up? You can ignore this email. Without your confirmation, no account is activated.",
    validity:
      "The code and the link are valid for {{hours}} hours. The details from our first email no longer work.",
  },
  confirmation: {
    linkSent:
      "We sent a new confirmation email. Open it and follow the link to sign in.",
    bouncedTitle: "We couldn’t deliver your confirmation email",
    changeAddress: "Change email address",
    description: "Finish signup with the code or link from your email.",
    title: "Check your inbox",
    sent: "Enter the code we sent to {{email}}. It expires in 30 minutes.",
    code: "6-digit code",
    confirm: "Confirm and sign in",
    change: "Wrong address? Change it",
    resend: "Resend code",
    countdown: "Resend in {{seconds}}s",
    microsoftDelay:
      "Outlook and Hotmail are delivering our email late right now. Your code can take a while. Check Junk, or use a different address. A new code replaces the earlier one.",
    save: "Send to this address",
    cancel: "Cancel",
    email: "Email address",
    hint: "To finish signing up, confirm your email address. Enter the code below on the signup page or use the button.",
    codeLabel: "Your confirmation code:",
    validity: "The code and the link are valid for {{minutes}} minutes.",
    ignore: "Didn’t ask to sign up? You can ignore this email.",
    greeting: "Hello {{name}},",
    greetingPlain: "Hello,",
    bounce:
      "We couldn’t deliver the confirmation email to {{email}}. Check the address or use a different one.",
    bouncePolicy:
      "Your email provider rejected our message. Try another email address.",
    bounceMailboxMissing:
      "Your email provider says {{email}} doesn’t exist. Check the spelling or use a different address.",
    bounceMailboxFull:
      "The mailbox for {{email}} is full. Use a different address to get a new code.",
    invalid: "This code or link is invalid or has expired. Request a new code.",
    heldTitle: "Your details are saved",
    held: "Many sign-ups are coming in at once, so we can’t send your code yet. You can request it in about {{minutes}} min, without entering anything again.",
    heldReady: "We can send your code to {{email}} now.",
    sendCode: "Send my code",
    cooldown: "Too many requests. Wait before asking for another code.",
    mailServiceFull:
      "We can’t send more codes to addresses at {{domain}} right now. Sign up with a Gmail or Outlook address, or try again in an hour.",
    domain: "This domain cannot receive email. Check the address.",
    sendFailed:
      "We could not send the email to {{email}}. Check the address or try sending again.",
    doneDeferred: "You’re signed in. You can verify your email later.",
    done: "Email confirmed. You are signed in.",
    newsletter:
      "Confirming also signs you up for the newsletter you requested.",
    link: "Confirm my email",
    pendingId: "Signup reference",
    token: "Email confirmation link token",
    callback: "Return path",
    suggestion: "Did you mean {{email}}?",
    expired: "This signup has expired. Start again to get a new code.",
    retry: "Start signup again",
    subject: "{{code}} is your {{appName}} code",
    wrongCode: "Wrong code. Use the code from the newest email and try again.",
    staleLink:
      "This link is from an older email. Open the newest one, or enter its code.",
    alreadyConfirmed: "This email is already confirmed. Log in to continue.",
    login: "Log in",
  },
  category: "Users",

  _components: {
    passwordStrength: {
      label: "Password Strength",
      weak: "Weak",
      fair: "Fair",
      good: "Good",
      strong: "Strong",
      requirement: {
        minLength: {
          icon: "✗",
          text: "At least 8 characters",
        },
        uppercase: {
          icon: "✗",
          text: "At least one uppercase letter",
        },
        lowercase: {
          icon: "✗",
          text: "At least one lowercase letter",
        },
        number: {
          icon: "✗",
          text: "At least one number",
        },
        special: {
          icon: "!",
          text: "Special character (optional, improves strength)",
        },
      },
    },
    post: {
      title: "_components",
      description: "_components endpoint",
      form: {
        title: "_components Configuration",
        description: "Configure _components parameters",
      },
      response: {
        title: "Response",
        description: "_components response data",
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
  },
  title: "User Signup",
  titleShort: "Sign Up",
  description: "User registration endpoint",
  tag: "Authentication",
  form: {
    title: "Create your account",
    description: "Every model. Your rules. Free to start.",
    privacy:
      "Email only for login. No phone, no card, no third-party trackers.",
  },
  actions: {
    submit: "Send confirmation code",
    submitting: "Sending code…",
  },
  fields: {
    privateName: {
      label: "Private name",
      description: "What the AI calls you. Never shown to anyone else.",
      placeholder: "e.g. Alex",
      validation: {
        required: "Private name is required",
        minLength: "Name must be at least 2 characters",
        maxLength: "Name must be less than 100 characters",
      },
    },
    publicName: {
      label: "Public name",
      description: "Shown in shared chats and forums.",
      placeholder: "e.g. alex_builds",
      validation: {
        required: "Display name is required",
        minLength: "Display name must be at least 2 characters",
        maxLength: "Display name must be less than 100 characters",
      },
    },
    email: {
      label: "Email",
      description: "For login only. Never shared.",
      placeholder: "you@example.com",
      help: "This will be your login email and primary contact method",
      validation: {
        required: "Email is required",
        invalid: "Please enter a valid email address",
      },
    },
    password: {
      label: "Password",
      description:
        "8+ characters with upper, lower and a number. Store it safe: end-to-end encryption is coming, and a reset will then wipe your history.",
      placeholder: "Create a password",
      validation: {
        required: "Password is required",
        minLength: "Password must be at least 8 characters",
        complexity: "Password must contain uppercase, lowercase, and a number",
      },
    },
    confirmPassword: {
      label: "Confirm password",
      validation: {
        required: "Please confirm your password",
        minLength: "Password must be at least 8 characters",
        mismatch: "Passwords do not match",
      },
    },
    subscribeToNewsletter: {
      label: "Join the newsletter and check your bonus eligibility",
      description:
        "Newsletter subscribers who qualify can get {{credits}} extra credits per month. Confirm your email to finish signing up.",
      checkboxLabel: "Join the newsletter and check your bonus eligibility",
      hint: "New models and product news every few weeks. Unsubscribe anytime.",
      tooltip:
        "Newsletter subscribers who qualify can get {{credits}} extra credits per month. Confirm your email to finish signing up.",
    },
    acceptTerms: {
      label:
        "I accept the Terms of Service and confirm I’m at least 13 years old.",
      description:
        "I accept the Terms of Service and confirm I’m at least 13 years old.",
      termsLink: "Terms of Service",
      conditionsLink: "Privacy Policy",
      descriptionPrefix: "Read the",
      descriptionAnd: "and the",
      descriptionSuffix: ".",
      validation: {
        required:
          "Accept the Terms of Service and confirm you’re at least 13 to continue.",
      },
    },
    referralCode: {
      label: "Referral code (optional)",
      description: "Got a code from a friend? They earn when you subscribe.",
      placeholder: "Enter code",
      labelPrefilled: "Referral code",
      subscriptionBonus:
        "+{{credits}} bonus credits with your first subscription.",
      descriptionPrefilled:
        "Your friend gets rewarded when you create your account.",
      validation: {
        invalid:
          "That referral code doesn't exist or is no longer active. Fix it or clear the field.",
      },
    },
    supportedSkillId: {
      label: "Support a Creator",
      description:
        "Your signup supports the creator of this skill with a +{{skillBonus}} bonus on your subscriptions.",
      selectorTitle: "Support a Creator",
      selectorDescription:
        "You added skills by independent creators to your favorites. Pick one to support: they get +{{skillBonus}} of your subscriptions. You can change this anytime.",
      selectorNone: "None (skip)",
    },
    localFavorites: {
      label: "Local Favorites",
    },
  },

  footer: {
    alreadyHaveAccount: "Already have an account? Sign in",
  },
  errors: {
    title: "Signup Error",
    validation: {
      title: "Validation Error",
      description: "Please check your input and try again",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    server: {
      title: "Server Error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unexpected error occurred",
    },
    conflict: {
      title: "Account Conflict",
      description: "An account with this email already exists",
      detail: "An account with this email already exists. Log in instead.",
    },
    disposableEmail: {
      title: "Permanent Email Required",
      detail: "Throwaway inboxes can't sign up. Use a permanent email address.",
    },
    userNotFound: "No account found for {{email}}",
    forbidden: {
      title: "Forbidden",
      description: "Access denied",
    },
    network: {
      title: "Network Error",
      description: "Network error occurred",
    },
    notFound: {
      title: "Not Found",
      description: "Resource not found",
    },
    unsaved: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
    autoLoginFailed:
      "Account created, but we couldn't sign you in. Log in with your new password.",
    internal: {
      title: "Signup failed for {{email}}: {{error}}",
      description: "An internal error occurred",
    },
  },
  emailCheck: {
    title: "Email Availability Check",
    description: "Check if email is available for registration",
    tag: "Email Check",
    fields: {
      email: {
        label: "Email Address",
        description: "Email to check",
        placeholder: "Enter email address",
        validation: {
          invalid: "Invalid email format",
        },
      },
    },
    response: {
      title: "Email Check Response",
      description: "Email availability check result",
      available: "Email Available",
      message: "Availability Message",
    },
    errors: {
      validation: {
        title: "Invalid Email",
        description: "Please enter a valid email address",
      },
      internal: {
        title: "Could not check {{email}}: {{error}}",
        description: "Error checking email availability",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      conflict: {
        title: "Email Already Taken",
        description: "This email is already registered",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to check this email",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred while checking email",
      },
      notFound: {
        title: "Service Not Found",
        description: "Email check service is not available",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to check email",
      },
      unsaved: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Email Check Complete",
      description: "Email availability checked successfully",
    },
  },
  post: {
    title: "Signup",
    description: "Signup endpoint",
    form: {
      title: "Signup Configuration",
      description: "Configure signup parameters",
    },
    response: {
      title: "Response",
      description: "Signup response data",
      success: "Signup Successful",
      message: "Status Message",
      userId: "User ID",
      nextSteps: "Next Steps",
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
      unsaved: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Operation completed successfully",
      processing: "Processing signup successfully",
    },
  },
  response: {
    title: "Response",
    description: "Signup response data",
    success: "Signup Successful",
    message: "Status Message",
    user: {
      id: "User ID",
      email: "Email Address",
      firstName: "First Name",
      lastName: "Last Name",
      privateName: "Private Name",
      publicName: "Public Name",
      imageUrl: "Profile Image URL",
      verificationRequired: "Verification Required",
    },
    verificationInfo: {
      title: "Email Verification",
      description: "Details about the email verification process",
      emailSent: "Email Sent",
      expiresAt: "Verification Expires At",
      checkSpamFolder: "Check Spam Folder",
    },
    nextSteps: "Next Steps",
  },
  success: {
    title: "Check your inbox",
    description: "Enter the code from your email.",
  },
  email: {
    subject:
      "Your free {{appName}} account is active. Ask the AI that doesn’t back off.",
    previewText:
      "Hey {{privateName}}, your account is ready. Uncensored models, open source, plus Claude, GPT, Gemini and DeepSeek ({{modelCount}} total). Free, no card.",
    headline: "Your free account is active. No lectures.",
    greeting: "Hey {{privateName}},",
    intro:
      "Awkward questions, controversial opinions, taboo topics nobody says out loud: on {{appName}} you decide what you talk about. Choose between uncensored models, open source, plus Claude, GPT, Gemini and DeepSeek in one account.",
    models: {
      title: "{{modelCount}} AI models in three categories",
      selection: "A selection of the available models:",
      uncensoredDesc:
        "Models that answer sensitive questions instead of dodging them.",
      openDesc: "Models with publicly available weights.",
      mainstreamDesc: "Models from well-known providers.",
      mainstream: "Mainstream",
      open: "Open Source",
      uncensored: "Uncensored",
    },
    free: {
      title: "What your free account gives you:",
      credits:
        "Up to {{freeCreditsSignedIn}} free credits per month for a verified account, or up to {{freeCreditsMax}} with the newsletter bonus.",
      allModels: "Access to all {{modelCount}} AI models",
      uncensored:
        "Uncensored AI models for critical discussions, controversial questions and taboo topics",
      chatModes: "Four chat modes: Private, Incognito, Shared and Public",
      noCard: "No credit card needed for free use",
    },
    newsletter: {
      joinedWithBonus:
        "You joined the newsletter: {{newsletterBonus}} extra credits every month while you stay subscribed.",
      joined: "You joined the newsletter you ticked at sign-up.",
      leave: "Unsubscribe",
    },
    verify: {
      note: "Open the link we emailed you, then check your available credits.",
      cta: "Confirm my email",
    },
    ctaButton: "Start Chatting Now",
    upgrade: {
      title: "More credits for your AI use",
      desc: "Subscriptions start at {{subscriptionPrice}} a month for {{subscriptionCredits}} credits. As a subscriber you can add credit packs that never expire.",
      cta: "View subscriptions",
    },
    signoff: "Happy chatting,\nThe {{appName}} Team",
    psTitle: "Your conversations in incognito mode",
    ps: "In incognito mode your conversations stay on your device only. We do not store them on our servers (generated media is stored temporarily for technical reasons). To answer, your messages still go to the AI model you chose and its provider.",
  },
  emailTemplates: {
    welcome: {
      name: "Signup Welcome Email",
      description: "Welcome email sent to users after successful registration",
      category: "Authentication",
      preview: {
        privateName: {
          label: "Private Name",
          description: "The user's private name",
        },
        userId: {
          label: "User ID",
          description: "The user's unique identifier",
        },
        leadId: {
          label: "Lead ID",
          description: "The user's lead identifier",
        },
      },
    },
  },
};
