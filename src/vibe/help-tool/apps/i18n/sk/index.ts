import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aplikácie",
  description: "Pridajte, čo potrebujete, a ostatné odoberte.",
  search: "Aplikácia alebo vaša práca, napríklad: pekáreň",
  noMatch: "Týmto slovám nič nezodpovedá. Tu je všetko:",
  setsTitle: "Hotové balíky",
  setsHelp:
    "Balík označí aplikácie vhodné pre vašu prácu. O každej rozhodnete skôr, než sa niečo zmení.",
  firstDayLabel: "V prvý deň:",
  onlyYou:
    "Odobratím aplikáciu skryjete len sebe. Údaje zostanú a kedykoľvek ju môžete pridať späť.",
  forEveryone: "Ak ju nemá používať nikto, otvorte jej kartu a vypnite ju.",
  open: "Otvoriť",
  add: "Pridať",
  remove: "Odobrať u mňa",
  more: "Viac o: {{app}}",
  hidden: "Skrytá pre teba",
  off: "Vypnutá pre všetkých",
  contains: "Čo obsahuje",
  installation: "Pre celú inštaláciu",
  switchOff: "Vypnúť pre všetkých",
  switchOffHelp:
    "Potom ju tu nikto neotvorí. Údaje zostanú a vrátia sa, len čo ju znova zapnete.",
  switchOffAlso: "Spolu s ňou sa vypne: {{names}}",
  switchOnHelp:
    "Pridaním ju tu zapnete pre všetkých. Staršie údaje sa hneď vrátia.",
  switchOnAlso: "Pre všetkých sa zapne aj: {{names}}",
  belongs: "Táto aplikácia patrí ku každej inštalácii. Môžete si ju skryť.",
  locked: "Na tomto serveri nikto nemôže vypnúť aplikácie pre všetkých.",
  marked: "Označené ({{count}}): {{names}}",
  markedNone: "Zatiaľ nič nie je označené.",
  yours: "Už máte",
  haveAll: "Všetky vybrané aplikácie už máte.",
  adds: "Pridajú sa aplikácie ({{count}}): {{names}}",
  addsOne: "Pridá sa 1 aplikácia: {{name}}",
  addCount: "Pridať aplikácie ({{count}})",
  addOne: "Pridať 1 aplikáciu",
  clear: "Zrušiť výber",
  cancel: "Zrušiť",
  save: "Uložiť moje aplikácie",
  error: "Nepodarilo sa uložiť. Skúste to znova.",
  unavailable: "Aplikácie sa nepodarilo načítať.",
  retry: "Skúsiť znova",
  step: {
    title: "Čo chcete prevádzkovať?",
    body: "Vyberte najvhodnejší balík alebo viac a označte či zrušte ktorúkoľvek aplikáciu. Všetko zmeníte neskôr v Nastaveniach, Aplikácie.",
    next: "Pokračovať",
    skip: "Zatiaľ preskočiť",
  },
  sets: {
    shop: {
      name: "Obchod alebo kaviareň",
      sentence: "Predávate cez pult.",
      firstDay: "Pridajte produkt, otvorte pokladňu, predajte ho.",
      words:
        "obchod, pekáreň, kaviareň, reštaurácia, bar, stánok, pokladňa, pult, sklad, kaderníctvo",
    },
    freelancer: {
      name: "Živnostník",
      sentence: "Pracujete pre zákazníkov a papiere si vybavujete sami.",
      firstDay: "Vystavte prvú faktúru.",
      words:
        "živnostník, freelancer, faktúra, faktúry, zákazníci, grafik, fotograf, textár, kouč, prekladateľ",
    },
    trades: {
      name: "Remeslá a opravy",
      sentence: "Naceníte prácu, urobíte ju u zákazníka a pošlete faktúru.",
      firstDay: "Napíšte prvú cenovú ponuku.",
      words:
        "inštalatér, elektrikár, stolár, maliar, murár, strechár, dielňa, mechanik, oprava, remeselník, stavba, záhradník",
    },
    agency: {
      name: "Agentúra",
      sentence: "Tím pracuje na projektoch a fakturuje hodiny.",
      firstDay: "Založte projekt a zapíšte prvé hodiny.",
      words:
        "agentúra, marketing, dizajn, štúdio, web, poradenstvo, konzultanti, projekty, hodiny, tím, architekti, inžinieri, reklama",
    },
    wholesale: {
      name: "Veľkoobchod a e-shop",
      sentence: "Nakupujete tovar, skladujete ho a posielate objednávky.",
      firstDay: "Zadajte prvú objednávku.",
      words:
        "veľkoobchod, distribútor, obchod, sklad, doprava, e-shop, eshop, dovoz, vývoz, dodávateľ, objednávky, logistika",
    },
    practice: {
      name: "Ordinácia alebo kancelária",
      sentence:
        "Staráte sa o pacientov alebo klientov, vediete ich spisy a fakturujete.",
      firstDay: "Pridajte prvého pacienta alebo klienta.",
      words:
        "lekár, zubár, ordinácia, terapeut, fyzioterapia, psychológ, veterinár, právnik, advokát, notár, pacienti, klinika",
    },
    townHall: {
      name: "Obecný úrad",
      sentence: "Občania sa pýtajú, úrad odpovedá a každú vec založí.",
      firstDay: "Odpovedzte na prvú žiadosť.",
      words:
        "obec, mesto, úrad, radnica, občania, správa, samospráva, starosta, primátor, škola",
    },
    club: {
      name: "Združenie alebo klub",
      sentence:
        "Staráte sa o členov, vyberáte príspevky a posielate im novinky.",
      firstDay: "Pridajte prvého člena.",
      words:
        "združenie, klub, členovia, príspevky, dary, šport, farnosť, cirkev, nadácia, dobrovoľníci",
    },
    creator: {
      name: "Tvorca",
      sentence: "Publikujete, získavate publikum a zarábate na tom.",
      firstDay: "Pozrite si svojich čitateľov a napíšte im.",
      words:
        "tvorca, bloger, youtube, podcast, influencer, autor, newsletter, video, streamer, umelec, hudobník, obsah",
    },
    privateAi: {
      name: "Vlastná AI",
      sentence: "AI chat pre vás a váš tím, ktorý pozná vaše súbory.",
      firstDay: "Pýtajte sa na vlastné súbory.",
      words: "chat, chatgpt, asistent, tím, súbory, súkromná, ai",
    },
    developer: {
      name: "Vývojár",
      sentence: "Staviate vlastnú aplikáciu a potrebujete len AI.",
      firstDay:
        "Nechajte si postaviť nástroj: bude z neho stránka, príkaz aj API.",
      words: "vývojár, kód, programovanie, aplikácia, api, softvér, framework",
    },
    wholeCompany: {
      name: "Celá firma",
      sentence:
        "Predaj, nákup, sklad, projekty, ľudia a účtovníctvo na jednom mieste.",
      firstDay: "Vystavte faktúru a nájdite ju v účtovníctve.",
      words:
        "firma, podnik, spoločnosť, erp, všetko, účtovníctvo, zamestnanci, sklad",
    },
  },
};
