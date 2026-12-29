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
    body: "Lock it down with your own admin login, connect an AI and you're chatting. Takes two minutes.",
    inProgress:
      "Setup has started on this instance. Sign in as admin to finish it.",
    failed:
      "The built-in admin login did not work. If you already changed it, sign in with your own.",
    start: "Start setup",
    starting: "Starting",
    signIn: "Sign in as admin",
  },
  readOnly: {
    title: "Settings are read-only here",
    body: "This instance takes its settings from the deployment environment, so this page cannot save them. Set them where you deploy, then restart.",
  },
  admin: {
    confirm: "Repeat password",
    save: "Save and continue",
    errors: {
      email: "Enter a valid email address.",
      passwordShort: "Use at least 8 characters.",
      passwordDefault: "Pick your own password, not the default one.",
      mismatch: "The passwords do not match.",
    },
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
