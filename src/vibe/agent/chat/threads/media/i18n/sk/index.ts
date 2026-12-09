import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Súbory z konverzácie",
  description:
    "Nájdi obrázky, videá, zvukové nahrávky a efekty vytvorené v tejto konverzácii. Najnovšie sa zobrazia ako prvé. Pri starších súboroch použi nextCursor ako cursor.",
  threadId: "ID konverzácie",
  threadIdDescription:
    "Pre túto konverzáciu nechaj prázdne. Ak chceš súbory z inej konverzácie, ku ktorej máš prístup, zadaj jej ID.",
  type: "Typ súboru",
  cursor: "Kurzor strany",
  limit: "Súbory na stranu",
  rootFolderId: "Hlavný priečinok",
  url: "URL súboru",
  model: "Model",
  promptSummary: "Stručné zadanie",
  messageId: "ID správy",
  createdAt: "Vytvorené",
  credits: "Kredity",
  empty: "Výberu nezodpovedajú žiadne vygenerované súbory.",
  older: "Staršie súbory",
  open: "Otvoriť súbor",
  success: "Súbory načítané",
  validation: "Skontroluj ID konverzácie a nastavenia strany.",
  unauthorized: "Ak chceš otvoriť túto konverzáciu, prihlás sa.",
  forbidden: "K tejto konverzácii nemáš prístup.",
  notFound: "Konverzácia sa nenašla.",
  server: "Vygenerované súbory sa nepodarilo načítať.",
  network: "Skontroluj pripojenie a skús to znova.",
  image: "Obrázky",
  video: "Videá",
  audio: "Audio",
  sound: "Zvukové efekty",
};
