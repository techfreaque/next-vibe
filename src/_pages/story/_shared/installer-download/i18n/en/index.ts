export const translations = {
  eyebrow: "Download",
  title: "Install it like any other app.",
  intro:
    "One download. A window walks you through the rest. No Docker, no config files, no system password.",
  detected: "Your system",
  os: {
    windows: { name: "Windows", meta: "Windows 10 and 11, 64-bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Download for {{os}}",
  downloadButton: "Download",
  altBuild: "{{arch}} build",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Coming soon",
  linuxHint: "Linux: allow it to run as a program, then double-click.",
  steps: {
    open: {
      title: "Open the installer",
      body: "Choose the folder where you want to install {{appName}}.",
    },
    install: {
      title: "It fetches everything",
      body: "git, Bun and {{appName}}. Into your user folder, live progress on screen.",
    },
    start: {
      title: "Sign in and go",
      body: "It opens in your browser. Create your admin login, connect your AI, done.",
    },
  },
  footnote: "About 5 GB of disk space, 5 to 15 minutes.",
  pending:
    "The first installer builds are on the way. Until then, the developer setup below gets you running in three commands.",
  version: "Version {{version}}",
  allReleases: "All releases",
  developers: "Developer setup",
};
