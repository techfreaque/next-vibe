export const translations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "built on next-vibe",
  },
  rail: {
    steps: {
      welcome: "Welcome",
      folder: "Folder",
      tools: "Tools",
      source: "Download",
      configure: "Configure",
      launch: "Launch",
      finish: "Done",
    },
    language: "Language",
    themeLight: "Light mode",
    themeDark: "Dark mode",
    version: "Version {{version}}",
  },
  common: {
    back: "Back",
    continue: "Continue",
    retry: "Try again",
    showDetails: "Show details",
    hideDetails: "Hide details",
    pending: "Waiting",
    working: "Working",
    done: "Done",
    failed: "Failed",
    skipped: "Skipped",
    copy: "Copy",
    copied: "Copied",
    recommended: "Recommended",
    whatNow: "How to fix it",
    noOutput: "No output yet.",
  },
  welcome: {
    title: "Your own AI platform. On your machine.",
    subtitle:
      "This installer sets up unbottled.ai in a few clicks. No terminal, no system password.",
    points: {
      tools: {
        title: "Get the tools",
        body: "Checks git and Bun. Installs what is missing into your user folder.",
      },
      folder: {
        title: "Download unbottled.ai",
        body: "Into a folder you pick. A standard copy, or a private one on your GitHub.",
      },
      run: {
        title: "Start and sign in",
        body: "Creates your admin login, connects your AI and opens unbottled.ai in your browser.",
      },
    },
    duration:
      "Takes 5 to 15 minutes, depending on your connection. Needs about 5 GB of free disk space.",
    start: "Start setup",
  },
  launcher: {
    resetDone: "New password saved. Sign in with it.",
    resetSave: "Save and restart",
    newPassword: "New admin password",
    resetPassword: "Reset admin password",
    updateFailed:
      "Update failed. Your copy has local changes or no connection.",
    updated: "Updated and running.",
    update: "Update",
    title: "unbottled.ai",
    subtitle: "Your copy on this computer.",
    folder: "Folder",
    address: "Address",
    running: "Running",
    stopped: "Not running",
    start: "Start unbottled.ai",
    starting: "Starting unbottled.ai",
    open: "Open unbottled.ai",
    stop: "Stop",
    failed: "unbottled.ai did not start.",
    another: "Set up another copy",
  },
  folder: {
    useInside: "Use a new folder inside it",
    title: "Where should unbottled.ai live?",
    subtitle:
      "Pick a new or empty folder. An existing unbottled.ai folder works too: setup continues with it and overwrites nothing.",
    label: "Install folder",
    browse: "Browse",
    pickerTitle: "Choose the unbottled.ai folder",
    status: {
      new: "New folder. It gets created for you.",
      empty: "Empty folder. Ready to go.",
      checkout:
        "unbottled.ai is already here. Your files stay as they are, setup continues with this copy.",
      occupied:
        "This folder has other files in it. Pick an empty folder or a new one.",
      file: "This is a file, not a folder. Pick another location.",
      unwritable:
        "You cannot write to this location. Pick a folder in your home directory.",
    },
  },
  tools: {
    title: "Getting the tools",
    subtitle:
      "unbottled.ai needs git and Bun. Anything missing is installed into your user folder, without admin rights.",
    git: {
      title: "git",
      body: "Downloads unbottled.ai and its updates.",
    },
    bun: {
      title: "Bun",
      body: "Runs unbottled.ai. Fast JavaScript runtime.",
    },
    ready: "Both tools are ready.",
  },
  source: {
    preparing: "Preparing the download",
    subtitleRunning: "Downloading. You can keep working, this runs on its own.",
    title: "Download unbottled.ai",
    subtitle: "Pick the kind of copy. Most people want the standard one.",
    public: {
      title: "Standard copy",
      body: "Downloads unbottled.ai from GitHub. Get updates any time.",
    },
    private: {
      title: "Private copy on your GitHub",
      body: "For people who change the code. Needs a free GitHub account. Updates still flow in.",
      noAccount: "No GitHub account? Create one",
    },
    summary: {
      public: "Standard copy from GitHub",
      private: "Private copy on your GitHub: {{repo}}",
    },
    existing: "Using the unbottled.ai copy already in {{dir}}.",
    github: {
      checking: "Checking GitHub sign-in",
      missing:
        "The GitHub CLI is not installed yet. The installer downloads it into your user folder.",
      install: "Get GitHub CLI",
      installing: "Downloading GitHub CLI",
      installFailed: "GitHub CLI download failed: {{error}}",
      signInTitle: "Sign in to GitHub",
      signInBody:
        "Approve this installer on github.com. Nothing is stored by unbottled.ai.",
      signIn: "Sign in with GitHub",
      codeLabel: "Your one-time code",
      openGithub: "Copy code and open GitHub",
      waiting: "Waiting for your approval on github.com",
      signInFailed: "GitHub sign-in did not finish. Try again.",
      signedIn: "Signed in as {{user}}",
      repoName: "Repository name",
      repoHint: "Created as a private repository on your account.",
      repoInvalid: "Use letters, numbers, dots, dashes or underscores.",
      needSignIn: "Sign in to GitHub first.",
    },
    progress:
      "{{received}} of about {{total}} MB, {{speed}} MB/s, about {{minutes}} min left",
    progressReceived: "{{received}} of about {{total}} MB",
    cancel: "Cancel",
    cancelled: "Download cancelled. The partial files were removed.",
    start: "Download",
    startPrivate: "Download and create private copy",
    tasks: {
      clone: {
        title: "Download unbottled.ai",
        body: "About 1 GB.",
      },
      github: {
        title: "Create private copy",
        body: "New private repository, then upload.",
      },
      dependencies: {
        title: "Install packages",
        body: "The libraries unbottled.ai runs on.",
      },
    },
    ready: "unbottled.ai is downloaded and ready to configure.",
  },
  configure: {
    title: "Make it yours",
    subtitle:
      "Your AI and your admin login. Stored only in your unbottled.ai folder.",
    admin: {
      title: "Admin login for your copy",
      body: "A new login for unbottled.ai on this computer. Not your unbottled.ai account.",
      email: "Email",
      emailPlaceholder: "you@example.com",
      password: "Password",
      passwordPlaceholder: "At least 8 characters",
      show: "Show password",
      hide: "Hide password",
      useAccountEmail: "Use my unbottled.ai email",
    },
    ai: {
      title: "AI connection",
      unbottled: {
        title: "unbottled.ai account",
        short: "Your credits, every model",
        body: "The account you already use on unbottled.ai. No API keys to manage.",
        email: "unbottled.ai email",
        password: "unbottled.ai password",
        signup: "No account yet? Create one for free",
      },
      openrouter: {
        title: "OpenRouter key",
        short: "Bring your own key",
        body: "Pay OpenRouter directly for what you use.",
        key: "API key",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "Get a key on openrouter.ai",
      },
      later: {
        title: "Set up later",
        short: "Connect in the app",
        body: "Start without AI. Connect a provider in the app any time.",
      },
    },
    keep: {
      title: "Keep my current settings",
      body: "This folder is already configured. Leave the admin login and AI keys as they are.",
    },
    checking: "Checking your unbottled.ai login",
    errors: {
      email: "Enter a valid email address.",
      password: "Use at least 8 characters.",
      unbottled: "Enter your unbottled.ai email and password.",
      unbottledInvalid: "Wrong email or password for unbottled.ai.",
      unbottledUnreachable:
        "Could not reach unbottled.ai right now. Continue and connect later in the app, or try again.",
      openrouter: "Paste your OpenRouter API key.",
    },
    submit: "Save and start",
  },
  launch: {
    title: "Starting unbottled.ai",
    subtitle:
      "The first start compiles everything once. Give it a minute or two.",
    tasks: {
      config: {
        title: "Save settings",
        body: "Saved in your unbottled.ai folder.",
      },
      server: {
        title: "Start unbottled.ai",
        body: "Runs on this computer only.",
      },
      account: {
        title: "Connect unbottled.ai",
        body: "Links your account to this copy.",
      },
    },
    accountFailed:
      "Could not connect your unbottled.ai account. Check email and password, or connect later in the app.",
    skipAccount: "Connect later",
    ready: "unbottled.ai is running.",
  },
  finish: {
    title: "unbottled.ai is running",
    subtitle: "Open it and sign in with your admin login.",
    address: "Address",
    folder: "Folder",
    adminLogin: "Admin login",
    privateRepo: "Private repository",
    open: "Open unbottled.ai",
    openFolder: "Open folder",
    stop: "Stop unbottled.ai",
    stopped: "unbottled.ai is stopped. Open this installer again to start it.",
    close: "Close installer",
    background:
      'unbottled.ai keeps running after you close this window. With "Start when I log in" on, it is back after a restart too.',
  },
  autostart: {
    title: "Start when I log in",
    body: "unbottled.ai starts in the background after you sign in to your computer.",
  },
  errors: {
    generic: "Something went wrong.",
    unexpected: "Unexpected error: {{error}}",
  },
};
