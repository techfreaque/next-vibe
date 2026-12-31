import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zvýšiť rozlíšenie videa",
  description:
    "Zvýšte rozlíšenie hotového videa. Pred spustením si pozrite cenu.",
  source: "Pôvodné video",
  sourceHelp:
    "Vložte cestu k uloženému súboru alebo priamy odkaz HTTPS na video.",
  resolution: "Výstupné rozlíšenie",
  credits: "Kredity",
  maxCreditsHelp:
    "Ak chcete zistiť cenu bezplatne, nechajte toto pole prázdne. Spracovanie spustíte zadaním uvedeného počtu kreditov.",
  result: "Video vo vyššom rozlíšení",
  failed: "Rozlíšenie videa sa nepodarilo zvýšiť.",
  unavailable: "Zvyšovanie rozlíšenia videa nie je v tejto inštancii dostupné.",
  sourceFailed:
    "Vyberte video, ku ktorému máte prístup, s veľkosťou najviac {{limit}} MB.",
  sourceTooLarge:
    "Video má {{size}} MB. Zvýšiť rozlíšenie sa dá pri súboroch do {{limit}} MB.",
  invalidClip:
    "Vyberte video MP4, MOV alebo WebM s dĺžkou do {{seconds}} sekúnd.",
  quoteChanged:
    "Odhadovaná cena je teraz {{credits}} kreditov. Overte si ju znova.",
  preview: "Zistiť cenu",
  confirm: "Zvýšiť rozlíšenie",
  running: "Spracúva sa…",
  quoted: "Odhadovaná cena: {{credits}} kreditov",
  charged: "Odpočítané kredity: {{credits}}",
  download: "Stiahnuť video",
  higherResolution: "Vyberte vyššie rozlíšenie, než má pôvodné video.",
  dimensions: "Rozmery videa: {{width}} × {{height}}",
  resultUnavailable: "Odkaz na hotové video nie je dostupný.",
};
