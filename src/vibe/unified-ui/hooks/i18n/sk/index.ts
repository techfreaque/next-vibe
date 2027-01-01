import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widgets: {
    errorBoundary: {
      notLoaded: "Táto časť sa nenačítala",
      notLoadedOffline:
        "Ste offline. Načíta sa, hneď ako sa pripojenie obnoví.",
      notLoadedOnline: "Skúste to znova. Ak to nepomôže, obnovte stránku.",
      retry: "Skúsiť znova",
      title: "Niečo sa pokazilo",
      defaultMessage: "Vyskytla sa neočakávaná chyba",
      errorDetails: "Podrobnosti o chybe",
    },
    error: {
      title: "Chyba",
    },
    chart: {
      noDataAvailable: "Údaje nie sú k dispozícii",
      noDataToDisplay: "Žiadne údaje na zobrazenie",
    },
    codeQualityFiles: {
      affectedFiles: "Dotknuté súbory",
      andMoreFiles: "… počet ďalších súborov: {{count}}",
    },
    codeQualityList: {
      noIssues: "Nenašli sa žiadne problémy",
    },
    codeQualitySummary: {
      errors: "Chyby",
      files: "Súbory",
      issues: "Problémy",
      of: "z",
      summary: "Súhrn",
    },
    container: {
      noContent: "Žiadny obsah",
    },
    adminForm: {
      advanced: "Ďalšie možnosti",
      confirmDescription: "Táto zmena sa možno nebude dať vrátiť späť.",
    },
    endpointRenderer: {
      cancel: "Zrušiť",
      submit: "Odoslať",
      submitting: "Odosiela sa…",
      showResults: "Zobraziť výsledky",
      saveChanges: "Uložiť zmeny",
      saving: "Ukladá sa…",
      result: "Výsledok",
      fixFields: "Skontroluj označené polia a skús to znova.",
      hiddenInvalid: "Skontrolujte pole „{{field}}“. {{reason}}",
      showMeFirst: "Najprv ukázať",
    },
    toolUnavailable: {
      permissionTitle: "K tomuto nemáš prístup",
      permissionMessage:
        "Patrí to inej firme alebo to tvoja rola nemôže otvoriť. Požiadaj vlastníka o prístup.",
      instanceTitle: "Tento nástroj nie je na tejto inštancii",
      instanceMessage:
        "Beží na inej pripojenej inštancii. Prepni inštanciu v bočnom paneli a otvor ho tam.",
      setupTitle: "Tento nástroj treba najprv nastaviť",
      setupMessage:
        "Chýba povinné nastavenie. Dokonči nastavenie a nástroj otvor znova.",
      unknownTitle: "Tento odkaz nevedie k žiadnemu nástroju",
      unknownMessage: "Odkaz môže byť zastaraný alebo nesprávne zadaný.",
    },
    recordState: {
      loading: "Načítava sa",
      notFoundMessage: "Záznam mohol byť odstránený alebo je odkaz zastaraný.",
      loadFailed: "{{title}} sa nepodarilo načítať",
      serverError:
        "Na našej strane sa niečo pokazilo. Skúste to o chvíľu znova.",
      technicalDetails: "Technické podrobnosti",
      moreActions: "Ďalšie akcie",
      more: "Viac",
      confirmCancel: "Zrušiť",
      details: "Podrobnosti",
      emptyTitle: "Zatiaľ tu nič nie je",
      copy: "Kopírovať",
    },
    formField: {
      requiresContext: "Toto pole vyžaduje kontext",
    },
    markdown: {
      noContent: "Žiadny obsah",
    },
    pagination: {
      itemsPerPage: "Položiek na stránku",
      page: "Strana {{current}} z {{total}}",
      previousPage: "Predchádzajúca strana",
      nextPage: "Ďalšia strana",
      showing: "Zobrazené položky {{start}} až {{end}} z {{total}}",
    },
    rangeSlider: {
      max: "Maximum",
      min: "Minimum",
    },
    toolCall: {
      deniedTitle: "Nič sa nezmenilo: {{title}}",
      creditsUsed_one: "Spotrebovaný kredit: {{count}}",
      creditsUsed_other: "Spotrebované kredity: {{count}}",
      actions: {
        confirm: "Potvrdiť",
        deny: "Zamietnuť",
        runInBackground: "Spustiť na pozadí",
        resumeWhenDone: "Pokračovať po dokončení",
      },
      status: {
        complete: "Dokončené",
        confirmed: "Potvrdené",
        confirmedWakeUp: "Potvrdené (prebudiť agenta)",
        deferred: "Odložené",
        denied: "Zamietnuté",
        deniedWakeUp: "Zamietnuté (prebudiť agenta)",
        stopped: "Zastavené",
        stillBeingMade: "Ešte sa vytvára",
        error: "Chyba",
        preparing: "Pripravuje sa...",
        executing: "Prebieha",
        pendingCancellation: "Čaká na zrušenie",
        pendingConfirmation: "Čaká na potvrdenie",
        sentToBackground: "Odoslané na pozadie",
        waitingForConfirmation: "Čaká sa na potvrdenie",
        waitingForConfirmationWakeUp: "Čaká sa na potvrdenie (prebudiť agenta)",
        waitingForRemote: "Čaká sa na vzdialenú inštanciu",
        wakeUpBackground: "Prebudiť agenta na pozadí",
      },
      messages: {
        confirmationRequired: "Vyžaduje sa potvrdenie",
        confirmationRequiredWakeUp: "Vyžaduje sa potvrdenie (prebudiť agenta)",
        deferredResult: "Odložený výsledok",
        errorLabel: "Chyba",
        executingTool: "Nástroj sa spúšťa…",
        noCredits: "Nestrhli sme žiadne kredity.",
        stillBeingMade:
          "Požiadavka už odišla a nedá sa zrušiť. Súbor stojí bežnú cenu a objaví sa tu, keď bude hotový.",
        nativeInput: "Vstup",
        nativeResult: "Výsledok",
      },
    },
    formFields: {
      common: {
        chooseFile: "Vybrať súbor",
        enterPhoneNumber: "Zadaj telefónne číslo",
        required: "Povinné",
        selectDate: "Vyberte dátum",
        openCalendar: "Otvorte kalendár",
        time: "Čas",
        startDate: "Dátum začiatku",
        endDate: "Dátum konca",
        decreaseValue: "Znížte hodnotu",
        increaseValue: "Zvýšte hodnotu",
        unknownFieldType: "Neznámy typ poľa",
      },
      entityPicker: {
        clear: "Zrušiť výber v poli {{label}}",
        change: "Zmeniť",
        loading: "Načítava sa…",
        noItems: "Nenašli sa žiadne položky",
        required: "Povinné",
        select: "Vybrať…",
        selectLabel: "Vybrať: {{label}}",
        useToFind: "Nájdeš cez {{alias}}",
      },
      markdownTextarea: {
        edit: "Upraviť",
        preview: "Ukážka",
        toolbar: {
          blockquote: "Citát",
          bold: "Tučné písmo",
          bulletList: "Zoznam s odrážkami",
          code: "Kód",
          heading1: "Nadpis 1",
          heading2: "Nadpis 2",
          heading3: "Nadpis 3",
          horizontalRule: "Vodorovná čiara",
          italic: "Kurzíva",
          link: "Odkaz",
          linkPrompt: "Zadaj adresu URL",
          orderedList: "Číslovaný zoznam",
          strike: "Prečiarknuté písmo",
        },
      },
    },
  },
  formErrors: {
    required: "Zadaj hodnotu",
    invalid: "Táto hodnota nie je platná",
    minLength: "Použi aspoň {{min}} znakov",
    maxLength: "Použi najviac {{max}} znakov",
    minNumber: "Zadaj {{min}} alebo viac",
    maxNumber: "Zadaj {{max}} alebo menej",
    minItems: "Pridaj aspoň {{min}}",
    email: "Zadaj platnú e-mailovú adresu",
    url: "Zadaj celý odkaz, napríklad https://example.com",
    choose: "Vyberte zo zoznamu",
    confirm: "Zaškrtni toto políčko a pokračuj",
    date: "Takýto dátum neexistuje alebo je neúplný. Napíšte ho takto: {{example}}.",
  },
  localstorage: {
    noCallback: "Operácii localStorage chýba spätné volanie",
  },
  apiUtils: {
    errors: {
      uploadRejected:
        "Nahrávané súbory sú príliš veľké. Odstráň alebo zmenši súbory a skús to znova.",
      netFreeBlocked:
        "NetFree zablokoval túto požiadavku. Kontaktuj správcu siete.",
      networkPortalBlocked:
        "Tvoja sieť alebo prihlasovacia stránka Wi-Fi zachytila túto požiadavku. Prihlás sa do siete alebo zmeň pripojenie a skús to znova.",
      // Bare labels - kept placeholder-free for generic rendering.
      http_error: "Chyba HTTP",
      validation_error: "Chyba overenia údajov",
      internal_error: "Interná chyba",
      auth_required: "Vyžaduje sa prihlásenie",
      missingUrlParam: "Pre {{path}} chýba parameter URL „{{param}}“",
      httpStatus: "Požiadavka na {{url}} zlyhala so stavom {{status}}",
      responseValidation: "Odpoveď servera neprešla overením: {{error}}",
      malformedResponse: "Odpoveď z {{url}} má nesprávny formát",
      recordTimeout: "Načítanie záznamu trvá príliš dlho. Skús to znova.",
      creditRefusalUnread: "Na odoslanie potrebuješ viac kreditov.",
      appUpdated: "Stránka sa medzitým aktualizovala. Obnov ju a pokračuj.",
      signedOut:
        "Táto karta stratila tvoje prihlásenie. Obnov stránku a prihlás sa znova.",
      cookiesBlocked:
        "Tvoj prehliadač alebo niektorý jeho doplnok blokuje cookies tejto stránky. Bez nich sa nedá nič odoslať. Povoľ ich a obnov stránku.",
      frameCookiesBlocked:
        "Chat nedokázal zachovať reláciu. Otvor chat priamo na novej karte alebo povoľ súbory cookie pre web chatu a obnov túto stránku.",
      connectionLost: "Spojenie sa prerušilo. Skontroluj ho a skús to znova.",
      requestFailed: "Požiadavka na {{path}} zlyhala: {{error}}",
      /**
       * `reason` is the endpoint's own declared error-type description, already
       * translated in its scope - this frame only adds the where and the cause.
       */
      endpointFailed: "{{reason}} ({{path}}): {{error}}",
    },
  },
  mutationForm: {
    post: {
      errors: {
        mutation_failed: {
          title: "Zmenu sa nepodarilo uložiť",
        },
        validation_error: {
          title: "Chyba overenia údajov",
          detail: "Formulár neprešiel overením: {{errors}}",
        },
      },
    },
  },
  queryForm: {
    errors: {
      network_failure: "Chyba siete vo formulári {{formId}}: {{error}}",
      validation_failed: "Overenie zlyhalo",
      validationFailedDetail:
        "Overenie údajov vo formulári {{formId}} zlyhalo: {{error}}",
    },
  },
  store: {
    errors: {
      validation_failed: "Overenie zlyhalo",
      request_failed: "Požiadavka zlyhala",
      mutation_failed: "Zmenu sa nepodarilo uložiť",
      unexpected_failure: "Neočakávaná chyba",
      refetch_failed: "Údaje sa nepodarilo znova načítať",
    },
    status: {
      loading_data: "Načítavajú sa údaje…",
      cached_data: "Používajú sa údaje z vyrovnávacej pamäte",
      success: "Hotovo",
      mutation_pending: "Čaká sa na uloženie zmeny…",
      mutation_success: "Zmena sa uložila",
    },
  },
};
