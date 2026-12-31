export const translations = {
  meta: {
    title: "Set up {{appName}}",
    description: "First-run setup for your self-hosted instance.",
  },
  stepOf: "Step {{current}} of {{total}}",
  back: "Back",
  continue: "Continue",
  getKey: "Get a key",
  restart: {
    title: "Applying your settings",
    reload: "Reload page",
  },
  welcome: {
    title: "Your instance is running.",
    inProgress:
      "Setup has started on this instance. Sign in as admin to finish it.",
    start: "Start setup",
    signIn: "Sign in as admin",
  },
  readOnly: {
    title: "Settings are read-only here",
    body: "This instance takes its settings from the deployment environment, so this page cannot save them. Set them where you deploy, then restart.",
  },
  admin: {
    title: "Create the administrator",
    shippedPassword:
      "This installation still had the password it was shipped with. Everyone can look that one up, so it no longer works. Set your own and continue. Your data stays.",
    body: "This account runs the whole installation. Choose your own email and password.",
    code: "One-time code",
    codeHint:
      "The server log shows it with the link to this page. It changes at every start.",
    email: "Email",
    password: "Password",
    confirm: "Repeat password",
    save: "Save and continue",
    saving: "Creating the account",
    created: "Administrator created",
    log: "Nobody owns this installation yet. One-time code: {{code}} Create the administrator here: {{url}}",
    errors: {
      code: "This code is wrong. Copy it from the server log.",
      newCode: "Too many tries. The server log now shows a new code.",
      emailTaken: "Another account uses this email. Take a different one.",
      closed:
        "This installation already has an administrator. Sign in instead.",
      failed: "The account could not be created. The server log shows why.",
      email: "Enter a valid email address.",
      passwordShort: "Use at least 8 characters.",
      passwordDefault: "Pick your own password, not the default one.",
      mismatch: "The passwords do not match.",
    },
  },
  ai: {
    title: "Who answers in the chat?",
    body: "The chat needs a model that answers. One way is enough, you can add more at any time.",
    question: "Choose one way",
    another: "Add another way",
    connected: "Connected: {{names}}",
    problem: "Not answering: {{names}}. Check the key and the balance there.",
    provider: "Which provider?",
    later: "Do this later",
    account: {
      title: "An unbottled.ai account",
      hint: "One sign-in, all models, paid with the credits of that account.",
    },
    key: {
      title: "Your own key from a provider",
      hint: "You pay the provider directly.",
    },
    server: {
      title: "Your own AI server",
      hint: "The models run on your hardware. Nothing leaves your network.",
    },
    all: {
      title: "Show all ways",
      hint: "Keys for images, voice and web search, subscriptions and other instances.",
    },
  },
  mail: {
    title: "Which mailbox sends the mails?",
    body: "Without one, nobody gets a password reset or an invoice by mail. You can do this later.",
  },
  extras: {
    skipFinish: "Skip and finish",
    finish: "Finish setup",
    errors: {
      s3Incomplete:
        "S3 storage needs the endpoint, region, bucket and both keys.",
    },
  },
  done: {
    title: "You're set.",
    body: "Your instance is configured and belongs to you.",
    admin: "Admin login: {{email}}",
    aiUnbottled: "AI: your unbottled.ai account",
    aiKeys: "AI: your own provider keys",
    aiClaude: "AI: Claude Code on this machine",
    aiNone:
      "No AI connected yet. Chat needs one provider. Add it any time in the admin settings.",
    start: "Start chatting",
    later: "Everything here can be changed later in the admin settings.",
  },
};
