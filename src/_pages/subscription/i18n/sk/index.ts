import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Iné spôsoby platby",
    benefits:
      "Získaj viac kreditov každý mesiac, dokupuj balíky bez časového obmedzenia a používaj API. Z jedného zostatku platíš za čet aj s necenzurovanými modelmi a za dostupné obrazové, video a hlasové funkcie.",
    renews: "Obnoví sa {{date}} za {{price}}.",
    renewsOn: "Obnoví sa {{date}}.",
    ends: "Končí sa {{date}}. Nič ďalšie ti nestrhneme.",
    chatBack: "Späť do tvojho četu",
    chatUnsent: "Tvoja správa tam stále čaká. Stačí ju odoslať.",
  },
  buyHeading: "Predplatné a balíky kreditov",
  subscription: {
    title: "Kredity a predplatné",
    description: "Spravuj svoje kredity a mesačné predplatné",
    billingInterval: "Fakturačné obdobie",
    currentPeriodStart: "Začiatok aktuálneho obdobia",
    nextBillingDate: "Dátum ďalšej platby",
    endsOn: "Koniec predplatného",
    canceledOn: "Dátum zrušenia",
    endedOn: "Dátum ukončenia",
    cancellation: {
      title: "Predplatné sa po skončení obdobia neobnoví",
      description:
        "Predplatné sa skončí {{date}}. Dovtedy máš naďalej prístup ku všetkým jeho výhodám.",
    },
    canceled: {
      title: "Predplatné bolo zrušené",
    },
    manage: {
      stripe: {
        button: "Spravovať predplatné",
      },
      nowpayments: {
        button: "Zobraziť podrobnosti predplatného",
        info: "Predplatné sa spravuje cez e-mail. Odkazy na platbu a podrobnosti nájdeš v správach od NOWPayments.",
      },
      portal: {
        error: "Fakturačný portál sa nepodarilo otvoriť. Skús to znova.",
      },
    },
    overview: {
      howItWorks: {
        title: "Ako fungujú kredity",
        description:
          "Jeden zostatok kreditov pre všetky modely. Začni s bezplatnými kreditmi alebo si vyber platený plán.",
        expiring: {
          title: "Mesačné plány",
          description:
            "Od {{minPrice}} do {{maxPrice}} mesačne, až do {{maxCredits}} kreditov. Prístup ku všetkým {{modelCount}} modelom.",
        },
        permanent: {
          title: "Balíky kreditov",
          description:
            "Balíky kreditov si môžeš kúpiť iba s aktívnym predplatným. Každý stojí {{packPrice}} a pridá {{packCredits}} kreditov, ktorých platnosť nevyprší.",
        },
        free: {
          title: "Bezplatné kredity",
          description:
            "Bez účtu môžeš mesačne použiť až {{guest}} bezplatných kreditov. S overeným účtom až {{signedIn}} bezplatných kreditov mesačne, s bonusom za odber noviniek až {{max}}. Bezplatné kredity neumožňujú používať kľúče API ani kupovať balíky kreditov.",
        },
      },
      plans: {
        title: "Predplatné plány",
        chooseLink: "Porovnať a vybrať plán",
        perMonth: "{{price}} / mes.",
        creditsPerMonth: "{{credits}} kreditov / mes.",
        perYear: "Ročná platba: {{price}} za rok",
      },
      costs: {
        title: "Koľko čo stojí",
        features: {
          title: "Funkcie",
          braveSearchLabel: "Brave Search (za vyhľadanie)",
          mojeekSearchLabel: "Mojeek Search (za vyhľadanie)",
          yepSearchLabel: "Yep Search (za vyhľadanie)",
          kagiSearchLabel: "Kagi Search (za vyhľadanie)",
          fetchUrlLabel: "Načítanie stránky ako textu (za požiadavku)",
        },
      },
    },
    tabs: {
      overview: "Prehľad",
      buy: "Kúpiť kredity",
      history: "História",
      plans: "Predplatné",
    },
    purchaseSuccess: {
      planHeadline: "Tvoje predplatné je aktívne",
      packHeadline: "Kredity sú na účte",
      plan: "Plán",
      credits: "Kredity",
      creditsMonthly: "{{credits}} kreditov každý mesiac",
      creditsAdded: "Už na tvojom účte",
      creditsPending: "Prídu o pár sekúnd",
      renewsOn: "Obnoví sa",
      activeUntil: "Aktívny do",
      balance: "Tvoj zostatok",
      reminder: "{{days}} dni pred každým obnovením ti pošleme e-mail.",
      startChatting: "Začni chatovať",
      manage: "Spravovať predplatné",
    },
    payment: {
      success: {
        title: "Platba prebehla úspešne",
        subscription:
          "Predplatné je aktívne. Kredity budeš mať čoskoro k dispozícii.",
        credits:
          "Platba za balík prebehla úspešne. Kredity budeš mať čoskoro k dispozícii.",
      },
    },
  },
  meta: {
    category: "Cenník",
    imageAlt: "Cenník {{appName}}: kredity pre každý model AI",
    keywords:
      "cenník četu s AI, ceny necenzurovanej AI, platba za správu, kredity AI, {{appName}}",
    overview: {
      title: "Predplatné a cenník AI bez cenzúry | {{appName}}",
      heading: "Predplatné a cenník AI bez cenzúry",
      description:
        "Až {{freeCredits}} kreditov zadarmo mesačne, bez karty. Plány od {{subPrice}} ({{subCredits}} až {{maxCredits}} kreditov) pre {{modelCount}} AI modelov, od top modelov po necenzurované.",
    },
    buyCredits: {
      title: "Predplatné a balíky kreditov | {{appName}}",
      description:
        "Plány od {{subPrice}} za {{subCredits}} kreditov mesačne. Na nákup balíkov kreditov potrebuješ aktívne predplatné.",
    },
    prices: {
      title: "Ceny modelov AI | {{appName}}",
      description:
        "Koľko kreditov stojí každý z {{modelCount}} modelov AI: čet, obrázky, video, hudba a hlas. {{subCredits}} kreditov mesačne od {{subPrice}}.",
    },
    history: {
      title: "História kreditov | {{appName}}",
      description:
        "Všetky pohyby kreditov na jednom mieste: nákupy, mesačné prídely, odmeny za odporúčania aj cena jednotlivých četov.",
    },
  },
};
