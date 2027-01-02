import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Obnoviť verejnú správu",
    description:
      "Obnovte odstránenú správu používateľa z overených údajov a znova k nej pripojte odpoveď.",
    authorId: "Pôvodné ID autora",
    authorName: "Pôvodné verejné meno autora",
    createdAt: "Pôvodný dátum a čas (ISO 8601)",
    parentId:
      "Pôvodné ID nadradenej správy (pri úvodnej správe nechajte prázdne)",
    childId: "Odpoveď na opätovné pripojenie",
    attachmentId: "ID uloženého obrázka (nepovinné)",
    auditReference: "Referenčné číslo auditu",
    conflict:
      "Vlákno, odpoveď alebo uložený obrázok už nezodpovedá údajom na obnovu.",
    failed: "Správu sa nepodarilo obnoviť.",
    success: "Správa bola obnovená",
  },
  attachmentModeration: {
    messageId: "Identifikátor správy",
    removeImage: "Odstrániť obrázok",
    imageRemoved: "Obrázok odstránili moderátori",
    attachmentRemoved: "Prílohu odstránili moderátori",
    illegal: "Nezákonný obsah",
    sexualMinors: "Sexuálny obsah s maloletými",
    copyright: "Autorské práva",
    privacy: "Ochrana súkromia",
    other: "Iný dôvod",
    title: "Odstrániť prílohy",
    description:
      "Natrvalo odstráni súbory z verejnej správy. Správa aj vlákno zostanú zachované.",
    attachment: "Príloha",
    all: "Všetky prílohy",
    reason: "Dôvod",
    note: "Poznámka (nepovinná, viditeľná v údajoch správy)",
    submit: "Odstrániť",
    submitting: "Odstraňuje sa…",
    success: "Prílohy odstránené",
    successDescription: "Vybrané prílohy boli odstránené.",
    notFound: "Správa alebo príloha sa nenašla.",
    forbidden: "Nemáš oprávnenie moderovať túto správu.",
    failed: "Prílohy sa nepodarilo odstrániť.",
    canModerate: "Moderovať verejné správy",
  },
  category: "Čet",
  config: {
    folders: {
      private: "Súkromné čety",
      shared: "Zdieľané čety",
      public: "Verejné čety",
      incognito: "Čety inkognito",
      background: "Čety na pozadí",
      remote: "Vzdialené čety",
    },
  },
  tags: {
    messages: "Správy",
  },
  generationProgress: {
    thinking: "Premýšľa…",
    waitsForChoice: "Pozastavené. Čaká na tvoju voľbu nižšie.",
    notArrived:
      "Tvoja správa ešte nedorazila. Spojenie neodpovedá, skúšame to ďalej.",
    receiving: "Prichádza odpoveď…",
    spentSoFar: "Doteraz spotrebované: {{cost}} kreditov",
  },
  loadingOlderMessages: "Načítavajú sa staršie správy...",
  loadingNewerMessages: "Načítavajú sa novšie správy...",
  scrollUpForOlderMessages: "Posunom nahor zobrazíš staršie správy",
  showOlderMessages: "Zobraziť staršie správy",
  showNewerMessages: "Zobraziť novšie správy",
  transcribing: "Prepisuje sa zvuk...",
  uploadingAttachments: "Nahrávajú sa súbory...",
  attachmentNotStored:
    "Už nie je uložený v tomto zariadení (úložisko prehliadača je plné)",
  gapFill: {
    transcribingAudio: "Prepisuje sa zvuk…",
    analyzingImage: "Analyzuje sa obrázok…",
    describingVideo: "Vytvára sa opis videa…",
    processingMedia: "Spracúvajú sa médiá…",
    variantUsing: "cez {{model}}",
    variantCost: "Kredity: {{cost}}",
    transcription: "Prepis",
    imageDescription: "Opis obrázka",
    videoDescription: "Opis videa",
    showTranscription: "Zobraziť prepis",
    hideTranscription: "Skryť prepis",
    showImageDescription: "Zobraziť opis obrázka",
    hideImageDescription: "Skryť opis obrázka",
    showVideoDescription: "Zobraziť opis videa",
    hideVideoDescription: "Skryť opis videa",
  },
  errorCode: "Kód chyby",
  errorActions: {
    busyAfterOutput:
      "Model sa počas odpovedania preťažil. Doterajší postup je uložený. Ak chceš pokračovať tam, kde model prestal, vyber Pokračovať.",
    retry: "Skúsiť znova",
    tryAnotherModel: "Skús iný model",
    continue: "Pokračovať",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Pokračovať",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Posledné kolo si ukončil hneď po spustení nástrojov. Ich výsledky sú uložené vyššie. Nespúšťaj ich znova. Odpovedz na základe týchto výsledkov a pokračuj ďalším krokom.",
  },
  answerNotStarted: {
    label: "Odpoveď sa nezačala",
    hint: "Tvoja správa je uložená. Skús to znova a odpoveď sa spustí.",
  },
  streamInterrupted: {
    label: "Generovanie sa zastavilo",
    hint: "Čiastočná odpoveď sa uložila. Ak chceš pokračovať, odošli novú správu.",
  },
  contentFiltered: {
    label: "Filter obsahu poskytovateľa",
  },
  errorFeedback: {
    autoReported: "Chyba bola nahlásená automaticky",
    helpFix: "Pomôž nám chybu odstrániť",
    autoContext: "[Automaticky vytvorené hlásenie chyby]",
    errorLabel: "Chyba",
    causeLabel: "Príčina",
    userContextLabel: "Doplň súvislosti (nepovinné)",
    separator: "·",
  },
  compacting: {
    title: "História bola zhrnutá",
    loading: "Skracuje sa história...",
    summarizing: "Vytvára sa súhrn konverzácie...",
  },
  get: {
    title: "Zoznam správ v konverzácii",
    titleShort: "Správy",
    description:
      "Prečíta stránku správ z chatu, od najnovších. content je text odpovede, reasoning je uvažovanie modelu pred ňou.",
    pagination: {
      before: "Pred správou s týmto ID",
      after: "Za správou s týmto ID",
      limit: "Správy na stranu",
    },
    container: {
      title: "Správy",
      description: "Zoznam správ v konverzácii",
    },
    threadId: {
      label: "ID vlákna",
      description: "ID konverzácie, z ktorej sa majú načítať správy",
    },
    rootFolderId: {
      label: "Koreňový priečinok",
      description:
        "Koreňový priečinok konverzácie. Inkognito chaty sa na server nikdy neukladajú, preto sa ich správy nedajú vypísať.",
    },
    leafMessageId: {
      label: "ID koncovej správy",
      description: "ID poslednej správy v aktuálnej vetve",
    },
    response: {
      title: "Načítané správy",
      description: "Zoznam správ v konverzácii",
      messages: {
        message: {
          title: "Správa",
          id: {
            content: "ID správy",
          },
          threadId: {
            content: "ID vlákna",
          },
          role: {
            content: "Rola",
          },
          content: {
            content: "Obsah",
          },
          parentId: {
            content: "ID nadradenej správy",
          },
          authorId: {
            content: "ID autora",
          },
          isAI: {
            content: "Správa od AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Zručnosť",
          },
          tokens: {
            content: "Tokeny",
          },
          sequenceId: {
            content: "ID postupnosti",
          },

          toolCalls: {
            content: "Volania nástrojov",
          },
          createdAt: {
            content: "Vytvorené",
          },
          updatedAt: {
            content: "Aktualizované",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Tvoj prehliadač teraz nedokáže prečítať uložené správy tohto chatu. Skús ho reštartovať. Môžeš tu písať ďalej: staré správy sa neprepíšu.",
      },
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
        description: "Na zobrazenie správ sa musíte prihlásiť",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie zobraziť tieto správy",
        incognitoNotAllowed:
          "História v režime inkognito je uložená lokálne. Otvorte konverzáciu na zariadení a v aplikácii alebo prehliadači, kde ste ju začali.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Vlákno sa nenašlo",
      },
      server: {
        title: "Chyba servera",
        description: "Vyskytla sa interná chyba servera",
        detail: "Chyba servera: {{error}}",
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
        description: "Nastal konflikt",
      },
    },
    success: {
      title: "Hotovo",
      description: "Správy sa načítali",
    },
  },
  post: {
    title: "Vytvoriť správu",
    titleShort: "Vytvoriť správu",
    description: "Vytvor novú správu v konverzácii",
    form: {
      title: "Nová správa",
      description: "Vytvor správu v konverzácii",
    },
    sections: {
      message: {
        title: "Podrobnosti správy",
        description: "Obsah a nastavenia správy",
      },
    },
    threadId: {
      label: "ID vlákna",
      description: "ID konverzácie, do ktorej sa správa pridá",
    },
    rootFolderId: {
      label: "Koreňový priečinok",
      description: "Koreňový priečinok konverzácie na smerovanie v aplikácii",
    },
    id: {
      label: "ID správy",
      description: "ID správy vytvorené klientom",
    },
    content: {
      label: "Obsah",
      description: "Obsah správy",
      placeholder: "Zadajte obsah správy...",
    },
    role: {
      label: "Rola",
      description: "Rola správy (používateľ, asistent, systém)",
    },
    parentId: {
      label: "Nadradená správa",
      description: "ID nadradenej správy na vytvorenie vetvy",
    },
    model: {
      label: "Model",
      description: "Model AI, ktorý má odpovedať",
    },
    skill: {
      label: "Zručnosť",
      description: "Zručnosť alebo rola AI pre túto správu",
    },
    metadata: {
      label: "Metadáta",
      description: "Metadáta správy (prílohy, tokeny atď.)",
    },
    response: {
      title: "Vytvorená správa",
      description: "Podrobnosti novej správy",
      message: {
        title: "Správa",
        id: {
          content: "ID správy",
        },
        threadId: {
          content: "ID vlákna",
        },
        role: {
          content: "Rola",
        },
        content: {
          content: "Obsah",
        },
        parentId: {
          content: "ID nadradenej správy",
        },
        createdAt: {
          content: "Vytvorené",
        },
        updatedAt: {
          content: "Aktualizované",
        },
      },
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Zadané údaje správy sú neplatné",
        parentNotFound: "Nadradená správa sa nenašla",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na vytváranie správ sa musíš prihlásiť",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie vytvárať správy",
        incognitoNotAllowed: "Inkognito konverzácie nie sú dostupné na serveri",
      },
      notFound: {
        title: "Nenájdené",
        description: "Vlákno sa nenašlo",
      },
      server: {
        title: "Chyba servera",
        description: "Vyskytla sa interná chyba servera",
        detail: "Chyba servera: {{error}}",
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
        description: "Nastal konflikt",
      },
      createFailed: {
        title: "Správu sa nepodarilo vytvoriť",
        description: "Pri vytváraní správy došlo k chybe",
      },
    },
    success: {
      title: "Hotovo",
      description: "Správa sa vytvorila",
    },
  },
  enums: {
    role: {
      user: "Používateľ",
      assistant: "Asistent",
    },
  },
  debugView: {
    systemPromptTitle: "Systémový prompt",
    copied: "Skopírované",
    systemMessageHint: "Systémová správa (používatelia ju nevidia)",
    systemPromptLabel: "systémové pokyny · na začiatku · z vyrovnávacej pamäte",
    upcomingContextLabel:
      "kontext pre ďalšiu odpoveď asistenta · posledná správa",
  },
  widget: {
    common: {
      send: "Odoslať",
      sending: "Odosiela sa…",
      cancel: "Zrušiť",
      close: "Zavrieť",
      copyButton: {
        copied: "Skopírované",
        copyFailed: "Kopírovanie je zablokované",
        copyToClipboard: "Kopírovať do schránky",
        copyAsMarkdown: "Kopírovať ako Markdown",
        copyAsText: "Kopírovať ako obyčajný text",
      },
      viewModeToggle: {
        linearView: "Lineárne zobrazenie",
        threadedView: "Zobrazenie podľa vlákien",
        flatView: "Zobrazenie bez vetvenia",
        debugView: "Zobrazenie na ladenie",
      },
      userMessageActions: {
        branch: "Vetva",
        retry: "Skúsiť znova",
        deleteMessage: "Odstrániť správu",
        cancelLoading: "Zrušiť načítavanie",
        stopAudio: "Zastaviť zvuk",
        playAudio: "Prehrať zvuk ({{cost}} kred.)",
      },
      assistantMessageActions: {
        answerAsAI: "Odpovedať ako AI",
        cancelLoading: "Zrušiť načítavanie",
        stopAudio: "Zastaviť zvuk",
        playAudio: "Prehrať zvuk ({{cost}} kred.)",
        actualCostUsed: "Skutočná cena",
        credits: "Kredity",
        creditsAcrossTurns: "kreditov za viacero správ",
        tokens: "Tokeny",
        tokensUsed: "Použité tokeny",
        inputTokens: "Vstup",
        outputTokens: "Výstup",
        cachedTokens: "Z vyrovnávacej pamäte",
        cachedPercent: "{{percent}} % z vyrovnávacej pamäte",
        cachedPercentTitle:
          "Z vyrovnávacej pamäte sa použilo {{percent}} % vstupných tokenov, čo znížilo cenu.",
        cached: "z vyrovnávacej pamäte",
        pipeline: "Priebeh",
        timeToFirstToken: "{{seconds}} s do prvého tokenu",
        timeToFirstTokenTitle: "Čas do prvého tokenu",
        streamingTime: "{{seconds}} s priebežného generovania",
        streamingTimeTitle: "Celkový čas priebežného generovania",
        cacheWriteTokens: "Zápis do vyrovnávacej pamäte",
        cacheWrite:
          "Počet tokenov zapísaných do vyrovnávacej pamäte: {{tokens}}",
        cacheWriteTitle:
          "Počet tokenov zapísaných do vyrovnávacej pamäte pri tejto požiadavke: {{tokens}}. Účtujú sa sadzbou za zápis do vyrovnávacej pamäte.",
        deleteMessage: "Odstrániť správu",
        upvote: "Kladný hlas",
        downvote: "Záporný hlas",
      },
      generatedMediaActions: {
        copy: "Kopírovať",
        copied: "Skopírované",
        download: "Stiahnuť",
        showPrompt: "Zobraziť pokyny",
        hidePrompt: "Skryť pokyny",
      },
    },
    messages: {
      assistant: "Asistent",
      anonymous: "Anonym",
      you: "Ty",
      edited: "upravené",
      branch: {
        previous: "Predchádzajúca vetva",
        next: "Ďalšia vetva",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Odpovedať ako AI",
        description: "Vygenerovať odpoveď AI na túto správu",
        inputPlaceholder: "Doplň súvislosti pre AI...",
        confirmLabel: "Vygenerovať",
      },
      retryModal: {
        title: "Skúsiť iný model",
        description: "Vygenerovať odpoveď znova s iným modelom",
        confirmLabel: "Skúsiť znova",
      },
    },
    threadedView: {
      replyModal: {
        title: "Odpovedať",
        description: "Odošli odpoveď na tento príspevok",
        inputPlaceholder: "Napíš odpoveď...",
        confirmLabel: "Odpovedať",
      },
      actions: {
        reply: "Odpovedať",
        replyToMessage: "Odpovedať na túto správu",
        branch: "Vetva",
        branchMessage: "Upraviť a vytvoriť vetvu",
        retry: "Skúsiť znova",
        retryWithDifferent: "Skúsiť iný model",
        answerAsAI: "Odpovedať ako AI",
        generateAIResponse: "Vygenerovať odpoveď AI",
        cancelLoading: "Zrušiť načítavanie",
        stop: "Zastaviť",
        stopAudio: "Zastaviť zvuk",
        playAudio: "Prehrať zvuk ({{cost}} kred.)",
        delete: "Odstrániť",
        deleteMessage: "Odstrániť správu",
        share: "Zdieľať",
        copyPermalink: "Kopírovať trvalý odkaz",
        upvote: "Kladný hlas",
        downvote: "Záporný hlas",
        play: "Prehrať",
        cancel: "Zrušiť",
        parent: "Prejsť na nadradenú správu",
      },
      answerModal: {
        title: "Odpovedať ako AI",
        description: "Vygenerovať odpoveď AI na túto správu",
        inputPlaceholder: "Doplň súvislosti pre AI...",
        confirmLabel: "Vygenerovať",
      },
      retryModal: {
        title: "Skúsiť iný model",
        description: "Vygenerovať odpoveď znova s iným modelom",
        confirmLabel: "Skúsiť znova",
      },
      anonymous: "Anonym",
      assistantFallback: "Asistent",
      userFallback: "Používateľ",
      youLabel: "Ty",
      authorWithId: "{{name}} ({{id}})",
      reply: "odpoveď",
      replies: "odp.",
      expandReplies: "Rozbaliť odpovede",
      collapseReplies: "Zbaliť odpovede",
      continueThread: "Pokračovať vo vlákne ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Odpovedať",
        description: "Odošli odpoveď na tento príspevok",
        inputPlaceholder: "Napíš odpoveď...",
        confirmLabel: "Odpovedať",
      },
      actions: {
        reply: "Odpovedať",
        replyToMessage: "Odpovedať na túto správu",
        branch: "Vetva",
        branchMessage: "Upraviť a vytvoriť vetvu",
        retry: "Skúsiť znova",
        retryWithDifferent: "Skúsiť iný model",
        answerAsAI: "Odpovedať ako AI",
        generateAIResponse: "Vygenerovať odpoveď AI",
        delete: "Odstrániť",
        deleteMessage: "Odstrániť správu",
        copyReference: "Kopírovať odkaz na správu",
        upvote: "Kladný hlas",
        downvote: "Záporný hlas",
      },
      answerModal: {
        title: "Odpovedať ako AI",
        description: "Vygenerovať odpoveď AI na túto správu",
        inputPlaceholder: "Doplň súvislosti pre AI...",
        confirmLabel: "Vygenerovať",
      },
      retryModal: {
        title: "Skúsiť iný model",
        description: "Vygenerovať odpoveď znova s iným modelom",
        confirmLabel: "Skúsiť znova",
      },
      anonymous: "Anonym",
      assistantFallback: "Asistent",
      youLabel: "Ty",
      replyingTo: "Odpoveď na",
      replies: "Odpovede:",
      clickToCopyRef: "Kliknutím skopíruješ odkaz",
      postsById: "Počet príspevkov s týmto ID: {{count}}",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Systémová správa (používatelia ju nevidia)",
    },
    userProfile: {
      recentPosts: "Nedávne príspevky",
      noPostsYet: "Zatiaľ žiadne príspevky",
      postCount: "Počet príspevkov: {{count}}",
    },
    screenshot: {
      capture: "Zachytiť snímku obrazovky",
      capturing: "Zachytáva sa…",
    },
    shareDialog: {
      title: "Zdieľať vlákno",
    },
    messageEditor: {
      filesMissingRetry:
        "Súbor z tejto správy sa nepodarilo načítať. Nový pokus prebehne bez neho.",
      filesMissing:
        "Súbor z tejto správy sa nepodarilo načítať. Pridaj ho znova alebo odošli ešte raz a pokračuj bez neho.",
      titles: {
        branch: "Upraviť a vytvoriť vetvu",
        reply: "Odpovedať",
        cancel: "Zrušiť",
      },
      hint: {
        branch: "Úpravou vznikne nová vetva",
        reply: "Napíš odpoveď",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Stlač",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "na nový riadok",
      },
    },
    voiceMode: {
      callMode: "Režim hovoru",
      callModeDescription: "AI odpovie hlasom",
      tapToRecord: "Ťuknutím spustíš nahrávanie",
    },
    steps: {
      thinking: "Premýšľa",
      working: "Pracuje",
      runningTool: "Používa: {{tool}}",
      thoughtProcess: "Postup uvažovania",
      thoughtFor: "Uvažovanie: {{duration}}",
      usedTools_one: "Použitý {{count}} nástroj",
      usedTools_other: "Použité nástroje: {{count}}",
      usedToolsIn_one: "Použitý {{count}} nástroj za {{duration}}",
      usedToolsIn_other: "Použité nástroje: {{count}} za {{duration}}",
      failed_one: "neúspešné: {{count}}",
      failed_other: "neúspešné: {{count}}",
      declined_one: "zamietnuté: {{count}}",
      declined_other: "zamietnuté: {{count}}",
      stopped_one: "zastavené: {{count}}",
      stopped_other: "zastavené: {{count}}",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} súbor skontrolovaný",
          few: "{{count}} súbory skontrolované",
          other: "{{count}} súborov skontrolovaných",
        },
        findings: {
          one: "{{count}} nález",
          few: "{{count}} nálezy",
          other: "{{count}} nálezov",
        },
        filesChanged: {
          one: "{{count}} súbor zmenený",
          few: "{{count}} súbory zmenené",
          other: "{{count}} súborov zmenených",
        },
        deleted: {
          one: "{{count}} položka zmazaná",
          few: "{{count}} položky zmazané",
          other: "{{count}} položiek zmazaných",
        },
        moved: {
          one: "{{count}} položka presunutá",
          few: "{{count}} položky presunuté",
          other: "{{count}} položiek presunutých",
        },
        images: {
          one: "{{count}} obrázok",
          few: "{{count}} obrázky",
          other: "{{count}} obrázkov",
        },
        videos: {
          one: "{{count}} video",
          few: "{{count}} videá",
          other: "{{count}} videí",
        },
        tracks: {
          one: "{{count}} skladba",
          few: "{{count}} skladby",
          other: "{{count}} skladieb",
        },
        filesRead: {
          one: "{{count}} súbor prečítaný",
          few: "{{count}} súbory prečítané",
          other: "{{count}} súborov prečítaných",
        },
        pagesRead: {
          one: "{{count}} stránka prečítaná",
          few: "{{count}} stránky prečítané",
          other: "{{count}} stránok prečítaných",
        },
        searches: {
          one: "{{count}} vyhľadávanie",
          few: "{{count}} vyhľadávania",
          other: "{{count}} vyhľadávaní",
        },
        codeRuns: {
          one: "{{count}} spustenie kódu",
          few: "{{count}} spustenia kódu",
          other: "{{count}} spustení kódu",
        },
      },
      done: "Hotovo",
      show: "Zobraziť kroky",
      hide: "Skryť kroky",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Potvrdiť dávku volaní nástrojov",
    },
    queue: {
      badge: "Vo fronte",
      cancelTooltip: "Odobrať z frontu a vrátiť do poľa správy",
      nextStep: "Model si to prečíta v ďalšom kroku",
      afterReply: "Spustí sa po tejto odpovedi",
      addedToReply: "Zahrnuté do odpovede",
    },
  },
  flatView: {
    timestamp: {
      sun: "Ne",
      mon: "Po",
      tue: "Ut",
      wed: "St",
      thu: "Št",
      fri: "Pi",
      sat: "So",
      format:
        "{{day}}. {{month}}. {{year}} ({{dayName}}) {{hours}}:{{mins}}:{{secs}}",
    },
  },
};
