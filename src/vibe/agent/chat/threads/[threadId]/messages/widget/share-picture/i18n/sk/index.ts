import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zdieľať ako obrázok",
  hint: "Ťuknutím správu vynecháte alebo vrátite späť. Obrázok vzniká vo vašom zariadení, nič sa nenahráva.",
  preview: "Náhľad obrázka",
  above: "Viac vyššie",
  below: "Viac nižšie",
  loading: "Načítava sa…",
  you: "Vy",
  onlyAttachment: "Príloha",
  quick: {
    answer: "Táto odpoveď",
    screen: "Čo vidím",
    all: "Všetky načítané ({{count}})",
  },
  none: "Vyberte aspoň jednu správu.",
  making: "Obrázok sa vytvára…",
  one: "Hotovo. V obrázku je všetko, čo ste vybrali.",
  several:
    "Na jeden obrázok je to príliš dlhé, počet obrázkov: {{count}}. Delia sa medzi správami, nikdy nie uprostred. Kopírovať sa dá len jeden obrázok.",
  small:
    "Jedna správa je dlhšia, než môže byť obrázok. Je celá, ale menším písmom.",
  long: "Hotovo. Četovacie aplikácie taký dlhý obrázok zmenšia. Ako súbor zostane ostrý.",
  dark: "Tmavý obrázok",
  attachments: "Zobraziť priložený obrázok",
  referral: "Zobraziť váš odporúčací odkaz",
  thread: "Zobraziť odkaz na tento čet",
  share: "Zdieľať",
  save: "Uložiť",
  copy: "Kopírovať",
  copied: "Skopírované",
  retry: "Skúsiť znova",
  failed: {
    make: "Obrázok sa nepodarilo vytvoriť.",
    copy: "Prehliadač nepovolil kopírovanie. Obrázok si radšej uložte.",
    share: "Ponuka zdieľania sa neotvorila. Obrázok si radšej uložte.",
  },
};
