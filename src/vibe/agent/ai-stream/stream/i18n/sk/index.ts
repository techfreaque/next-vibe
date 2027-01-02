// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/sk";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Over si totožnosť u poskytovateľa",
    capTitle: "Limit kreditov u poskytovateľa",
    idReason:
      "Kredity sa kupovali aj ukradnutými kartami. Pripojený poskytovateľ potrebuje overiť tvoju totožnosť, kým vybaví túto požiadavku.",
    capReason:
      "Pripojený poskytovateľ dočasne obmedzuje čerpanie kreditov, aby zabránil podvodom s ukradnutými kartami. Z limitu ti na túto požiadavku nezostalo dosť kreditov.",
    remaining: "V rámci limitu môžeš ešte minúť {{credits}} kreditov",
    unlocks: "Limit sa zruší {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Odoslaním prijímate",
    link: "podmienky",
    after: "",
  },
  category: "Agent",
  tags: {
    streaming: "Streamovanie",
    chat: "Chat",
    ai: "AI",
  },

  run: {
    post: {
      title: "Spustiť agenta AI",
      titleShort: "Spustiť agenta",
      dynamicTitle: "Spustenie AI{{suffix}}: {{prompt}}",
      description:
        "Zverte úlohu špecializovanému agentovi AI a vráťte jeho odpoveď. Tvorbu a úpravy zručností či osobností AI vždy delegujte cez skill='skill-creator'. Odovzdajte parametre skill a prompt. Agent vybaví zvyšok. Spotreba kreditov závisí od modelu. Pole outcome hovorí, či máš odpoveď: answered (odpovedané), noFinalAnswer (beh skončil pred odpoveďou; text obsahuje, čo sa dovtedy napísalo) alebo stoppedByProvider (zastavené poskytovateľom). steps počíta kroky modelu, creditCost je cena behu.",
      container: {
        title: "Spustiť agenta AI",
        description:
          "Nastaviť predbežné volania a zadanie pre spustenie AI bez používateľského rozhrania",
      },
      fields: {
        provider: {
          label: "Vlastné predplatné",
          description:
            "Beží cez predplatné, do ktorého si na tomto počítači prihlásený, namiesto kreditov. Názov modelu potom znamená model tohto predplatného.",
        },
        cwd: {
          missing: "Priečinok {{cwd}} neexistuje.",
          label: "Priečinok projektu",
          description:
            "Priečinok na tomto počítači, v ktorom agent pracuje. Iba pre administrátorov. Prázdne: agent cez tvoje vlastné predplatné dostane vlastný pracovný priečinok, iný model žiadny. Pomenovaný agent si ho ponechá.",
        },
        sandbox: {
          label: "Čo smie robiť",
          description:
            "Čo smie agent vo svojom priečinku na tomto počítači. Pomenovaný agent si nastavenie ponechá.",
          options: {
            readOnly: "Iba čítať",
            workspaceWrite: "Meniť súbory v priečinku",
            fullAccess: "Všetko na tomto počítači",
          },
        },
        effort: {
          label: "Úsilie pri premýšľaní",
          description:
            "Ako dlho model premýšľa, kým začne konať. Viac trvá dlhšie a minie viac z tvojho predplatného alebo viac kreditov.",
          options: {
            low: "Nízke",
            medium: "Stredné",
            high: "Vysoké",
            xhigh: "Veľmi vysoké",
            max: "Maximálne",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Úloha zo súboru",
          description:
            "Súbor na tomto počítači s úlohou, napríklad dlhé zadanie.",
          invalid: "Napíš úlohu alebo uveď súbor, nie oboje.",
        },
        interactiveMode: {
          opened:
            "{{cli}} je otvorený v termináli. Ak má volanie úlohu, výsledok príde sám.",
          label: "Otvoriť v termináli",
          description:
            "Otvorí agenta v okne terminálu na tomto počítači. Tam sa s ním rozprávaš priamo.",
        },
        sessionName: "Názov relácie",
        freshSession: "Začať novú reláciu",
        taskTitle: "Názov úlohy",
        favoriteId: {
          label: "ID obľúbenej položky",
          description:
            "Slug uloženej obľúbenej konfigurácie (napr. 'thea-cheap'). Naraz načíta zručnosť, model aj nástroje a má prednosť pred poľom skill. Slug samotnej zručnosti patrí do poľa skill.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Automaticky podľa zostávajúceho limitu",
          label: "Model (iba CLI)",
          description:
            "Priamo vyberte model LLM. Platí iba v CLI. Na ostatných platformách použite favoriteId alebo skill. Rýchle: claude-haiku-4.5 a gemini-2.5-flash. Vyvážené: claude-sonnet-4.6 a gpt-5. Výkonný: claude-opus-4.7. Bezplatný: qwen3_235b-free.",
        },
        skill: {
          label: "Zručnosť",
          description:
            "Identifikátor zručnosti, napríklad 'thea' alebo 'thea__uncensored'. Určuje osobnosť AI a systémové zadanie. Pre obľúbenú konfiguráciu použite favoriteId. Na tvorbu a úpravu zručností použite 'skill-creator'.",
          placeholder: "default",
        },
        prompt: {
          label: "Zadanie",
          description:
            "Hlavný pokyn alebo otázka pre AI. Formulujte ju konkrétne. Ak zadáte preCalls, AI použije výsledky týchto volaní ako kontext. Odkazy na potrebné súbory vložte do tohto textu.",
          placeholder: "Zadaj pokyn…",
        },
        instructions: {
          label: "Extra systémové pokyny",
          description:
            "Nepovinné pokyny pridané do systémového zadania. Určujú formát, tón alebo dĺžku odpovede. Príklad: „Odpovedz stručne a iba vo formáte JSON.“",
          placeholder: "Odpovedz stručne, najviac jedným odsekom.",
        },
        preCalls: {
          label: "Predbežné volania",
          description:
            "Nástroje, ktoré sa zavolajú pred odoslaním zadania. Výsledky sa pridajú do kontextu. Dostupné nástroje a ich argumenty zobrazíš pomocou tool-help.",
          routeId: {
            label: "ID nástroja",
            description:
              "Alias alebo úplný názov nástroja, napríklad web-search alebo agent_skills_GET. Dostupné nástroje zobrazíš pomocou tool-help.",
            placeholder: "web-search",
          },
          args: {
            label: "Argumenty",
            description:
              'Argumenty nástroja ako dvojice kľúč a hodnota. Zlúčte urlPathParams a polia tela do jedného objektu, napríklad {"query": "latest news", "maxResults": 5}.',
          },
        },
        availableTools: {
          label: "Povolené na spustenie",
          description:
            "Nástroje povolené na spustenie v tomto behu. [] = iba text: žiadne nástroje, model len píše (vhodné na koncepty). Zoznam = obmedzí spustenie na tieto nástroje (plus pripnuté nástroje). Vynechanie alebo null použije nástroje zručnosti alebo obľúbenej konfigurácie.",
          toolId: {
            label: "ID nástroja",
            description:
              "Alias alebo úplný názov nástroja, napríklad execute-tool, tool-help alebo web-search",
          },
          fixedInput: {
            label: "Pevné hodnoty",
            description:
              "Hodnoty, ktoré musí mať každé volanie tohto nástroja v tomto behu. Null nechá pole prázdne.",
          },
          requiresConfirmation: {
            label: "Vyžaduje potvrdenie",
            description:
              "Pred spustením nástroja počkať na potvrdenie používateľa",
          },
        },
        pinnedTools: {
          label: "V kontexte modelu",
          description:
            "Nástroje vždy načítané do kontextu modelu. Zoznam = načíta presne tieto nástroje do kontextu (vždy spustiteľné). Vynechanie alebo null použije predvolené nástroje zručnosti alebo obľúbenej konfigurácie, prípadne zadané availableTools.",
          toolId: {
            label: "ID nástroja",
            description:
              "Alias alebo úplný názov nástroja, ktorý sa načíta do kontextu",
          },
          requiresConfirmation: {
            label: "Vyžaduje potvrdenie",
            description:
              "Či nástroj pred spustením vyžaduje potvrdenie používateľa",
          },
        },
        maxTurns: {
          label: "Najviac krokov",
          description:
            "Najvyšší počet krokov modelu v tomto spustení. Ak pole necháte prázdne, použije sa limit z nastavení četu.",
        },
        appendThreadId: {
          label: "ID vlákna na pokračovanie",
          description:
            "UUID existujúceho vlákna, v ktorom chceš pokračovať. Nová správa sa pridá do tohto vlákna. Ak pole vynecháš, vznikne nové vlákno.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Priečinok pre ukladanie",
          description:
            "Kam sa uloží vlákno. Hodnoty: cron (Na pozadí, predvolené) zbiera všetky automatické spustenia (Dreamer, Autopilot, naplánované úlohy). private je váš priečinok, shared tímový, public verejný a incognito nič neuloží.",
          options: {
            background: "Na pozadí",
            private: "Súkromné",
            shared: "Zdieľané",
            public: "Verejné",
            incognito: "Inkognito (bez uloženia)",
          },
        },
        subFolderId: {
          label: "ID podpriečinka",
          description:
            "Voliteľné UUID podpriečinka v koreňovom priečinku. Slúži na ručné usporiadanie. Pri programovom volaní ai-run alebo volaní z nástrojov AI pole vynechajte. Pri automatizácii alebo práci agenta ho nechajte prázdne.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Vylúčenie spomienok",
          description:
            "Vynechá uložené spomienky z kontextu. Použite pri verejných botoch alebo samostatných úlohách. Predvolená hodnota: false.",
        },
      },
      response: {
        endedEarly: "Skončilo predčasne",
        text: "Text odpovede AI bez značiek uvažovania. Ak model nič nevytvoril, hodnota je null.",
        promptTokens: "Spotrebované vstupné tokeny (vstupné náklady)",
        completionTokens: "Vygenerované výstupné tokeny (výstupné náklady)",
        creditCost:
          "Kredity odpočítané za toto spustenie. V režime inkognito je hodnota null.",
        threadId:
          "UUID vlákna, v ktorom je výsledok uložený. Ak má rootFolderId hodnotu 'incognito', výsledok je null. V konverzácii pokračujte cez appendThreadId.",
        lastAiMessageId:
          "UUID poslednej správy asistenta. Použi ho na vytvorenie vetvy alebo odkázanie na odpoveď.",
        threadTitle: "Automaticky vytvorený názov vlákna",
        threadCreatedAt: "Čas vytvorenia vlákna vo formáte ISO 8601",
        preCallResults: {
          title: "Výsledky predbežných volaní",
          routeId: "Zavolaný nástroj",
          succeeded: "Či sa volanie podarilo",
          errorMessage: "Chybové hlásenie pri zlyhaní volania",
        },
      },
      errors: {
        validation: {
          title: "Chyba overenia",
          description: "Zadané parametre sú neplatné",
        },
        unauthorized: {
          title: "Bez oprávnenia",
          description: "Vyžaduje sa prihlásenie",
        },
        forbidden: {
          title: "Prístup zakázaný",
          description: "Prístup zamietnutý",
        },
        notFound: {
          title: "Nenájdené",
          description: "Koncový bod alebo zdroj sa nenašiel",
        },
        internal: {
          title: "Chyba servera",
          description: "Pri spustení AI nastala interná chyba servera",
        },
        network: {
          title: "Chyba siete",
          description: "Pri spustení AI nastala chyba siete",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Vyskytla sa neočakávaná chyba",
        },
        unsaved: {
          title: "Neuložené zmeny",
          description: "Konflikt neuložených zmien",
        },
        conflict: {
          title: "Konflikt",
          description: "Nastal konflikt údajov",
        },
      },
      skillNotFound:
        "Skill '{{skill}}' neexistuje. Použiť môžeš napríklad: {{skills}}. Všetky vypíše nástroj {{skillsTool}}. Uložená obľúbená položka patrí do favoriteId, nie do skill.",
      success: {
        title: "Agent AI dokončil úlohu",
        description: "Agent AI úspešne dokončil úlohu",
      },
      backButton: {
        label: "Späť",
      },
    },
  },
  route: {
    errors: {
      invalidJson: "Neplatný JSON v tele požiadavky",
      invalidRequestData: "Neplatné údaje požiadavky ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} beží iba na tomto počítači, v bežnom chate. V režime inkognito ani cez vzdialené pripojenie ho nespustíš.",
      modelAdminOnly:
        "Model {{model}} nie je dostupný pre tvoj účet. Vyber iný model.",
      unknownLinkedModel: "Vyber si iný model, pretože „{{model}}“ nepoznáme.",
      modelUnavailableHere:
        "Model {{model}} teraz nie je dostupný. Vyber iný model a pokračuj.",
      threadPostForbidden:
        "V tomto vlákne nemáš oprávnenie prispievať. Ak chceš pokračovať, začni nový čet.",
      archiveNotAllowed:
        "ZIP ani iné archívy sa priložiť nedajú. Na celé projekty použi verziu na vlastnom zariadení: pracuje priamo s priečinkami v tvojom počítači.",
      fileTypeNotAllowed:
        "{{fileType}} sa nedá priložiť. Fungujú obrázky, zvuk, video, PDF, Word, Excel, text a kód.",
      storedAttachmentUnavailable:
        "Priložený súbor už nie je dostupný. Prilož ho znova a odošli.",
      fileNotSaved:
        "Súbor sa nepodarilo uložiť, preto sa nič neodoslalo. Tvoj text zostal v poli na správu.",
      messageNotSaved:
        "Správu sa nepodarilo uložiť, preto sa nič neodoslalo. Tvoj text zostal v poli na správu. Skús to znova.",
      streamCreationFailed: "Nepodarilo sa pripojiť k službe AI. Skús znova.",
      creditValidationFailed: "Nepodarilo sa overiť zostatok kreditov",
      noIdentifier: "Chýba ID používateľa alebo kontaktu",
      insufficientCredits:
        "Nemáš dosť kreditov. Cena je {{cost}} a tvoj zostatok je {{balance}}. Doplň si kredity alebo vyber lacnejší model.",
      authenticationRequired:
        "Ak chceš ukladať čety do priečinkov, prihlás sa. Na anonymné čety použi režim inkognito.",
    },
  },
  words: "Len to, čo zaznelo",
  everything: "Vypočuť všetko",
  post: {
    storedAttachments: {
      label: "Uložené video a audio súbory",
      description: "Odkazy na veľké súbory už nahraté do tohto chatu.",
    },
    attachmentAudioModes: {
      label: "Čo počúvať v každom zvukovom súbore",
      description:
        "Dodrž poradie príloh. Ak nič nevyberieš, spracuje sa celý zvuk.",
    },
    title: "Čet s AI",
    titleShort: "Čet s AI",
    description:
      "Zobrazuje odpovede modelov ako Claude, GPT, Gemini a Llama priebežne. Podporuje text, hlas, prílohy a používanie nástrojov agentom AI.",
    form: {
      title: "Nastavenia četu s AI",
      description: "Nastaviť parametre četu s AI a jeho správy",
    },
    operation: {
      label: "Činnosť",
      description: "Akcia, ktorá sa má so správou vykonať",
      options: {
        send: "Poslať správu",
        retry: "Zopakovať správu",
        edit: "Upraviť správu",
        answerAsAi: "Odpovedať ako AI",
      },
    },
    rootFolderId: {
      label: "Koreňový priečinok",
      description:
        "Koreňový priečinok chatu. incognito nenecháva na serveri žiadnu kópiu: odpoveď príde iba cez živý kanál a neskôr sa už nedá prečítať. Vyberte private, ak ju chcete čítať cez thread-messages.",
    },
    subFolderId: {
      label: "Podpriečinok",
      description: "Nepovinný podpriečinok v koreňovom priečinku",
    },
    threadId: {
      label: "ID vlákna",
      description:
        "Platné UUID vlákna, do ktorého sa správa odošle. Ak vlákno ešte nemáš, vytvor ho.",
    },
    userMessageId: {
      label: "ID správy používateľa",
      description: "ID správy používateľa vytvorené klientom",
    },
    parentMessageId: {
      label: "ID nadradenej správy",
      description: "ID nadradenej správy pre vetvenie vlákna",
    },
    replacesMessageIds: {
      label: "Nahradené správy",
      description:
        "Správy, ktoré neprešli a ktoré táto správa nahrádza. Ak dorazia neskôr, zostanú bez odpovede",
    },
    leafMessageId: {
      label: "ID poslednej správy vo vetve",
      description:
        "ID poslednej správy v aktuálnej vetve. Aktívnu vetvu určuje nezávisle od adresy URL.",
    },
    incognitoThreadTitle: {
      label: "Názov vlákna v režime inkognito",
      description:
        "Aktuálny názov vlákna v režime inkognito. Posiela ho klient, pretože server takéto vlákna neukladá.",
    },
    incognitoThreadDescription: {
      label: "Opis vlákna v režime inkognito",
      description: "Aktuálny opis vlákna v režime inkognito",
    },
    messageHistory: {
      label: "História správ",
      description: "Nepovinná história správ pre režim inkognito",
    },
    content: {
      label: "Obsah správy",
      description: "Obsah správy, ktorá sa má zaslať",
      placeholder: "Napíš správu…",
    },
    role: {
      label: "Rola",
      description: "Rola odosielateľa správy",
    },
    model: {
      label: "Model",
      description: "Model AI určený na generovanie",
    },
    skill: {
      label: "Zručnosť",
      description:
        "ID alebo slovný identifikátor zo zoznamu zručností, prípadne v tvare slug__variant. Ak zručnosť nechceš určiť, pole vynechaj alebo použi hodnotu default. Neznáme ID použijú predvolené nastavenie.",
    },
    systemPrompt: {
      label: "Systémové zadanie",
      description: "Nepovinné systémové pokyny",
      placeholder: "Zadaj systémové zadanie…",
    },
    timezone: {
      label: "Časové pásmo",
      description:
        "Časové pásmo používateľa na jednotné časové údaje pri ukladaní do vyrovnávacej pamäte",
    },
    imageSize: {
      label: "Veľkosť obrázku",
      description:
        "Rozmery obrázka, napríklad square (štvorec), landscape (na šírku) alebo portrait (na výšku)",
    },
    imageQuality: {
      label: "Kvalita obrázku",
      description: "Kvalita vygenerovaného obrázka (standard alebo hd)",
    },
    musicDuration: {
      label: "Trvanie hudby",
      description: "Trvanie vygenerovaného zvukového klipu",
    },
    favoriteConfig: {
      label: "Nastavenia obľúbenej položky",
      description:
        "Úplná aktívna obľúbená konfigurácia vrátane výberu modelov, nástrojov a kontextu. Hodnota null znamená, že nie je vybratá žiadna obľúbená konfigurácia. Použijú sa nastavenia zručnosti alebo systému.",
    },
    toolConfirmation: {
      label: "Potvrdenie nástroja",
      description: "Rozhodnutie používateľa o spustení nástroja",
      errors: {
        messageNotFound: "Správa o volaní nástroja sa nenašla",
        toolCallMissing: "Chýbajú metadáta ToolCall",
        alreadyDecided:
          "O tomto volaní je už rozhodnuté. Tvoja zmena sa nevykonala.",
        otherTool:
          "Karta uvádza iný nástroj než toto volanie. Nič sa nespustilo.",
        olderPage:
          "Stránka sa medzitým aktualizovala, preto sa nič nespustilo. Obnov ju a skontroluj kartu ešte raz.",
      },
    },
    resumeToken: {
      label: "Token na obnovenie",
      description: "Token na obnovenie prerušeného prenosu",
    },
    voiceMode: {
      language: "Jazyk hlasu",
      label: "Hlasový režim",
      description: "Konfigurácia pre hlasovú interakciu",
      enabled: {
        label: "Povoliť hlasový režim",
        description: "Povoliť hlasovú interakciu pomocou prevodu textu na reč",
      },
    },
    audioInput: {
      validation: { maxSize: "Vyberte súbor s najviac 25 MB." },
      language: "Jazyk nahrávky",
      title: "Zvukový vstup",
      description: "Nahraj audio súbor pre hlasový režim",
      file: {
        label: "Audio súbor",
        description: "Zvukový súbor na prepis a spracovanie",
      },
    },
    attachments: {
      label: "Prílohy",
      description: "Súbory pripojené k správe (obrázky, dokumenty atď.)",
    },
    executionContext: {
      label: "Kontext vykonania",
      description:
        "Spôsob spracovania odpovede: lokálne, cez vzdialenú inštanciu alebo cez inference-provider. Bežné požiadavky četu sa predvolene spracúvajú lokálne.",
    },
    response: {
      title: "Priebežná odpoveď",
      description: "Priebežne generovaná odpoveď AI",
      success: "Prenos sa úspešne dokončil",
      messageId: "ID správy",
      threadId: "ID vlákna",
      totalTokens: "Celkový počet použitých tokenov",
      finishReason: "Dôvod dokončenia",
      lastAiMessageContent: "Konečný obsah správy AI",
      lastGeneratedMediaUrl: "Adresa URL vygenerovaného média",
      totalCreditsDeducted: "Odpočítané kredity",
    },
    errors: {
      unauthorized: {
        title: "Bez oprávnenia",
        description: "Priebežné odpovede AI vyžadujú prihlásenie",
      },
      validation: {
        title: "Chyba overenia",
        description: "Zadané parametre požiadavky sú neplatné",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala chyba interného servera",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete počas streamovania",
      },
      connectionGone: {
        title: "Spojenie sa stratilo",
        description:
          "Tvoja správa nedorazila: spojenie so serverom sa prerušilo. Skontroluj internet a pošli ju znova.",
      },
      serviceUnavailable: {
        title: "Vzdialená inštancia je nedostupná",
        description:
          "Nepodarilo sa pripojiť k inštancii, od ktorej toto vlákno závisí",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Nemáš oprávnenie na priebežné odpovede AI",
      },
      notFound: {
        title: "Nenájdené",
        description: "Koncový bod na priebežné odpovede AI sa nenašiel",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt údajov nastal počas streamovania",
      },
    },
    success: {
      title: "Úspech",
      description: "Odpoveď AI sa úspešne vygenerovala",
    },
  },
  enums: {
    role: {
      user: "Používateľ",
      assistant: "Asistent",
    },
  },
  debugView: {
    systemPromptTitle: "Systémové zadanie",
    copied: "Skopírované!",
  },
  errorTypes: {
    streamError: "Chyba prenosu odpovede",
  },
  error: {
    title: "Chyba prenosu odpovede",
  },
  info: {
    waitsForApproval:
      "Táto úloha čaká na človeka. Chce použiť nástroj, ktorý sa najprv pýta. Povoľte ho alebo odmietnite v jej chate a bude pokračovať.",
    turnEndedAfterTools:
      "Model ukončil tento ťah po použití nástrojov. Tlačidlom „Pokračovať“ spustíš nový ťah s uloženými výsledkami.",
    streamInterrupted: "Odpoveď sa prerušila. Doterajší text sme uložili.",
    billingFailed:
      "Odpoveď sa zastavila, pretože sa nepodarilo odpočítať kredity. Nič sa nestratilo. O chvíľu odošli správu znova.",
    budgetExceeded:
      "Úloha na pozadí dosiahla limit kreditov. Ak má pokračovať, zvýš jej rozpočet v nastaveniach limitov úloh.",
    taskWatchdog:
      "Dohľad úlohu zastavil, pretože prekročila povolený čas, počet krokov alebo počet volaní nástrojov.",
    turnOutputLimit:
      "Odpoveď dosiahla maximálnu dĺžku. Tlačidlom „Pokračovať“ nadviažete tam, kde sa skončila.",
    turnStepLimit:
      "AI sa pozastavila. Počet vykonaných krokov: {{steps}}. Pokračuj odtiaľto.",
    runStepLimit:
      "AI sa pozastavila. Limit krokov pre toto spustenie: {{steps}}. Pokračuj odtiaľto alebo ju spusti znova s vyšším limitom.",
    raiseTurnStepLimit: "Zvýš limit krokov v nastaveniach četu",
    turnCreditLimit:
      "AI sa pozastavila. Táto odpoveď už minula {{used}} kreditov (limit: {{limit}}). Pokračuj odtiaľto.",
    raiseTurnCreditLimit: "Zmeň limit kreditov v nastaveniach četu",
    truncatedToolCall:
      "AI sa pozastavila: volanie „{{tool}}“ sa dvakrát po sebe odseklo na výstupnom limite modelu, takže sa nič neuložilo. Pokračuj a napíše to po menších častiach.",
    unavailableNextStep:
      "AI sa zastavila pred ďalším krokom: kontrola kreditov sa nedokončila. Nič sa nestratilo. Pokračuj odtiaľto.",
  },
  errors: {
    turnCreditLimitBeforeStart:
      "Z limitu na túto odpoveď zostáva {{remaining}} kreditov. Ďalšia požiadavka bude stáť približne {{cost}} kreditov. Ak ju chceš spustiť, zmeň limit v nastaveniach.",
    toolExecutionError: "Nástroj sa nepodarilo spustiť. Skús znova.",
    toolExecutionErrorDetail: "Chyba nástroja: {{error}}",
    toolExecutionFailed: "Vykonanie nástroja zlyhalo. Skús znova.",
    toolDisabledByUser:
      "Tento nástroj bol vypnutý používateľom. Nepokúšajte sa ho volať znova.",
    userDeclinedTool: "Vykonanie nástroja bolo zrušené.",
    userRefusedTool:
      "Zamietnuté. Nič sa nespustilo ani nezmenilo. Neskúšať znova, pokiaľ to nie je výslovne žiadané.",
    streamError: "Odpoveď AI sa nedokončila. Skús znova.",
    agentStopped: "Agent skončil skôr, než prácu dokončil: {{cause}}",
    answerNotSaved:
      "Odpoveď sa pre chybu databázy nepodarilo uložiť celú ({{cause}}). Skús znova.",
    pendingToolCall:
      "Nástroj ešte beží na pozadí. Pred pokračovaním počkaj, kým sa dokončí.",
    streamProcessingError: "Odpoveď AI sa nepodarilo spracovať. Skús znova.",
    timeout: "AI prestala odpovedať. Skús znova.",
    providerFirstTokenTimeout:
      "{{model}} práve odpovedá príliš pomaly. Skús znova alebo vyber iný model.",
    providerStallTimeout:
      "{{model}} prestal odpovedať. Skús znova alebo vyber iný model.",
    providerStallTimeoutPartial:
      "{{model}} sa zastavil uprostred odpovede. Čiastočná odpoveď je uložená: pokračuj v nej, skús znova alebo vyber iný model.",
    antigravityToolPermissionDenied:
      "Antigravity prerušilo úlohu, pretože nástroj nedostal povolenie.",
    noResponse: "AI nevygenerovala odpoveď. Skús znova.",
    creditBudgetReached:
      "Minuli sa ti kredity a odpoveď sa zastavila. Ak chceš pokračovať, doplň si kredity.",
    emptyAnswer:
      "Model nevytvoril odpoveď. Platíš iba sumu, ktorú účtoval poskytovateľ, bez poplatku platformy. Skús znova alebo vyber iný model.",
    contentFiltered:
      "Odpoveď zablokoval filter obsahu poskytovateľa. Skús iný model.",
    contentFilteredByHost:
      "{{host}}, poskytovateľ modelu {{model}}, odmietol túto požiadavku podľa svojich pravidiel pre obsah.",
    contentFilteredByHostFree:
      "{{host}}, poskytovateľ modelu {{model}}, odmietol túto požiadavku podľa svojich pravidiel pre obsah. Za tento ťah vám neboli odpočítané žiadne kredity.",
    contextTooLong:
      "Správa s históriou presahuje kontextové okno modelu. Skráť správu, otvor nový čet alebo vyber model s väčším kontextovým oknom.",
    providerRequestTextFirewall:
      "Firewall poskytovateľa zablokoval text požiadavky.",
    providerRequestTooLarge:
      "Požiadavka je pre tohto poskytovateľa príliš veľká. Skráťte konverzáciu, odstráňte veľké prílohy alebo zmeňte model.",
    providerInvalidImage:
      "Tento model nedokázal prečítať obrázok v chate. Nahrajte ho znova vo formáte JPEG alebo PNG, prípadne začnite nový chat.",
    imageTooLarge:
      "Obrázok presahuje limit modelu. Pošli menší obrázok a skús znova.",
    tooManyImages:
      "Tento chat obsahuje viac obrázkov, než model prijme v jednej požiadavke. Stlač „Pokračovať“: najnovšie obrázky dostane priamo, staršie ako textový popis.",
    malformedToolCall:
      "Model odoslal neplatné volanie nástroja a nástroj sa nespustil. Stlač „Pokračovať“ a model to skúsi znova.",
    providerDurationLimit:
      "Poskytovateľ ukončí každú požiadavku po stanovenom čase a táto odpoveď na limit narazila. Doteraz napísaný text zostal uložený. Stlač „Pokračovať“ a model ju dokončí, alebo požiadaj o kratšiu odpoveď.",
    providerBusy:
      "Model je preťažený. Skús znova o pár sekúnd alebo vyber iný model.",
    modelRetired:
      "Model {{model}} bol vyradený. Ak chceš pokračovať, vyber iný model.",
    modelUnavailable:
      "Vybraný model AI je momentálne nedostupný. Skús iný model.",
    providerBillingUncertain:
      "Poskytovateľ prerušil odpoveď bez potvrdenia nákladov na požiadavku. Pred ďalším pokusom si skontroluj spotrebu.",
    providerCreditsUnavailable:
      "Poskytovateľ tohto modelu vyčerpal kredity API. Ak chceš pokračovať, vyber iný model.",
    providerAccountHeld:
      "{{model}} je momentálne nedostupný. Vyber iný model alebo to skús neskôr. Nič sme ti neúčtovali.",
    providerModelFamilyPaused:
      "Náš poskytovateľ pozastavil modely {{family}} do {{until}}. Vyber iný model a pokračuj. Nič sme ti neúčtovali.",
    providerModelDown:
      "Podľa nášho poskytovateľa je {{model}} dočasne mimo prevádzky. Môže sa vrátiť po {{until}}. Vyber iný model a pokračuj. Nič sme ti neúčtovali.",
    rateLimitExceeded: "Príliš veľa požiadaviek. Chvíľu počkaj a skús znova.",
    insufficientCredits: "Na dokončenie požiadavky nemáš dosť kreditov.",
    balanceStoppedBeforeAnswer:
      "Odpoveď stojí ešte {{cost}} kreditov a zostáva ti {{balance}}. Získaj viac kreditov alebo vyber lacnejší model a pošli správu znova.",
    balanceAnsweredEarly:
      "Kredity sa ti takmer minuli, preto AI prestala spúšťať nástroje a odpovedala z toho, čo už našla. Získaj viac kreditov a potom napíš „pokračuj“, aby pokračovala odtiaľ.",
    balanceAnsweredWithoutTools:
      "Kredity ti stačia už len na jeden krok, preto AI odpovedala bez vyhľadávania, obrázkov a ďalších nástrojov. S viac kreditmi ich znova použije.",
    connectionFailed:
      "Nepodarilo sa pripojiť k službe AI. Skontroluj pripojenie a skús znova.",
    upstreamConnectionClosed:
      "Poskytovateľ AI prestal uprostred odpovede: spojenie sa prerušilo alebo sa reštartoval. Čo prišlo, zostáva vyššie. „Skúsiť znova“ pošle požiadavku ešte raz, alebo vyber iný model.",
    outputLimitBeforeAnswer:
      "Model dosiahol limit generovania skôr, než napísal odpoveď. Za používanie modelu sa neúčtuje poplatok platformy. Skráť zadanie alebo vyber iný model.",
    outputLimitBeforeAnswerBilled:
      "Model vyčerpal limit výstupu skôr, než stihol odpovedať. Za tento pokus sa odpočítali kredity. Skráť zadanie alebo vyber iný model.",
    emptyAnswerBilled:
      "Model sa zastavil skôr, než odpovedal. Za dokončené kroky sa odpočítali kredity. Skús znova alebo vyber iný model.",
    emptyAnswerFree:
      "Model nevytvoril odpoveď. Nič sa ti neúčtovalo. Skús znova alebo vyber iný model.",
    outputLimitBeforeAnswerFree:
      "Model dosiahol limit generovania skôr, než napísal odpoveď. Nič sa ti neúčtovalo. Skráť zadanie alebo vyber iný model.",
    reasoningBudgetExhausted:
      "Model minul celý limit výstupu na premýšľanie a k odpovedi sa už nedostal. Skús to znova, požiadaj o kratšiu odpoveď alebo vyber model s vyšším limitom výstupu.",
    invalidRequest:
      "Neplatná požiadavka. Skontroluj zadané údaje a skús znova.",
    compactingStreamError:
      "Dosiahol sa limit kontextu. Čet je príliš dlhý na automatické zhrnutie. Vytvor vetvu zo staršej správy, vyber model s väčším kontextovým oknom alebo uprav limit v nastaveniach obľúbenej položky.",
    compactingStreamErrorExpensive:
      "Dosiahol sa limit kontextu. Počet tokenov: {{tokens}}. Väčšie kontextové okno môže zvýšiť cenu. Najprv skús vytvoriť vetvu zo staršej správy alebo zmeniť model.",
    compactingException:
      "Históriu četu sa nepodarilo zhrnúť. Skús vytvoriť vetvu zo staršej správy alebo zmeniť model.",
    compactingRebuildFailed:
      "Po zhrnutí sa nepodarilo obnoviť čet. Skús vytvoriť vetvu zo staršej správy.",
    unexpectedError: "Nastala neočakávaná chyba: {{error}}. Skús znova.",
  },
  modelRetiredNotice:
    "Model {{model}} bol vyradený. Nahrádza ho {{successor}}. História chatu zostáva dostupná.",
  headless: {
    errors: {
      // Thrown when runHeadlessAiStream() is called without a resolvable model+skill.
      // Either pass model+skill directly, or pass favoriteId pointing to a favorite
      // that has a MANUAL or FILTERS modelSelection (not SKILL_BASED with no skill).
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Táto inštalácia nemá model s názvom {{model}}. Dostupné cez tvoje predplatné: {{models}}.",
      noEffort: "{{model}} nemá nastavenie úsilia. Vynechaj effort.",
      effortUnsupported:
        "{{model}} nepodporuje úsilie {{effort}}. Podporuje: {{efforts}}.",
      folderAdminOnly:
        "V priečinku na tomto počítači môže pracovať iba vlastný čet administrátora. Čety hostí, verejné, inkognito a presmerované nemôžu. Vynechaj cwd a sandbox.",
      folderLeft:
        "Tento čet pracuje v {{folder}} na tomto počítači. Táto odpoveď by bežala bez obmedzení tohto priečinka, lebo čet je verejný alebo inkognito, alebo sa na ňom podieľa pripojená inštancia. Nič sa nespustilo. Vyber model, ktorý beží na tomto počítači, alebo začni nový čet bez priečinka.",
      accessNeedsFolder:
        "sandbox určuje prístup k priečinku projektu a toto spustenie žiadny nemá. Zadaj priečinok v cwd alebo vynechaj sandbox.",
      missingModelOrSkill:
        "Chýba model, zručnosť alebo provider. Zadajte ich priamo alebo použite favoriteId obľúbenej konfigurácie s platným výberom modelu.",
      favoriteNotFound:
        "Obľúbená položka je nedostupná. Použite obľúbenú položku z tohto účtu alebo odstráňte favoriteId a zadajte zručnosť či model.",
      ambiguousModel:
        "Zadajte buď konkrétny model, alebo obľúbenú konfiguráciu či zručnosť.",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Chyba API Uncensored.ai ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Ulož si svoje nastavenia",
      subtitle: "Čety inkognito zostanú v tomto prehliadači aj po prihlásení.",
      benefits: {
        sync: {
          title: "Synchronizované medzi zariadeniami",
          body: "Tvoj spoločník, špecialisti a súkromné čety na všetkých zariadeniach.",
        },
        keep: {
          title: "O svoju prácu neprídeš",
          body: "Bez účtu zostanú tvoje nastavenia iba v tomto prehliadači. Po prihlásení sa uložia do účtu.",
        },
        private: {
          title: "Súkromné už od začiatku",
          body: "O svojich údajoch a úrovni obsahu rozhoduješ ty. Vždy.",
        },
      },
      cta: "Prihlásiť sa alebo vytvoriť účet",
      continueAsGuest: "Pokračovať ako hosť",
      note: "Z ponuky sa môžeš prihlásiť kedykoľvek neskôr.",
    },
    setup: {
      title: "Nastav si svoju AI",
      subtitle:
        "Vyber si, s kým chceš hovoriť. Ak chceš, pridaj špecialistov. Všetko môžeš neskôr zmeniť.",
      arrivalTitle: "Začni so zručnosťou {{skill}}",
      arrivalSubtitle:
        "V tomto čete odpovedá {{skill}}. O všetko ostatné sa postará tvoj spoločník.",
      arrivalLabel: "Tvoja zručnosť",
      arrivalBadge: "Súčasť výberu",
      companionLabel: "Tvoj spoločník",
      specialistsLabel: "Pridať špecialistov",
      optional: "nepovinné",
      start: "Začať čet",
      saving: "Nastavuje sa…",
      failed:
        "Nastavenia sa nepodarilo uložiť. Skontroluj pripojenie a skús znova.",
      retry: "Skúsiť znova",
      noProviderAvailable:
        "Chýba poskytovateľ AI. Ak chceš pokračovať, pridaj OPENROUTER_API_KEY alebo zapni Claude Code (CLAUDE_CODE_ENABLED=true).",
    },
    usecases: {
      coding: "Programovanie a technológie",
      research: "Výskum a analýza",
      writing: "Písanie a úprava textov",
      business: "Podnikanie a stratégia",
      creative: "Tvorba a príbehy",
      learning: "Učenie a štúdium",
      health: "Zdravie a kariéra",
      controversial: "Slobodné myslenie",
      roleplay: "Hranie rolí a postavy",
    },
  },
  mediaCompatibility: {
    switchModel: "Prejsť na {{model}}",
    providerMediaUnsupported:
      "Poskytovateľ nedokázal tomuto modelu odoslať prílohy. Zmeň model a skús to znova.",
  },
  input: {
    placeholder: "Napíš správu…",
    imagePlaceholder: "Opíš obrázok, ktorý chceš vytvoriť…",
    audioPlaceholder: "Opíš zvuk alebo hudbu, ktorú chceš vytvoriť…",
    noPermission: "Nemáš oprávnenie sem prispievať.",
    signInToPost: {
      title: "Na prispievanie stačí bezplatný účet",
      description:
        "Verejné vlákna si môže prečítať každý. Na vytvorenie vlákna alebo odpoveď potrebuješ bezplatný účet. Po registrácii sa vrátiš priamo sem.",
    },
    creditsLoadFailed: {
      title: "Zostatok sa nepodarilo načítať.",
      retry: "Skúsiť znova",
    },
    noModel: {
      title: "Nie je vybraný model",
      description: "Vyber si model v poli na správu a skús to znova.",
    },
    keyboardShortcuts: {
      enter: "Enter",
      toSend: "odošle správu",
      shiftEnter: "Shift+Enter",
      forNewLine: "vloží nový riadok",
      ctrlV: "Ctrl+V",
      orPasteFiles: "alebo vlož súbory",
    },
    speechInput: {
      transcribing: "Prepisuje sa…",
    },
    stopTask: "Zastaviť {{name}}",
    attachments: {
      uploadFile: "Pripojiť súbory",
      attachedFiles: "Pripojené súbory",
      addMore: "Pridať ďalšie",
      removeFile: "Odstrániť {{name}}",
      unreadable:
        "Prehliadač nedokázal prečítať prílohu. Odstráň ju a znova vyber súbor.",
      unreadableAtPick:
        "Prehliadač nedokázal otvoriť súbor. Vyber ho znova alebo otvor túto stránku vo svojom bežnom prehliadači.",
    },
  },
  outOfCredits: {
    cut: {
      stopped: "Zastavené pred odpoveďou",
      early: "Odpoveď za posledné kredity",
      withoutTools: "Odpoveď bez nástrojov",
    },
    compact: {
      pastDue: "Platba za predplatné je po splatnosti",
      pastDueDetail: "Skontrolujte platbu a obnovte si predplatné.",
      reviewPayment: "Skontrolovať platbu",
      balance: "Zostáva vám {{balance}} kreditov.",
      pack: "Kúpiť balík kreditov · {{price}}",
      freeUsed: "Bezplatné kredity na tento mesiac sa ti minuli",
      refillOn: "Nové dostaneš {{date}}.",
      plan: "Získať {{name}}: {{price}}/mes.",
    },
    dismiss: "Zavrieť",
    inFlight: { title: "Odpoveď ešte beží" },
    guest: {
      description:
        "Mesačné kredity s bezplatným účtom: {{signedIn}}, s odberom noviniek {{max}}. Po registrácii sa vrátiš do tohto četu.",
      privacy:
        "E-mail slúži iba na prihlásenie. Telefónne číslo ani kartu nepotrebuješ. Sledovacie nástroje tretích strán nepoužívame.",
      signUp: "Vytvoriť bezplatný účet",
      haveAccount: "Máš účet?",
      logIn: "Prihlásiť sa",
    },
    member: {
      title: "Minuli sa ti kredity",
      shortTitle: "Na túto správu nemáš dosť kreditov",
    },
  },
  imageGen: {
    sizeSquare: "Štvorec (1024 × 1024)",
    sizeLandscape: "Na šírku (1792 × 1024)",
    sizePortrait: "Na výšku (1024 × 1792)",
    qualityStandard: "Štandard",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Krátke (asi 8 s)",
    durationMedium: "Stredné (asi 15 s)",
    durationLong: "Dlhé (asi 30 s)",
  },
  voiceMode: {
    unconfiguredTitle: "Hlas nie je nastavený",
    unconfiguredDescription: "Táto zručnosť nepodporuje prevod textu na reč.",
    callMode: "Volací režim",
    callModeDescription: "AI bude reagovať hlasom",
    tapToRecord: "Ťuknutím spustiť nahrávanie",
    tapToPlay: "Ťuknutím prehrať odpoveď",
    recording: {
      paused: "Pozastavené",
      resume: "Pokračovať",
      pause: "Pozastaviť",
    },
    callOverlay: {
      listening: "Listening...",
    },
    actions: {
      cancel: "Zrušiť",
      toInput: "Späť na písanie",
      sendVoice: "Odoslať nahrávku",
      retry: "Skúsiť znova",
      download: "Stiahnuť zvuk",
      downloadHint: "Stiahni súbor a pripoj ho k ďalšej správe.",
    },
  },
  actions: {
    cancellingGeneration: "Zastavuje sa…",
    stopGeneration: "Zastaviť",
    sendMessage: "Odoslať",
    openThread: "Otvoriť vlákno",
  },
  toolsButton: {
    title: "Nástroje AI",
    tools: "Nástroje",
  },
  config: {
    folders: {
      private: "Súkromné",
      shared: "Zdieľané",
      public: "Verejné",
      background: "Na pozadí",
      incognito: "Inkognito",
      remote: "Vzdialené",
    },
  },
  models: { names: modelTranslations.names },
};
