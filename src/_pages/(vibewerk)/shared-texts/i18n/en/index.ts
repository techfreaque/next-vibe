// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "Email address",
  missing: "Please enter your email address.",
  invalid: "Please enter a valid email address.",
};
const passwordMissing = "Please enter your password.";
const checkInput = "Please check your details and try again.";
const unsaved = "Your changes are not saved.";

export const translations = {
  env: {
    appDescription:
      "AI platform for businesses and public offices. Build your own tools in your own words, on your server or ours.",
    group: { name: "Vibewerk" },
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Say what you need. The AI builds the tool.",
        footer: {
          feedbackBody:
            "Found a bug, missing a feature or have a suggestion? Write to us.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Looked it up in the program",
        usedTools_other: "Looked it up in the program",
        usedToolsIn_one: "Looked it up in the program",
        usedToolsIn_other: "Looked it up in the program",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Done" } } },
  },
  "messenger/greeting": {
    hey: "Hello,",
    heyNamed: "Hello {{fullName}},",
    hi: "Hello,",
    hiNamed: "Hello {{fullName}},",
    hello: "Hello,",
    helloNamed: "Hello {{fullName}},",
  },
  "user/public/login": {
    title: "Sign in",
    description:
      "Your account shows how far your installation is, and your invoices are there.",
    actions: { submit: "Sign in", submitting: "Signing in…" },
    fields: {
      email: {
        label: email.label,
        description: "The address you created your account with.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "Password",
        description: "The password you chose when you created your account.",
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "Keep me signed in" },
    },
    footer: { createAccount: "No account yet? Create one" },
    twoFactorStep: {
      helper: "Enter the 6-digit code from your authenticator app.",
      recoveryHelper: "Enter one of your recovery codes. Each works once.",
    },
    errors: {
      pendingEmail: "Please confirm your email address before you sign in.",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: {
      description: "You are signed in.",
      message: "You are signed in.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Create account",
      description:
        "One account for your order, your invoices and your installation.",
    },
    fields: {
      privateName: {
        label: "Your name",
        description: "This is how we address you.",
        placeholder: "First and last name",
        validation: {
          required: "Please enter your name.",
          maxLength: "Please use at most 100 characters.",
        },
      },
      email: {
        label: email.label,
        description: "You sign in with it. We send you a code to confirm it.",
        placeholder: "name@example.com",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description:
          "At least 8 characters with upper and lower case and a number.",
        placeholder: "Choose a password",
        validation: { required: passwordMissing },
      },
      confirmPassword: {
        validation: { required: "Please repeat your password." },
      },
      acceptTerms: {
        descriptionPrefix: "Please read the",
        validation: {
          required:
            "Please accept the Terms of Service and confirm that you are at least 13 years old.",
        },
      },
    },
    confirmation: {
      title: "Please check your inbox",
      description:
        "Finish creating your account with the code or link from our email.",
      invalid:
        "The code or link is invalid or has expired. Please request a new code.",
      expired:
        "This registration has expired. Please start again to get a new code.",
      microsoftDelay:
        "Outlook and Hotmail are delivering our emails late at the moment. Please check your junk folder or use a different address. A new code replaces the earlier one.",
    },
    reminder: {
      subject: "Please confirm your email address for {{appName}}",
      hint: "You started to create an account at {{appName}}. All that is missing is the confirmation of your email address. Then you can place your order and see how far your installation is.",
      button: "Confirm email address",
    },
    errors: {
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
  },
  "user/public/verify-email": {
    creditsPrompt: {
      description:
        "Open the link in our email. Until then you can keep using your account.",
    },
    email: {
      body: "Please confirm this address. It is where we send your invoices and news about your installation.",
      reminder: {
        body: "Please confirm the address of your {{appName}} account with the link below.",
      },
    },
  },
  "vibe/ui/locale-picker": {
    description: "Choose your language, and your country for tax and invoices.",
    regionHint: "Shows what fits your country.",
    noResults: "No country found. Please try another name.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "What the customer should know" },
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
