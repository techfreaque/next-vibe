import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Stiahnutie",
  title: "Inštaluje sa ako každá iná aplikácia.",
  intro:
    "Jedno stiahnutie. Zvyškom ťa prevedie okno inštalátora. Žiadny Docker, žiadne konfiguračné súbory, žiadne systémové heslo.",
  detected: "Tvoj systém",
  os: {
    windows: { name: "Windows", meta: "Windows 10 a 11, 64-bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Stiahnuť pre {{os}}",
  downloadButton: "Stiahnuť",
  altBuild: "Verzia pre {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Už čoskoro",
  linuxHint: "Linux: povoľ spúšťanie ako program a potom dvakrát klikni.",
  steps: {
    open: {
      title: "Otvor inštalátor",
      body: "Vyber priečinok, do ktorého chceš nainštalovať {{appName}}.",
    },
    install: {
      title: "Všetko si stiahne sám",
      body: "git, Bun a {{appName}}. Do tvojho používateľského priečinka, s priebehom naživo na obrazovke.",
    },
    start: {
      title: "Prihlás sa a začni",
      body: "Otvorí sa v prehliadači. Vytvoríš si prihlásenie správcu, pripojíš AI a hotovo.",
    },
  },
  footnote: "Približne 5 GB miesta na disku, 5 až 15 minút.",
  pending:
    "Prvé verzie inštalátora sú na ceste. Dovtedy ťa nastavenie pre vývojárov nižšie rozbehne tromi príkazmi.",
  version: "Verzia {{version}}",
  allReleases: "Všetky vydania",
  developers: "Nastavenie pre vývojárov",
};
