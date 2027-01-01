// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/sk";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Čet",
  tags: {
    settings: "Nastavenia",
  },
  voices: {
    MALE: "Mužský hlas",
    FEMALE: "Ženský hlas",
  },
  enums: {
    viewMode: {
      linear: "Lineárne",
      threaded: "Vo vláknach",
      flat: "Ploché",
      debug: "Ladenie",
    },
    detailsDisplay: {
      auto: "Automaticky (otvorené, kým AI pracuje)",
      compact: "Kompaktne",
      expanded: "Vždy rozbalené",
      collapsed: "Vždy zbalené",
      answersOnly: "Len odpovede",
      hidden: "Skryté (len otázky a odpovede)",
    },
    provider: {
      AUTO: "Automaticky",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Automatizácia na pozadí",
    fields: {
      section: {
        label: "Sekcia",
      },
    },
    title: "Nastavenia",
    titleShort: "Nastavenia četu",
    description: "Načítaj nastavenia a predvoľby četu používateľa",
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Parametre požiadavky sú neplatné",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na prístup k nastaveniam sa musíš prihlásiť",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie pristupovať k tomuto zdroju",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nastavenia sa nenašli",
      },
      server: {
        title: "Chyba servera",
        description: "Pri načítaní nastavení došlo k chybe",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Došlo ku konfliktu s aktuálnym stavom",
      },
    },
    success: {
      title: "Hotovo",
      description: "Nastavenia sa načítali",
    },
  },
  post: {
    title: "Uložiť nastavenia",
    titleShort: "Uložiť nastavenia",
    description: "Uprav nastavenia a predvoľby četu používateľa",
    container: {
      title: "Nastavenia četu",
    },
    selectedModel: {
      label: "Vybraný model",
    },
    selectedSkill: {
      label: "Vybraná zručnosť",
    },
    activeFavoriteId: {
      label: "Aktívna obľúbená položka",
    },
    ttsLanguage: "Jazyk hlasu",
    sttLanguage: "Jazyk nahrávky",
    ttsAutoplay: {
      label: "Automatické čítanie nahlas",
    },
    viewMode: {
      label: "Režim zobrazenia",
    },
    conversationLength: {
      title: "Dĺžka konverzácie",
      description:
        "Nad týmto limitom sa staršie správy zhrnú: vyššia hodnota zachová viac z chatu doslovne a každá odpoveď stojí viac.",
      tooltipTitle: "Čo sa počíta do limitu",
      tooltipBody:
        "Všetko, čo AI číta pred odpoveďou, nielen vaše správy. Časť limitu zaberajú aj prílohy, skill a zoznam nástrojov. Ak by zhrnutie ušetrilo primálo, AI s ním počká.",
      tooltipModelCap: "Aktuálny model podporuje až {cap} tokenov.",
      default: "predvolené",
      tokens: "tokeny",
      modelMax: "maximum modelu",
      resetToDefault: "Obnoviť predvolenú hodnotu ({value})",
      cheaper: "nižšia cena",
      longer: "dlhšia",
      barCheap: "Nižšia cena · kratšia konverzácia",
      barBalanced: "Rovnováha medzi cenou a dĺžkou",
      barRich: "Dlhšia konverzácia · vyššia cena",
      barMax: "Najdlhšia konverzácia · najvyššia cena",
    },
    detailsDisplay: {
      label: "Uvažovanie a nástroje",
      description:
        "Ako sa v chate zobrazujú kroky uvažovania a volania nástrojov. Režim „Kompaktne“ zhrnie všetky kroky do jedného riadku nad odpoveďou.",
    },
    turnStepLimit: {
      save: "Uložiť",
      label: "Kroky na jedno kolo",
      description:
        "Koľko kôl volania nástrojov môže AI vykonať, kým sa pozastaví. Vyber hodnotu od 5 do 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Táto požiadavka by prekročila váš mesačný limit kreditov. Ak chcete spustiť ďalšie platené úlohy, zmeňte limit v nastaveniach.",
      label: "Mesačný limit kreditov",
      description:
        "Spoločný limit platí pre chaty, nástroje, volania API a podagentov účtovaných na tomto účte. Obnovuje sa vždy prvý deň mesiaca o 00:00 UTC.",
    },
    turnCreditLimit: {
      label: "Kredity na jedno kolo",
      description:
        "Koľko kreditov môže jedna odpoveď minúť aj s volaniami nástrojov, kým sa AI pozastaví. 0 znamená bez limitu.",
      save: "Uložiť",
      noLimit: "Bez limitu",
    },
    codingAgent: {
      label: "Programátorský agent",
      description: "Píše a upravuje kód, keď ho chat potrebuje.",
      choose: "Vyberte agenta",
      skillDefault: "Predvolený model Vibe Coder",
      consentMissing:
        "Zapnite „Necenzurované modely“, aby sa dal použiť tento model.",
      subscription: "Vaše predplatné {{name}}",
      signedOut:
        "{{name}}: ste odhlásení. Prihláste sa znova alebo vyberte iného agenta.",
      usedNext: "použije sa ako ďalší",
      accounts: "Účty",
      connect: "Pripojiť",
      notConnected: "Použite svoj plán {{plan}} namiesto kreditov.",
      favoriteGone:
        "Táto obľúbená položka bola odstránená. Vyberte iného agenta.",
      modelGone: "Tento model už nie je dostupný. Vyberte iný.",
      openCodeGone: "OpenCode už nemá žiadny model. Vyberte iného agenta.",
      optionUnsupported: "Tento model toto nastavenie nepodporuje.",
      folderMissing:
        "Priečinok {{folder}} na tomto počítači neexistuje. Skontrolujte cestu.",
      subscriptionsFailed: "Vaše predplatné sa nepodarilo načítať.",
      retry: "Skúsiť znova",
      quota: {
        left: "tento týždeň zostáva {{percent}} %",
        usedUp: "vyčerpané do {{time}}",
      },
      sections: {
        subscriptions: "Vaše predplatné",
        favorites: "Obľúbené",
        credits: "Platené kreditmi",
      },
      options: {
        fromFavorite: "Ako v obľúbenej položke",
        noFolder: "Bez priečinka projektu",
      },
    },
    searchProvider: {
      label: "Vyhľadávač",
      description:
        "Vyber vyhľadávač na webe. Auto skúsi Brave, potom Mojeek, Yep a Kagi a použije prvý nastavený vyhľadávač, ktorý vráti výsledky.",
    },
    pulseCost: {
      last: "Posledná spoplatnená relácia: {{last}} kreditov.",
      average:
        "Posledná spoplatnená relácia: {{last}} kreditov. Priemer posledných {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Snívanie",
      description:
        "Kým spíš, AI zlučuje spomienky, upratuje dokumenty a vyberá to podstatné.",
      toggle: {
        label: "Zapnúť snívanie",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          nightlyAt2: "Každú noc o 2:00",
          weekdaysAt2: "V pracovné dni o 2:00",
          weekdaysAt8: "V pracovné dni o 8:00",
          every6h: "Každých 6 hodín",
          every12h: "Každých 12 hodín",
        },
      },
      favoriteId: {
        label: "Obľúbená položka",
        defaultOption: "Predvolené (Thea)",
      },
      prompt: {
        label: "Pokyny pre reláciu",
        placeholder:
          "Na čo sa má Thea v tejto relácii zamerať? Ak chceš použiť predvolené pokyny, nechaj pole prázdne.",
        defaultPrompt:
          "Spusť reláciu snívania. Usporiadaj a zlúč obsah kortexu: spomienky, dokumenty a konverzácie. Zanechaj v nich poriadok.",
      },
      lastRun: "Posledné spustenie:",
      neverRun: "Zatiaľ sa nespustilo",
      folderLink: "Otvoriť priečinok Dreams",
      nightCost: {
        one: "Posledná noc stála {{credits}} kreditov.",
        usual:
          "Noc ťa zvyčajne stojí {{credits}} kreditov (počet posledných nocí: {{nights}}).",
        none: "Cena závisí od toho, koľko toho v ten deň napíšeš. Po prvej noci tu uvidíš, koľko ťa stála.",
        onlyNew: "Spustí sa len vtedy, keď je niečo nové.",
      },
      sessionCost:
        "Limit relácie je {{steps}} krokov. Relácia sa zastaví po prekročení limitu {{cap}} kreditov.",
      runNow: "Spustiť teraz",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "Keď si preč, AI pokračuje v rozpracovaných projektoch a vybavuje úlohy vo fronte.",
      toggle: {
        label: "Zapnúť autopilota",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          nightlyAt2: "Každú noc o 2:00",
          weekdaysAt2: "V pracovné dni o 2:00",
          weekdaysAt8: "V pracovné dni o 8:00",
          every6h: "Každých 6 hodín",
          every12h: "Každých 12 hodín",
        },
      },
      favoriteId: {
        label: "Obľúbená položka",
        defaultOption: "Predvolené (Thea)",
      },
      prompt: {
        label: "Pokyny pre reláciu",
        placeholder:
          "Na čo sa má Hermes v tejto relácii zamerať? Ak chceš použiť predvolené pokyny, nechaj pole prázdne.",
        defaultPrompt:
          "Spusť reláciu autopilota. Nadviaž na rozpracované projekty, vykonaj ďalšie kroky a vybav úlohy vo fronte.",
      },
      lastRun: "Posledné spustenie:",
      neverRun: "Zatiaľ sa nespustilo",
      folderLink: "Otvoriť priečinok Autopilot",
      sessionCost:
        "Limit relácie je {{steps}} krokov. Relácia sa zastaví po prekročení limitu {{cap}} kreditov.",
      runNow: "Spustiť teraz",
    },
    mama: {
      title: "Pravidelná kontrola platformy",
      description:
        "Thea sleduje produkčnú inštanciu. Kontroluje jej stav, pracuje na funkciách, venuje sa marketingu a posiela novinky. Všetci správcovia používajú to isté nastavenie.",
      toggle: {
        label: "Zapnúť režim Mama",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          every4h: "Každé 4 hodiny",
          every6h: "Každých 6 hodín",
          every12h: "Každých 12 hodín",
          daily: "Denne o polnoci",
        },
      },
      prompt: {
        label: "Pokyny pre reláciu",
        placeholder:
          "Na čo sa má Thea zamerať? Ak chceš použiť predvolené pokyny, nechaj pole prázdne.",
        defaultPrompt:
          "Spusť reláciu v režime Mama. Skontroluj stav platformy a denníky chýb, pokračuj v rozpracovaných funkciách a priprav potrebné oznámenia. Súhrn ulož do /documents/mama/log/.",
      },
      lastRun: "Posledné spustenie:",
      neverRun: "Zatiaľ sa nespustilo",
      runNow: "Spustiť teraz",
    },
    webPinnedTools: {
      label: "Pripnuté nástroje na bočnom paneli webu",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Príliš častý plán",
        description:
          "Relácie na pozadí môžu bežať najviac raz za {{minutes}} minút. Každé spustenie je platená relácia AI. Vyber plán každú hodinu alebo denne.",
      },
      validation: {
        title: "Chyba overenia",
        description: "Zadané nastavenia sú neplatné",
      },
      network: {
        title: "Chyba siete",
        description: "Nastavenia sa nepodarilo uložiť",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na úpravu nastavení sa musíš prihlásiť",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie upraviť nastavenia",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nastavenia sa nenašli",
      },
      server: {
        title: "Chyba servera",
        description: "Nastavenia sa nepodarilo uložiť",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Došlo ku konfliktu nastavení",
      },
    },
    success: {
      title: "Nastavenia boli uložené",
      description: "Tvoje nastavenia sa uložili",
    },
  },
  patch: {
    chatModel: {
      label: "Model četu",
      placeholder: "Predvolené nastavenie systému",
    },
  },
  models: { names: modelTranslations.names },
};
