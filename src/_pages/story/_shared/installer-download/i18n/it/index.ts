import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Download",
  title: "Si installa come qualsiasi altra app.",
  intro:
    "Un download. Una finestra ti guida nel resto. Niente Docker, niente file di configurazione, niente password di sistema.",
  detected: "Il tuo sistema",
  os: {
    windows: { name: "Windows", meta: "Windows 10 e 11, 64 bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Scarica per {{os}}",
  downloadButton: "Scarica",
  altBuild: "Versione {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "In arrivo",
  linuxHint:
    "Linux: consenti l'esecuzione come programma, poi fai doppio clic.",
  steps: {
    open: {
      title: "Apri l'installer",
      body: "Scegli la cartella in cui installare {{appName}}.",
    },
    install: {
      title: "Scarica tutto da solo",
      body: "git, Bun e {{appName}}. Nella tua cartella utente, con l'avanzamento in diretta sullo schermo.",
    },
    start: {
      title: "Accedi e parti",
      body: "Si apre nel browser. Crei il login admin, colleghi la tua IA ed è fatta.",
    },
  },
  footnote: "Circa 5 GB di spazio su disco, da 5 a 15 minuti.",
  pending:
    "Le prime build dell'installer stanno arrivando. Nel frattempo, il setup per sviluppatori qui sotto ti fa partire con tre comandi.",
  version: "Versione {{version}}",
  allReleases: "Tutte le release",
  developers: "Setup per sviluppatori",
};
