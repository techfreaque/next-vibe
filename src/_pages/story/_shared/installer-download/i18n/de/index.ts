import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Download",
  title: "Installieren wie jede andere App.",
  intro:
    "Ein Download. Ein Fenster führt dich durch den Rest. Kein Terminal, kein Systempasswort.",
  detected: "Dein System",
  os: {
    windows: { name: "Windows", meta: "Windows 10 und 11, 64-Bit" },
    macos: { name: "macOS", meta: "Apple silicon und Intel" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Für {{os}} herunterladen",
  appleSilicon: "Apple silicon",
  intel: "Intel",
  size: "{{size}} MB",
  comingSoon: "Bald verfügbar",
  linuxHint: "Als Programm ausführen erlauben, dann doppelklicken.",
  steps: {
    open: {
      title: "Installer öffnen",
      body: "Ordner wählen. Mehr musst du nicht entscheiden.",
    },
    install: {
      title: "Er holt sich alles",
      body: "git, Bun und {{appName}}. In deinen Benutzerordner, mit Live-Fortschritt auf dem Bildschirm.",
    },
    start: {
      title: "Anmelden und los",
      body: "Admin-Login, dein {{appName}}-Konto, fertig. Es öffnet sich in deinem Browser.",
    },
  },
  footnote: "Rund 5 GB Speicherplatz, 5 bis 15 Minuten.",
  pending:
    "Die ersten Installer-Builds sind unterwegs. Bis dahin bringt dich das Entwickler-Setup unten mit drei Befehlen ans Laufen.",
  version: "Version {{version}}",
  allReleases: "Alle Releases",
  developers: "Entwickler-Setup",
};
