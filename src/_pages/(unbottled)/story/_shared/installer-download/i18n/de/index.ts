import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Download",
  title: "Installieren wie jede andere App.",
  intro:
    "Ein Download. Ein Fenster führt dich durch den Rest. Kein Docker, keine Konfigurationsdateien, kein Systempasswort.",
  detected: "Dein System",
  os: {
    windows: { name: "Windows", meta: "Windows 10 und 11, 64-Bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Für {{os}} herunterladen",
  downloadButton: "Herunterladen",
  altBuild: "{{arch}}-Version",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Bald verfügbar",
  linuxHint: "Linux: als Programm ausführen erlauben, dann doppelklicken.",
  steps: {
    open: {
      title: "Installer öffnen",
      body: "Wähle den Ordner, in dem du {{appName}} installieren möchtest.",
    },
    install: {
      title: "Er holt sich alles",
      body: "git, Bun und {{appName}}. In deinen Benutzerordner, mit Live-Fortschritt auf dem Bildschirm.",
    },
    start: {
      title: "Anmelden und los",
      body: "Es öffnet sich im Browser. Admin-Login anlegen, KI verbinden, fertig.",
    },
  },
  footnote: "Rund 5 GB Speicherplatz, 5 bis 15 Minuten.",
  pending:
    "Die ersten Installer-Builds sind unterwegs. Bis dahin bringt dich das Entwickler-Setup unten mit drei Befehlen ans Laufen.",
  version: "Version {{version}}",
  allReleases: "Alle Releases",
  developers: "Entwickler-Setup",
};
