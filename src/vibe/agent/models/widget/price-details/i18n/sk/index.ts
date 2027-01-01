import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Kredity za odpoveď",
    picture: "Kredity za obrázok",
    clip: "Kredity za skladbu",
    video: "Kredity za video",
    voice: "Kredity za čítanie nahlas",
    sound: "Kredity za prepis reči",
  },
  example: {
    chat: "Tvoja ďalšia správa tu",
    short: "Krátka otázka",
    long: "Odpoveď v dlhom chate",
    tools: "Úloha s hľadaním na webe alebo súbormi",
    fixed: "Každá odpoveď, krátka aj dlhá",
    fixedTools: "Odpoveď s jedným hľadaním na webe",
    picture: "Jeden obrázok",
    pictures: "Desať obrázkov",
    clip: "Jedna skladba",
    clips: "Päť skladieb",
    seconds: "{{count}} s videa",
    message: "Krátka správa",
    minuteSpeech: "Minúta reči",
    minuteSound: "Minúta zvuku",
    minutesSound: "Desať minút zvuku",
  },
  note: {
    answerCached:
      "Dlhé chaty stoja viac, lebo model pri každej odpovedi číta všetko znova. Čo už čítal, stojí o {{percent}} menej.",
    answer:
      "Dlhé chaty stoja viac, lebo model pri každej odpovedi číta všetko znova.",
    fixed:
      "Na dĺžke nezáleží. Každé hľadanie na webe alebo súbor je ďalší krok a stojí znova toľko isto.",
    picture: "Platíš za obrázok. Na dĺžke textu nezáleží.",
    clip: "Platíš za skladbu. Na dĺžke textu nezáleží.",
    video: "Platíš za sekundu. Vyššie rozlíšenie môže stáť viac.",
    voice: "Platíš za každý prečítaný znak.",
    sound: "Platíš za sekundu zvuku.",
    soundVaries:
      "Konečná cena sa môže trochu líšiť: účtujeme toľko, koľko nahlási poskytovateľ.",
    free: "Tento model je zadarmo. Nestojí žiadne kredity.",
    unknown: "Cenu tohto modelu nepoznáme.",
  },
  rates: {
    title: "Za 1 milión tokenov (750 000 slov)",
    reads: "Čítanie",
    cached: "Opakované čítanie",
    stores: "Uloženie na opakované čítanie",
    writes: "Písanie",
    draws: "Kreslenie",
    characters: "1 000 znakov",
  },
  unknown: "Cena neznáma",
};
