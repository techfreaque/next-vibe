import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    policy: "Politika využitia",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Dnes voľne (do polnoci)",
    "burn-until-reset": "Vyčerpať do resetu",
    pause: "Pozastaviť zdroj",
    clear: "Zrušiť výnimku",
    none: "Žiadna",
  },
  reasons: {
    eligible: "Spôsobilý",
    paused: "Pozastavené",
    unknown: "Neznáma kvóta",
    exhausted: "Vyčerpané",
    reserve: "Rezerva vlastníka",
    pace: "Nad tempom",
    source_weekly_budget: "Týždenný rozpočet zdroja dosiahnutý",
    source_run_budget: "Prekročený limit na beh",
    grant_required: "Vyžaduje sa oprávnenie používateľa",
    grant_denied: "Oprávnenie používateľa zakázané",
    grant_weekly_budget: "Týždenný rozpočet používateľa dosiahnutý",
    raw_host_tools_forbidden: "Hostiteľské nástroje vyžadujú vlastníka",
  },
  windows: {
    weekly: "Týždenná",
    fiveHour: "Päťhodinová",
  },
  settings: {
    get: {
      title: "Politiky využitia zdrojov",
      titleShort: "Politika využitia",
      description:
        "Zobrazte riadenie tempa kvót podľa zdroja, rezervu vlastníka, aktívne výnimky, rozpočty a oprávnenia používateľov.",
      success: {
        title: "Politiky načítané",
        description: "Načítané politiky zdrojov a oprávnenia používateľov.",
      },
      fields: {
        refresh: {
          label: "Obnoviť kvóty poskytovateľov",
          description:
            "Vyžiadať aktuálne stavy Codex a Antigravity pred vyhodnotením.",
        },
        policies: { label: "Politiky zdrojov" },
        grants: { label: "Oprávnenia používateľov" },
        recommend: { label: "Odporúčaný autonómny zdroj" },
        recommendOwnerInteractive: { label: "Odporúčaný zdroj vlastníka" },
        evaluatedAt: { label: "Vyhodnotené o" },
      },
      widget: {
        back: "Späť",
        refreshButton: "Obnoviť",
        editPolicy: "Upraviť politiku",
        setOverride: "Výnimka",
        manageGrants: "Oprávnenia",
        configuredSources: "Nakonfigurované zdroje",
        activeOverrides: "Aktívne výnimky",
        grantedUsers: "Aktívne oprávnenia",
        recommendedLabel: "Autonómne odporúčanie",
        ownerRecommendedLabel: "Odporúčanie vlastníka",
        unavailable: "Nedostupné",
        usedTargetSummary: "{{used}}% využité / cieľ {{target}}%",
        usedNoTargetSummary: "{{used}}% využité",
        ceilingSummary: "Autonómny strop {{ceiling}}%",
        reserveValue: "{{percent}}% rezerva",
        resetDayReserveValue: "{{percent}}% rezerva v deň resetu",
        burnHoursValue: "{{hours}}h záver okna",
        overrideActive: "{{mode}} do {{expiresAt}}",
        overrideNone: "Žiadna aktívna výnimka",
        budgetsSummary: "Týždeň {{weekly}} · Na beh {{perRun}}",
        noLimit: "Bez limitu",
        hostToolsNotice:
          "Oprávnenia používateľov povoľujú iba prístup k modelom a nikdy neodomknú hostiteľské nástroje ani repozitár.",
        emptyGrants: "Zatiaľ nie sú nastavené žiadne oprávnenia používateľov.",
        grantAllowed: "Povolené",
        grantDenied: "Zamietnuté",
        grantBudget: "Týždenný limit hodnoty: {{budget}}",
        noGrantsYet:
          "Kým nepridáte oprávnenie, predplatné zdroje môže používať iba vlastník inštancie.",
        pausedLabel: "Pozastavené",
        enabledLabel: "Tempo zapnuté",
        disabledLabel: "Tempo vypnuté",
        timezoneLabel: "Časové pásmo",
        resetsAtLabel: "Reset o",
        statusLabel: "Stav",
        reserveLabel: "Účinná rezerva",
        overrideLabel: "Aktívna výnimka",
        budgetsLabel: "Rozpočty",
      },
    },
    put: {
      title: "Aktualizovať politiku zdroja",
      titleShort: "Upraviť politiku",
      description:
        "Nastavte tempo, rezervu vlastníka, rezervu dňa resetu, hodiny záveru okna, časové pásmo a voliteľné rozpočty USD.",
      success: {
        title: "Politika uložená",
        description: "Politika tempa a rozpočtu zdroja bola aktualizovaná.",
      },
      submit: "Uložiť politiku",
      fields: {
        source: {
          label: "Zdroj",
          description:
            "Identifikátor zdroja (napr. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Tempo zapnuté",
          description:
            "Rovnomerne rozložiť autonómne využitie v týždennom a päťhodinovom okne.",
        },
        reservePercent: {
          label: "Rezerva vlastníka (%)",
          description:
            "Percento vyhradené pre priame interaktívne požiadavky vlastníka (1-100).",
        },
        resetDayReservePercent: {
          label: "Rezerva dňa resetu (%)",
          description:
            "Voliteľná nižšia rezerva po miestnej polnoci v deň týždenného resetu.",
        },
        burnHours: {
          label: "Hodiny záveru okna",
          description:
            "Hodiny pred týždenným resetom, keď sa lineárne tempo uvoľní až po rezervu (0-168).",
        },
        timezone: {
          label: "Časové pásmo vlastníka",
          description:
            "IANA časové pásmo pre polnočné vypršanie a deň resetu (napr. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Max. hodnota na beh (USD)",
          description: "Voliteľný strop cenníkovej hodnoty jedného behu v USD.",
        },
        weeklyBudgetUsd: {
          label: "Týždenný rozpočet hodnoty (USD)",
          description: "Voliteľný týždenný rozpočet v USD pre tento zdroj.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Nastaviť výnimku zdroja",
      titleShort: "Výnimka zdroja",
      description:
        "Dočasne upravte tempo pomocou free-today, burn-until-reset, pause alebo zrušte aktívnu výnimku.",
      success: {
        title: "Výnimka aktualizovaná",
        description: "Výnimka tempa zdroja bola aktualizovaná.",
      },
      submit: "Použiť výnimku",
      cleared: "Výnimka pre {{source}} bola zrušená.",
      applied: "Výnimka {{mode}} pre {{source}} je aktívna do {{expiresAt}}.",
      fields: {
        source: {
          label: "Zdroj",
          description: "Zdroj, na ktorý sa výnimka vzťahuje.",
        },
        mode: {
          label: "Režim výnimky",
          description:
            "free-today končí o miestnej polnoci alebo pri resete; burn-until-reset pri týždennom resete; pause blokuje všetko; clear ruší.",
        },
        override: { label: "Aktívna výnimka" },
        timezone: { label: "Časové pásmo" },
      },
      errors: {
        burnRequiresReset:
          "Pre {{source}} nemožno nastaviť burn-until-reset: nie je dostupný budúci čas týždenného resetu. Najprv obnovte využitie.",
      },
    },
  },
  grants: {
    get: {
      title: "Oprávnenia zdrojov používateľov",
      titleShort: "Oprávnenia",
      description:
        "Zoznam oprávnení prístupu k zdrojom podľa používateľa a voliteľných týždenných rozpočtov.",
      success: {
        title: "Oprávnenia načítané",
        description: "Oprávnenia používateľov boli načítané.",
      },
      fields: {
        userId: {
          label: "ID používateľa",
          description: "Voliteľný filter UUID používateľa.",
        },
        source: {
          label: "Zdroj",
          description: "Voliteľný filter zdroja.",
        },
        grants: { label: "Oprávnenia" },
      },
      widget: {
        back: "Späť",
        addGrant: "Nastaviť oprávnenie",
        revoke: "Odobrať",
        empty: "Nenašli sa žiadne zodpovedajúce oprávnenia.",
        hostToolsNotice:
          "Oprávnenia povoľujú iba prístup k modelom; hostiteľské nástroje a repozitár zostávajú iba pre vlastníka.",
      },
    },
    put: {
      title: "Nastaviť oprávnenie používateľa",
      titleShort: "Nastaviť oprávnenie",
      description:
        "Povoľte alebo zakážte používateľovi prístup k zdroju s voliteľným týždenným rozpočtom v USD. Nikdy neodomkne hostiteľské nástroje.",
      success: {
        title: "Oprávnenie uložené",
        description: "Oprávnenie používateľa bolo uložené.",
      },
      submit: "Uložiť oprávnenie",
      fields: {
        userId: {
          label: "ID používateľa",
          description: "UUID lokálneho používateľa.",
        },
        source: {
          label: "Zdroj",
          description: "Identifikátor zdroja (napr. claude-code alebo codex).",
        },
        allowed: {
          label: "Povolené",
          description:
            "Povoliť alebo zakázať prístup tohto používateľa k zdroju.",
        },
        weeklyValueBudgetUsd: {
          label: "Týždenný rozpočet hodnoty (USD)",
          description:
            "Voliteľný týždenný rozpočet v USD pre tohto používateľa na tomto zdroji.",
        },
      },
      errors: {
        userNotFound: "Používateľ {{userId}} nebol nájdený.",
      },
    },
    delete: {
      title: "Odstrániť oprávnenie používateľa",
      titleShort: "Odstrániť oprávnenie",
      description: "Odstrániť oprávnenie zdroja používateľa.",
      success: {
        title: "Oprávnenie odstránené",
        description: "Oprávnenie používateľa bolo odstránené.",
      },
      submit: "Odstrániť oprávnenie",
      fields: {
        userId: {
          label: "ID používateľa",
          description: "UUID používateľa.",
        },
        source: {
          label: "Zdroj",
          description: "Identifikátor zdroja.",
        },
        deleted: { label: "Odstránené" },
      },
    },
  },
  errors: {
    unknownSource:
      "Neznámy zdroj '{{source}}'. Platné zdroje: {{validSources}}.",
    policyUnavailable:
      "Pravidlá pre tento zdroj sa nepodarilo načítať. Skúste to znova, keď budú dostupné.",
    validation: {
      title: "Chyba overenia",
      description:
        "Skontrolujte zdroj, hodnoty tempa, časové pásmo alebo údaje oprávnenia.",
    },
    unauthorized: {
      title: "Neautorizované",
      description:
        "Prihláste sa ako vlastník inštancie na správu politík využitia.",
    },
    forbidden: {
      title: "Zakázané",
      description:
        "Iba vlastník inštancie môže zobrazovať alebo upravovať politiky využitia.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Používateľ alebo záznam politiky nebol nájdený.",
    },
    internal: {
      title: "Chyba politiky",
      description: "Politiku využitia sa nepodarilo načítať ani uložiť.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba.",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Zistil sa konflikt neuložených zmien.",
    },
    conflict: {
      title: "Konflikt",
      description: "Nastala konfliktná aktualizácia.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) je pozastavený výnimkou do {{overrideExpiry}}. {{details}}",
      exhausted:
        "Kvóta {{window}} pre {{model}} ({{source}}) je vyčerpaná ({{used}}% využité, reset {{resetsAt}}). {{details}}",
      reserve:
        "Kvóta {{window}} pre {{model}} ({{source}}) dosiahla rezervu vlastníka ({{used}}% využité, {{reserve}}% rezerva, cieľ {{target}}, reset {{resetsAt}}). Priame interaktívne požiadavky vlastníka môžu rezervu naďalej použiť. {{details}}",
      pace: "Kvóta {{window}} pre {{model}} ({{source}}) je nad cieľovým tempom ({{used}}% využité vs {{target}} cieľ, {{reserve}}% rezerva, reset {{resetsAt}}). Autonómne úlohy sa budú dať znova spustiť od {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) nemá aktuálny záznam resetu kvóty pre autonómne tempo ({{reserve}}% rezerva). Obnovte využitie alebo spustite interaktívne ako vlastník. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) nemá aktuálne meranie kvóty pre autonómne tempo ({{reserve}}% rezerva): živá kontrola zlyhala s {{error}}. Spustite interaktívne ako vlastník alebo opravte CLI. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) dosiahol svoj týždenný rozpočet ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) prekračuje limit na beh ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) vyžaduje výslovné oprávnenie vlastníka pre váš účet.",
      grantDenied:
        "Prístup vášho účtu k {{model}} ({{source}}) je zakázaný politikou vlastníka.",
      grantWeeklyBudget:
        "Váš týždenný rozpočet hodnoty pre {{model}} ({{source}}) je vyčerpaný ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) nemôže odomknúť hostiteľské nástroje pre účty mimo vlastníka.",
      overrideDetail: "Aktívna výnimka: {{mode}} do {{expiresAt}}.",
      noOverrideDetail: "Aktívna výnimka: žiadna.",
      unavailable: "nedostupné",
    },
    noEligibleRoute: {
      header:
        "Žiadne nainštalované natívne predplatné momentálne nie je spôsobilé: {{summary}}",
      notInstalled: "{{source}}: CLI nie je nainštalované",
      candidateDetail:
        "{{source}}: {{reason}} (využité {{used}}, cieľ {{target}}, rezerva {{reserve}}%, výnimka {{override}})",
    },
  },
};
