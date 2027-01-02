import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Načítať súbor",
    titleShort: "Načítať súbor",
    description:
      "Otvor ktorýkoľvek svoj súbor: poznámky, chaty, spomienky, skilly alebo úlohy.",
    aiDescription:
      "Otvorí ľubovoľný súbor vrátane poznámok, vlákien, spomienok, zručností alebo úloh. Odkazy na stiahnutie: vždy ich uvádzaj ako markdown odkaz [názov súboru](url), nikdy v spätných apostrofoch ani v bloku kódu. Odkaz funguje v prehliadači prihláseného používateľa (cookie), po kliknutí alebo v novej karte; nie je určený pre nástroje fetch ani iné relácie.",
    dynamicTitle: "Načítať {{path}}",
    status: {
      loading: "Číta sa…",
      done: "Načítané",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Cesta",
        description:
          "Cesta k súboru. Použi koreňový priečinok svojho jazyka. V slovenčine napríklad /pamäte/ alebo /dokumenty/. Príklad: /dokumenty/notes/ideas.md. Vždy celá cesta k súboru od koreňa, nikdy priečinok (pre priečinky použi cortex-list) ani len názov súboru.",
      },
      startLine: {
        label: "Začiatočný riadok",
        description:
          "Čítanie sa začne na tomto riadku. Riadky sa počítajú od 1.",
      },
      startByte: {
        label: "Počiatočný bajt",
        description:
          "Ak chcete pokračovať uprostred riadka, použite počiatočný bajt z predchádzajúcej strany.",
      },
      maxLines: {
        label: "Maximálny počet riadkov",
        description:
          "Najvyšší počet riadkov. Ak chcete zobraziť celý krátky súbor, nechajte pole prázdne.",
      },
      endLine: {
        label: "Posledný riadok",
        description: "Čítať po tento riadok vrátane. Použi namiesto maxLines.",
      },
      query: {
        label: "Hľadať v súbore",
        description:
          "Zobrazí len časti, ktoré zodpovedajú tomuto textu alebo regexu.",
      },
      download: {
        label: "Stiahnuť",
        description: "Vráti samotný súbor namiesto zobrazenia",
      },
    },
    submitButton: {
      label: "Načítať",
      loadingText: "Číta sa…",
    },
    download: {
      label: "Stiahnuť súbor",
    },
    missingDownload: {
      title: "Súbor sa nenašiel",
      description: "Súbor {{path}} neexistuje.",
      filesHeading: "Súbory v priečinku {{folder}}:",
      noFiles: "Priečinok {{folder}} neobsahuje žiadne súbory.",
      openCortex: "Otvoriť Cortex",
    },
    emptyFile: "Tento súbor je prázdny.",
    query: {
      matched:
        'Len časti, ktoré zodpovedajú "{{query}}", najlepšie ako prvé. Bez query si prečítaš súbor.',
      noMatch: '"{{query}}" nič nezodpovedá. Toto je súbor bez vyhľadávania.',
    },
    resolvedByName:
      "Na ceste {{requested}} nie je žiadny súbor. Jediný súbor s týmto názvom je {{path}} a zobrazuje sa tu. Odteraz používaj túto celú cestu.",
    partial: {
      tooLarge:
        "Súbor je väčší než to, čo vidíš: toto je len jeho začiatok. Ďalšie časti prečítaš príkazom, napríklad sed -n alebo tail.",
      notText:
        "Tento súbor nie je text v UTF-8: niektoré znaky sa zobrazujú zle. Tu sa upraviť nedá.",
    },
    response: {
      coverage: { content: "Prečítané v tejto konverzácii" },
      path: { content: "Cesta" },
      content: { content: "Obsah" },
      size: { text: "Veľkosť" },
      truncated: { text: "Skrátené" },
      page: { content: "Rozsah strany", next: "Čítať ďalej" },
      totalLines: { text: "Riadky" },
      readonly: { text: "Iba na čítanie" },
      pinned: { text: "Pripnuté" },
      pinFits: { text: "Zmestí sa do promptu" },
      nodeType: { text: "Typ" },
      updatedAt: { content: "Aktualizované" },
      lastChange: { content: "Naposledy zmenil" },
      link: { content: "Odkaz do poznámok" },
      links: { content: "Prepojené súbory" },
      usedIn: { content: "Použité v" },
      downloadUrl: { content: "Odkaz na stiahnutie" },
      note: { content: "Poznámka" },
    },
    archive: {
      missingFile: "CHYBAJUCE-SUBORY.txt",
      missing:
        "Tieto súbory sa nepodarilo prečítať, preto v tomto zipe chýbajú:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} je pred startLine {{startLine}}. Pošli endLine rovný startLine alebo neskorší, alebo použi maxLines.",
      isDirectory:
        "{{path}} je priečinok. Zobraz jeho súbory cez cortex-list a potom si jeden prečítaj.",
      pathEncoding:
        "Skopírujte cestu k súboru z cortex-list. Zachovajte medzery a nepoužívajte kódy URL ako %20.",
      isDirectoryNoList:
        "{{path}} je priečinok. Prečítaj si jeden z jeho súborov cez celú cestu.",
      pathEncodingNoList:
        "Použi cestu k súboru presne tak, ako je napísaná: zachovaj medzery a vynechaj kódy URL ako %20.",
      validation: { title: "Neplatný vstup", description: "Skontroluj cestu." },
      network: { title: "Offline", description: "So serverom sa nedá spojiť" },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Bez prístupu",
        description: "Nemáš oprávnenie na čítanie.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Na tejto ceste sa nič nenašlo.",
        noMatch:
          "Na ceste {{path}} nie je žiadny súbor a žiadny súbor sa nevolá {{name}}. Zavolaj cortex-list s cestou {{folder}}, pozri sa, čo tam je, a potom načítaj presnú cestu.",
        noMatchNoList:
          "Na ceste {{path}} nie je súbor a žiadny súbor sa nevolá {{name}}. Vyžiadaj si presnú cestu alebo kópiu súboru.",
        nearbyFiles:
          "Na ceste {{path}} nie je súbor. Existujúce súbory v blízkych priečinkoch. Ak medzi nimi nájdete hľadaný súbor, prečítajte ho pomocou presnej cesty:\n{{files}}",
        candidates:
          "Na ceste {{path}} nie je žiadny súbor. Súbory s názvom {{name}}: {{candidates}}. Načítaj znova s celou cestou k správnemu súboru.",
      },
      server: { title: "Chyba servera", description: "Niečo sa pokazilo." },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo." },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: { title: "Konflikt", description: "Verzie sa nezhodujú" },
    },
    success: {
      title: "Načítané",
      description: "Súbor načítaný",
    },
  },
};
