import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Hodnota a marža",
    description:
      "Akú hodnotu majú použité kredity, koľko stoja a kto ich zaplatil.",
  },
  get: {
    title: "Využitie a náklady",
    titleShort: "Využitie a náklady",
    description: "Kto používa AI, s akým modelom a koľko to stojí, deň po dni.",
    tags: {
      usage: "spotreba kreditov",
      margin: "marža",
    },
    fields: {
      actor: {
        label: "Typ používateľa",
        description: "Účty, návštevníci bez účtu alebo obe skupiny",
      },
      creditKind: {
        label: "Kredity",
        description: "Bezplatný mesačný prídel, kredity z balíkov alebo oboje",
      },
      model: {
        label: "Model",
        description: "Iba spotreba modelu s týmto ID",
      },
      feature: {
        label: "Funkcia",
        description:
          "Iba spotreba tejto funkcie, napríklad chat alebo tvorba obrázkov",
      },
      provider: {
        label: "Poskytovateľ",
        description:
          "Iba spotreba, ktorú nám tento poskytovateľ účtuje. Zadajte jeho kľúč, napríklad openrouter",
      },
      person: {
        label: "Osoba",
        description: "Iba spotreba tejto osoby",
      },
      peopleBy: {
        label: "Zoradiť ľudí podľa",
        description: "Stĺpec, podľa ktorého je zoradený zoznam ľudí.",
      },
      peopleDescending: {
        label: "Od najväčšej",
        description: "Vypnuté: najprv najmenšia hodnota.",
      },
      includeInternal: {
        label: "Zahrnúť účty správcov",
        description: "Započítať aj to, čo používajú správcovia",
      },
    },
    response: {
      personLimits: "Limity osoby",
      window: "Obdobie",
      appliedFilters: "Použité filtre",
      kpis: "Kľúčové údaje",
      spendByActor: "Spotreba podľa typu používateľa",
      spendByKind: "Spotreba podľa druhu kreditov",
      costVsSpend: "Hodnota spotreby a náklady u poskytovateľov",
      byModel: "Podľa modelu",
      byFeature: "Podľa funkcie",
      byProvider: "Poskytovatelia",
      featureLabels: "Názvy funkcií",
      topSpenders: "Najvyššia spotreba",
    },
    errors: {
      validation: {
        title: "Neplatné filtre",
        description: "Skontrolujte obdobie a filtre a skúste znova.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description:
          "Na zobrazenie spotreby kreditov sa prihláste ako správca.",
      },
      forbidden: {
        title: "Iba pre správcov",
        description: "Spotrebu kreditov môžu zobraziť iba správcovia.",
      },
      notFound: {
        title: "Nič sa nenašlo",
        description: "Žiadne údaje o spotrebe nezodpovedajú tejto požiadavke.",
      },
      server: {
        title: "Prehľad sa nepodarilo vytvoriť",
        description:
          "Prehľad spotreby kreditov sa nepodarilo vytvoriť. Skúste znova.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Niečo sa pokazilo pri načítavaní správy.",
      },
      network: {
        title: "Chyba pripojenia",
        description: "Nepodarilo sa pripojiť k serveru.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv použite alebo zahoďte zmeny filtrov.",
      },
      conflict: {
        title: "Konflikt údajov",
        description: "Údaje sa počas načítavania zmenili. Obnovte prehľad.",
      },
    },
    success: {
      title: "Prehľad je pripravený",
      description: "Spotreba kreditov načítaná",
    },
  },
  widget: {
    counted: "Započítané: {{groups}}",
    group: {
      admins: "Správcovia",
      noAdmins: "bez správcov",
    },
    extra: {
      creditsPurchased: "Kúpené kredity",
      creditsUnused: "Nevyužité zaplatené kredity",
      nothingRecorded: "Bez zaznamenaných údajov",
      paidShareHint2:
        "Podiel zakúpených balíkov a predplatného na spotrebe so známym zdrojom. Neznámy zdroj: {{missing}}.",
      costedPct: "Podiel so známymi nákladmi (%)",
      paidShare: "Podiel platených kreditov",
      paidShareHint:
        "Spotreba zo zakúpených balíkov a predplatného v celkovej hodnote {{value}}",
      freeCostHint3:
        "Náklady u poskytovateľov na bezplatné kredity ({{credits}}). Údaje o nákladoch pokrývajú {{coverage}} spotreby.",
      fundGrants: "Pridelené kredity",
      boughtPct: "Zakúpené balíky (%)",
      subPct: "Predplatné (%)",
      grantsPct: "Pridelené kredity (%)",
      unknownPct: "Neznámy zdroj (%)",
      fundingChart: "Spotreba podľa zdroja kreditov",
      fundingNote:
        "Zdroj kreditov pri každom odpočte: bezplatný prídel, bonus za registráciu alebo newsletter, zakúpený balík, predplatné, odmena za odporúčanie alebo pridelenie správcom. Zdroj sa zapisuje pri odpočte. Chýba iba pri starších údajoch.",
      fundAllowance: "Bezplatný prídel",
      fundPurchased: "Zakúpené",
      fundSubscription: "Predplatné",
      fundBonus: "Pridelené bonusy",
      fundEarned: "Provízie za odporúčania",
      fundUnknown: "Neznámy zdroj",
      fundFreeBonus: "Bonus za registráciu alebo newsletter",
      fundFreeUnknown: "Bezplatné kredity bez zaznamenanej úrovne",
      fundAdminGrant: "Kredity pridelené správcom",
      change: "oproti predch. obdobiu",
      paidPct: "Platené kredity (%)",
      freeCostHint2:
        "Náklady u poskytovateľov na spotrebu z bezplatného prídelu. Údaje o nákladoch pokrývajú {{coverage}} spotreby.",
      notLoaded: "Prehľad sa nepodarilo načítať. Obnovte ho a skúste znova.",
      freeCost: "Náklady na spotrebu bezplatných kreditov",
      freeCostHint:
        "Náklady u poskytovateľov na spotrebu z bezplatného prídelu, ak sú zaznamenané",
      markup: "Hrubý zisk zo spotreby so známymi nákladmi",
      markupPct: "Marža z kreditov",
      markupPctHint:
        "Zostatok po odpočítaní nákladov u poskytovateľov. Vychádza z cenníkovej hodnoty {{creditValue}} za kredit, bez ohľadu na prijaté platby.",
      kindNote2:
        "Kredity z balíkov zahŕňajú nákupy, predplatné aj kredity pridelené správcom. Tento prehľad spotreby tieto zdroje nerozlišuje.",
      costedSpend: "Spotreba so zaznamenanými nákladmi",
      costChart:
        "Hodnota spotreby so známymi nákladmi a náklady u poskytovateľov",
      marginHint2: "Zo spotreby so zaznamenanými nákladmi v hodnote {{value}}",
      marginHint:
        "Pri spotrebe v hodnote {{value}} sú známe náklady. Marža je rozdiel tejto hodnoty a nákladov u poskytovateľov.",
      guestPct: "Návštevníci bez účtu (%)",
      freePct: "Bezplatné kredity (%)",
      noCost: "žiadne údaje o nákladoch",
      notEnoughCost: "málo údajov o nákladoch",
      newSpend: "nové",
      before: "bolo {{value}}",
    },
    kpi: {
      planValueUsd: "Použité cez predplatné",
      answers: "Odpovede",
      creditsSpent: "Minuté kredity",
      spendUsd: "Hodnota spotreby",
      guestShare: "Podiel návštevníkov bez účtu",
      freeShare: "Podiel bezplatných kreditov",
      upstreamCostUsd: "Náklady na AI",
      marginUsd: "Hrubá marža",
      marginPct: "Marža",
      activeSpenders: "Ľudia, ktorí použili kredity",
    },
    hint: {
      peopleAll: "Účty, správcovia a návštevníci bez účtu, ktorí použili AI",
      planValueUsd:
        "Cenníková cena toho, čo prešlo cez vlastné predplatné. Nie je súčasťou nákladov na AI: predplatné nestojí za požiadavku nič.",
      costMadeOf:
        "{{reported}} podľa poskytovateľov, {{calculated}} vypočítané z ich cenníkov",
      costWithoutPlan:
        "{{value}} v cenníkových cenách prešlo cez predplatné a nie je zahrnuté",
      answers: "Odpovede v chate",
      spendUsd:
        "Cenníková hodnota pri {{creditValue}} za kredit. Vyjadruje hodnotu spotreby bez ohľadu na prijaté platby.",
      guestShare: "Spotreba návštevníkov bez účtu",
      freeShare: "Čerpané z bezplatného mesačného prídelu",
      upstreamCostUsd: "Známe pre {{coverage}} využitia",
      marginUsd:
        "Rozdiel hodnoty spotreby a nákladov u poskytovateľov pri položkách so známymi nákladmi",
      marginPct: "Z hodnoty spotreby so známymi nákladmi",
    },
    chart: {
      creditsByDay: "Kredity za deň",
      costByDay: "Náklady za deň",
      actor: "Použité kredity: účty, návštevníci bez účtu a zmazané účty",
      kind: "Spotreba bezplatného prídelu a kreditov z balíkov",
      kindNote:
        "Kredity z balíkov zahŕňajú nákupy, predplatné a kredity pridelené správcom.",
      cost: "Hodnota spotreby a náklady u poskytovateľov",
      costNote:
        "Náklady u poskytovateľov sú dostupné iba pri odpočtoch, pri ktorých sa zaznamenali.",
    },
    series: {
      users: "Účty",
      guests: "Návštevníci bez účtu",
      free: "Bezplatný prídel",
      pack: "Kredity z balíkov",
      spendUsd: "Hodnota spotreby",
      upstreamCostUsd: "Náklady na AI",
    },
    breakdown: {
      deletedHint: "Náklady zahŕňajú zmazané účty, počet ľudí nie",
      deletedPeopleHint:
        "Otvorte riadok a uvidíte, kto to je. Zmazané účty majú spoločný riadok: použitie zostáva, človek už nie.",
      model: "Model",
      feature: "Funkcia",
      provider: "Poskytovateľ",
      spender: "Osoba",
      byModel: "Kredity podľa modelov",
      byFeature: "Kredity podľa funkcií",
      byProvider: "Kredity podľa poskytovateľov",
      topSpenders: "Kto použil najviac kreditov",
      topSpendersHint: "Otvorte riadok a uvidíte účet alebo návštevníka.",
      drillHint: "Otvorte riadok a prehľad sa zúži.",
    },
    column: {
      planValueUsd: "V predplatnom",
      answers: "Odpovede",
      topModel: "Najčastejšie",
      last: "Naposledy",
      credits: "Kredity",
      usd: "Hodnota",
      costUsd: "Náklady",
      marginPct: "Marža",
      spenders: "Ľudia",
      guestShare: "Návštevníci bez účtu",
      freeShare: "Bezplatné",
      transactions: "Odpočty",
    },
    label: {
      noModel: "Nástroje bez modelu",
      noFeature: "Nezaznamenané",
      noProvider: "Nezaznamenané",
      chat: "Rozhovor",
      guest: "Návštevník {{id}}",
    },
    filter: {
      actor: "Typ používateľa",
      creditKind: "Kredity",
      model: "Model",
      feature: "Funkcia",
      provider: "Poskytovateľ",
      notCounted: "nezapočítaní",
    },
    empty: "V tomto období sa neminuli žiadne kredity.",
    findPerson: "Nájsť osobu",
    moreFilters: "Ďalšie filtre",
    fewerFilters: "Menej filtrov",
    includeInternal: "Zahrnúť správcov",
  },
  enums: {
    actor: {
      all: "Všetci",
      users: "Účty",
      guests: "Návštevníci bez účtu",
      deleted: "Zmazané účty",
    },
    creditKind: {
      all: "Všetky kredity",
      free: "Bezplatné",
      pack: "Všetky kredity z balíkov",
      purchased: "Zakúpené",
      subscription: "Predplatné",
      grants: "Pridelené kredity",
    },
  },
};
