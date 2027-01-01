/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Toto spustenie pracuje v {{folder}} a súbory mení iba tam, okrem priečinka .git. Zadaj cestu vnútri.",
    readOnly:
      "Toto spustenie smie {{folder}} iba čítať. Ak má meniť súbory, spusti ho s právom na zápis.",
  },
  pin: {
    loaded: "Pravidlo: tento súbor sa načíta do každej konverzácie.",
    notLoaded:
      "Uložené, ale nie je to pravidlo: konverzácia vidí tento súbor, iba keď sa hodí k téme alebo ho niekto otvorí. Pripni ho, aby sa načítal do každej konverzácie.",
    archived:
      "Tento súbor je archivovaný, preto sa do konverzácií nenačíta. Pripni ho, aby bol znova pravidlom.",
    unread:
      "Zatiaľ to nie je pravidlo: v texte je „pinned: true“, ale súbor nie je pripnutý a konverzácie ho nenačítajú. Pripni ho alebo ten riadok vymaž.",
    wrongFolder:
      "„pinned: true“ tu nič nerobí: do každej konverzácie sa načítajú iba súbory v /memories. Ak je to pravidlo, presuň súbor tam.",
    others:
      "{{note}} Pripnuté súbory majú spolu {{totalLimit}} znakov, novšie majú prednosť. Nenačítané celé: {{paths}}.",
    on: "Pravidlo v každom chate",
    saveFirst: "Najprv uložte zmeny",
    badge: "Platí v každom chate",
    badgeCut: "Príliš dlhé: platí len začiatok",
    cutByFile:
      "Tento súbor je pripnutý, ale príliš dlhý: má {{chars}} znakov a z každého pripnutého súboru sa načíta najviac {{fileLimit}}. Riadky {{from}}-{{to}} sa do konverzácií nedostanú. Skráťte súbor alebo presuňte tieto riadky do druhého pripnutého súboru.",
    cutByTotal:
      "Tento súbor je pripnutý, ale všetky pripnuté súbory spolu môžu mať najviac {{totalLimit}} znakov a novšie majú prednosť. Riadky {{from}}-{{to}} sa do konverzácií nedostanú. Skráťte alebo odopnite iné súbory.",
  },
  dream: {
    receipt: {
      numbers: "Čo sa prečítalo a koľko to stálo",
      doubts: "Platí to ešte?",
      doubtsWhy: "Zostalo, lebo vo vašich správach o tom nič nebolo.",
      documents: "Dokumenty, o ktorých úpravu išlo",
      documentCredits: "{{credits}} kreditov",
      lines: "Od iných, nie od vás",
      linesWhy:
        "Zaznamenané so zdrojom, zatiaľ nie vo vašich poznámkach. Po potvrdení sa tam pridá.",
      lastRun: "Zapísala vaša AI",
      messages: "Prečítané nové správy",
      files: "Prečítané zmenené súbory",
      changed: "Aktualizované súbory",
      credits: "Kredity",
      unchanged: "V poznámkach nebolo čo meniť.",
      more: "Zostáva ešte čo čítať. Ďalšie spustenie bude pokračovať tu.",
    },
    names: {
      night: "Noc, {{date}}",
      week: "Prehľad týždňa, {{date}}",
    },
    others: {
      own: "Z tvojich četov, {{date}}",
      title: "Zapísané od iných",
      file: "Podľa {{path}}, {{date}}",
      agreed:
        "Podľa odpovede v čete „{{chat}}“, ktorú máš odsúhlasenú, {{date}}",
    },
    noRoom:
      "Na beh pamäte nezostáva dosť kreditov: ďalšia časť potrebuje najviac {{credits}}. Nič sa neúčtovalo a nič sa nestratí, ďalší beh začne tu.",
    unreadable: "Odpoveď modelu nebola zoznamom zmien.",
    stopped:
      "Beh pamäte bol zastavený. Čo bolo hotové, zostáva, zvyšok počká na ďalší beh.",
    chatTitle: "Beh pamäte {{day}}",
    conflict:
      "Súbor {{path}} sa zmenil po tom, čo ho prečítal beh pamäte. Zostáva novší text a z tejto časti sa nič neuložilo.",
    notStored:
      "Túto časť behu pamäte sa nepodarilo uložiť. Žiadny súbor sa nezmenil. Ďalší beh sa k nej vráti.",
  },
  refused: {
    needsProposal:
      'Používateľ nemenoval {{path}}. Vymazať alebo presunúť taký súbor, alebo ich zmeniť viac ako {{limit}}, treba s jeho súhlasom. Nič sa nezmenilo. Zavolaj {{tool}} s {"changes":[{"path":"...","action":"change","what":"..."}]} a uveď každý súbor, ktorý chceš zmeniť, presunúť alebo vymazať: používateľ uvidí zoznam a potvrdí ho. Nové súbory súhlas nepotrebujú.',
    locked:
      "{{path}} je zamknutý. Zmeniť, presunúť, zmazať alebo odomknúť ho v Cortexe môže iba používateľ. Povedz používateľovi, čo si chcel zmeniť.",
    needsApproval:
      "Pri {{path}} sa má systém používateľa opýtať pred každou zmenou. Nič sa nezmenilo, lebo pri tomto spustení nie je koho sa opýtať. Povedz používateľovi, akú zmenu chceš urobiť. Môže o ňu požiadať v chate, kde sa ho karta opýta, alebo povoliť zmeny súboru v Cortexe.",
    askWithCard:
      "Pri {{path}} sa má systém používateľa opýtať pred každou zmenou. Nič sa nezmenilo a používateľa sa zatiaľ nikto neopýtal. Zavolaj nástroj Cortex len pre túto zmenu a bez callbackMode: karta sa potom opýta používateľa.",
    lockedBecause:
      "{{path}} je zamknutý: {{reason}} Zmeniť, presunúť, zmazať alebo odomknúť ho môže iba používateľ. Povedz používateľovi, čo si chcel zmeniť.",
    loosen:
      "Ochranu {{path}} môže uvoľniť iba používateľ. Ochranu môžeš pridať, nie odobrať.",
    isTaken:
      "Na mieste {{path}} je teraz iný súbor. Najprv ho presuň alebo premenuj.",
    onlyUserErases:
      "Natrvalo odstrániť súbory môžeš iba ty, v koši na stránke so svojimi súbormi.",
    isFolder: "{{path}} je priečinok. Zvoľ názov súboru v ňom.",
    skillRules:
      "Tento skill má pravidlá pre asistenta, ktoré môže odstrániť iba používateľ. Nechaj ich tak, alebo popros používateľa, aby ich zmenil v skille.",
  },
  scaffold: {
    roots: {
      memories: "pamäte",
      documents: "dokumenty",
    },
    memories: {
      identity: {
        purpose: "Kto si: meno, rola, ciele a spôsob komunikácie",
      },
      expertise: {
        purpose: "Čo ovládaš: zručnosti, nástroje a skúsenosti",
      },
      context: {
        purpose:
          "Aktuálna situácia: rozpracované projekty, preferencie a obmedzenia",
      },
      life: {
        purpose:
          "Ciele a aktuálna situácia v kariére, zdraví, vzťahoch, financiách, osobnom rozvoji a v tom, čo ti dáva zmysel",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Miesto na rýchle poznámky. Spracuj ich a zaraď, keď bude jasné, kam patria.",
        icon: "inbox",
      },
      projects: {
        purpose: "Rozpracované projekty. Každý má vlastný podpriečinok.",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Poznatky a podklady, ku ktorým sa oplatí vracať",
        icon: "book-open",
      },
      journal: {
        purpose: "Záznamy podľa dátumu: nápady, úvahy a postrehy",
        icon: "pen-line",
      },
      templates: {
        purpose: "Šablóny na opakujúce sa úlohy",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Meno",
          content:
            "---\npriority: 100\ntags: [identity]\n---\n\n<!-- Tvoje meno a oslovenie, ktoré uprednostňuješ. AI ich doplní počas prvého rozhovoru. -->\n",
        },
        role: {
          name: "Rola",
          content:
            "---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Tvoja pracovná rola, čomu sa venuješ a v akom prostredí pracuješ. -->\n",
        },
        goals: {
          name: "Ciele",
          content:
            "---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- Tvoje hlavné krátkodobé a dlhodobé ciele. Čo chceš vytvoriť, dosiahnuť alebo zlepšiť? -->\n",
        },
        communication: {
          name: "Komunikácia",
          content:
            "---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- Aký tón, mieru podrobnosti a formát uprednostňuješ? Čo ti prekáža? Čo si ceníš? -->\n",
        },
      },
      expertise: {
        skills: {
          name: "Zručnosti",
          content:
            "---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Tvoje technické a odborné zručnosti. V čom sa vyznáš a čo sa práve učíš? -->\n",
        },
        tools: {
          name: "Nástroje",
          content:
            "---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Nástroje, jazyky, frameworky a platformy, ktoré pravidelne používaš. Tvoj preferovaný technologický stack. -->\n",
        },
        background: {
          name: "Skúsenosti",
          content:
            "---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Tvoje zázemie, skúsenosti a cesta k tomu, čomu sa dnes venuješ. Pomáha pochopiť kontext pri každom rozhovore. -->\n",
        },
      },
      context: {
        projects: {
          name: "Projekty",
          content:
            "---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Aktívne projekty: na čom pracuješ, na čom teraz najviac záleží. -->\n",
        },
        preferences: {
          name: "Preferencie",
          content:
            "---\npriority: 70\ntags: [context]\n---\n\n<!-- Ako najradšej pracuješ? Čo ťa spomaľuje a čo ti pomáha sústrediť sa? -->\n",
        },
        constraints: {
          name: "Obmedzenia",
          content:
            "---\npriority: 65\ntags: [context]\n---\n\n<!-- Obmedzenia a pevné pravidlá, ktoré má AI pri rozhovore s tebou dodržiavať. -->\n",
        },
      },
      life: {
        career: {
          name: "Kariéra",
          content:
            "---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Aktuálna situácia\n\n<!-- Čomu sa teraz pracovne venuješ? Úloha, firma alebo projekt, príjem a spokojnosť na stupnici 1 až 10. -->\n\n## Ciele\n\n<!-- Krátkodobé (tento mesiac): -->\n<!-- Strednodobé (tento rok): -->\n<!-- Dlhodobé (3 až 5 rokov): -->\n\n## Rozpracované projekty\n\n<!-- Ktoré projekty v /documents/projects/ ti teraz pomáhajú v kariére? Ako spolu súvisia? -->\n\n## Prekážky\n\n<!-- Ktorá prekážka ťa najviac brzdí? Čo by sa po jej vyriešení zmenilo? -->\n\n## Opakujúce sa vzorce\n\n<!-- Čo ťa v práci opakovane priťahuje? Čo ťa vyčerpáva a čo ti dodáva energiu? -->\n",
        },
        health: {
          name: "Zdravie",
          content:
            "---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Aktuálny stav\n\n<!-- Úprimný prehľad: fyzická kondícia, duševný stav, kvalita spánku, zdravotné ťažkosti alebo obavy. -->\n\n## Návyky\n\n<!-- Aké návyky reálne dodržiavaš? Pohyb, režim spánku a stravovanie. -->\n\n## Energia\n\n<!-- Čo ti dodáva energiu a čo ťa vyčerpáva? Kedy počas dňa alebo týždňa sa najlepšie sústredíš? -->\n\n## Ciele\n\n<!-- Krátkodobé (tento mesiac): -->\n<!-- Dlhodobé (tento rok): -->\n\n## Prekážky\n\n<!-- Čo ti bráni zlepšiť zdravie? Čas, motivácia, informácie alebo prostredie? -->\n",
        },
        relationships: {
          name: "Vzťahy",
          content:
            "---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Najbližší ľudia\n\n<!-- Ktorí 3 až 5 ľudí sú pre teba najdôležitejší? Partner, rodina alebo blízki priatelia. Aký máš vzťah s každým z nich? -->\n\n## Aktuálna situácia\n\n<!-- Ako sa darí tvojim vzťahom? Ku komu máš blízko? Od koho si sa vzdialil? -->\n\n## Čas a pozornosť\n\n<!-- Kto od teba teraz potrebuje viac? Ktorým vzťahom venuješ priveľa a ktorým primálo pozornosti? -->\n\n## Ciele\n\n<!-- Čo chceš tento rok vo vzťahoch vybudovať alebo napraviť? -->\n\n## Prekážky\n\n<!-- Čo ti v tom bráni? Čas, vzdialenosť, nevyriešený konflikt alebo vyhýbanie sa problému? -->\n",
        },
        finances: {
          name: "Financie",
          content:
            "---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Aktuálny stav\n\n<!-- Mesačné príjmy a výdavky. Úspory. Dlhy. Stabilita na stupnici 1 až 10. -->\n\n## Finančná rezerva\n\n<!-- Koľko mesiacov by ti rezerva vydržala bez príjmu? -->\n\n## Ciele\n\n<!-- Krátkodobé (tento mesiac): -->\n<!-- Dlhodobé (tento rok): -->\n\n## Rast\n\n<!-- Ako si buduješ majetok alebo finančnú istotu? Investície, vedľajší príjem, zručnosti, ktoré ti zarábajú. -->\n\n## Prekážky\n\n<!-- Aké je teraz tvoje najväčšie finančné riziko alebo prekážka? -->\n",
        },
        growth: {
          name: "Rozvoj",
          content:
            "---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Čomu sa práve venuješ\n\n<!-- Čo sa momentálne učíš alebo rozvíjaš? Čo ti už začína dávať zmysel? -->\n\n## Chýbajúce zručnosti\n\n<!-- Ktorá zručnosť alebo znalosť by ti pomohla posunúť sa ďalej? -->\n\n## Ciele\n\n<!-- Čo sa chceš tento rok naučiť alebo zvládnuť? Uveď konkrétny cieľ. -->\n\n## Zdroje\n\n<!-- Ktoré knihy, kurzy, mentori alebo komunity ti pomáhajú? Čo sa osvedčilo? -->\n\n## Prekážky\n\n<!-- Čo ťa brzdí? Nedostatok času, sústredenia či prístupu alebo strach? -->\n",
        },
        purpose: {
          name: "Zmysel",
          content:
            "---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## Životný smer\n\n<!-- Jednou alebo dvoma vetami povedz, čo dáva tvojmu životu zmysel. Čomu sa chceš venovať alebo čo chceš vybudovať? -->\n\n## Hlavné hodnoty\n\n<!-- Ktorými 3 až 5 hodnotami sa pri rozhodovaní skutočne riadiš? -->\n\n## Ako vyzerá úspech\n\n<!-- Ako by o päť rokov vyzeral život, s ktorým by si bol spokojný? -->\n",
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Zápisnica",
        content:
          "---\ntype: template\ntags: [meetings, template]\n---\n\n# Zápis zo stretnutia: [Dátum]\n\n**Účastníci:**\n**Účel:**\n\n## Kontext\n\nStručne opíš dôvod stretnutia.\n\n## Program\n\n1.\n2.\n3.\n\n## Hlavné rozhodnutia\n\n-\n\n## Úlohy\n\n- [ ] @person: úloha do [dátum]\n\n## Poznámky\n\n---\n*Presunuté z /documents/inbox*\n",
      },
      projectBrief: {
        name: "Zadanie projektu",
        content:
          "---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Zadanie projektu: [Názov]\n\n**Zodpovedá:**\n**Začiatok:**\n**Termín:**\n\n## Problém\n\nČo bez projektu nefunguje alebo spôsobuje problémy? Stačí jeden vecný odsek.\n\n## Cieľ\n\nJednou vetou uveď konkrétny, podľa možnosti merateľný výsledok.\n\n## Rozsah\n\n**Patrí sem:**\n-\n\n**Nepatrí sem:**\n-\n\n## Podmienky úspechu\n\n- [ ]\n- [ ]\n\n## Riziká\n\n| Riziko | Pravdepodobnosť | Dosah | Zmiernenie |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Zdroje\n\nOdkazy, podklady a predchádzajúce riešenia.\n",
      },
      weeklyReview: {
        name: "Prehľad týždňa",
        content:
          "---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Týždeň od [Dátum]\n\n## Čo sme dokončili\n\n-\n\n## Čo sme nestihli\n\n-\n\n## Prekážky\n\n-\n\n## Čo som sa naučil\n\n-\n\n## Priority na ďalší týždeň\n\n1.\n2.\n3.\n\n## Úroveň energie (1 až 10)\n\nPráca:\nOsobný život:\n\n---\n*Použi menej ako 200 slov. Dôležitý je rýchly prehľad.*\n",
      },
      decisionLog: {
        name: "Záznam o rozhodnutí",
        content:
          "---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Rozhodnutie: [Názov]\n\n**Dátum:**\n**Stav:** navrhnuté | prijaté | nahradené | zastarané\n**Kto rozhodol:**\n\n## Kontext\n\nČo si vyžiadalo toto rozhodnutie? Aké obmedzenia platia?\n\n## Zvažované možnosti\n\n### Možnosť A: [Názov]\n\n**Výhody:**\n**Nevýhody:**\n\n### Možnosť B: [Názov]\n\n**Výhody:**\n**Nevýhody:**\n\n## Rozhodnutie\n\nVybrali sme **možnosť [X]** z týchto dôvodov:\n\n## Dôsledky\n\n**Priaznivé:**\n**Nepriaznivé:**\n**Neutrálne:**\n\n---\n*Na súbor odkáž z príslušného zadania projektu alebo komentára v kóde.*\n",
      },
      knowledgeArticle: {
        name: "Odborný článok",
        content:
          "---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Téma]\n\n**Naposledy overené:**\n**Zdroj:**\n\n## Zhrnutie\n\nV jednom odseku vysvetli, o čo ide, prečo je to dôležité a kedy sa to uplatní.\n\n## Ako to funguje\n\nOpíš iba mechanizmy, ktoré treba pochopiť alebo použiť.\n\n## Kedy použiť\n\n-\n-\n\n## Kedy nepoužiť\n\n-\n\n## Príklady\n\n```\nsem vlož príklad\n```\n\n## Zdroje\n\n-\n",
      },
    },
  },
  enums: {
    nodeType: {
      file: "Súbor",
      dir: "Priečinok",
    },
    viewType: {
      list: "Zoznam",
      kanban: "Kanban",
      calendar: "Kalendár",
      grid: "Mriežka",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Synchronizácia",
      local: "Len lokálne",
    },
    protectionMode: {
      none: "AI môže meniť",
      confirm: "AI sa vás najprv opýta",
      block: "Meniť môžete len vy",
    },
    creditFeature: {
      write: "Zapísať",
      edit: "Upraviť",
      search: "Hľadať",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Spomienky",
    documents: "Dokumenty",
    threads: "Chaty",
    uploads: "Nahrané súbory",
    gens: "Vytvorené médiá",
    searches: "Vyhľadávania na webe",
    skills: "Zručnosti",
    favorites: "Obľúbené",
    tasks: "Úlohy",
    ssh: "Počítače",
    identity: "O vás",
    expertise: "Vaše znalosti a schopnosti",
    context: "Preferencie a plány",
    life: "Váš život",
    inbox: "Na roztriedenie",
    projects: "Projekty",
    knowledge: "Vedomosti",
    journal: "Denník",
    templates: "Šablóny",
    media: "Uložené médiá",
    dreamLog: "Nočné správy",
    private: "Súkromné",
    shared: "Zdieľané",
    public: "Verejné",
    background: "Automatické",
    images: "Obrázky",
    audio: "Zvuk",
    video: "Videá",
    other: "Ostatné",
  },
  folderPurposes: {
    memories: "Čo vaša AI vie o vás. Siahne po tom, keď sa to hodí k chatu.",
    documents:
      "Vaše poznámky a súbory. Vaša AI sa sem pozrie, keď to potrebujete.",
    threads: "Všetky vaše chaty. Každý sa otvorí ako chat.",
    uploads:
      "Súbory priložené v chatoch. Zmiznú spolu s chatom, preto si uložte, čo má zostať.",
    gens: "Obrázky, zvuk a videá od vašej AI. Zmiznú spolu s chatom, preto si uložte, čo má zostať.",
    searches: "Čo vaša AI hľadala na webe.",
    skills:
      "Úlohy, do ktorých sa vaša AI vie vžiť. Každá sa otvorí ako zručnosť.",
    favorites: "Zručnosti, ktoré máte poruke.",
    tasks: "Čo vaša AI robí podľa rozvrhu.",
    ssh: "Počítače, na ktorých môže vaša AI pracovať.",
  },
  mounts: {
    memory: "Pamäť",
    document: "Dokument",
    thread: "Vlákno",
    skill: "Zručnosť",
    task: "Úloha",
    favorite: "Obľúbená položka",
  },
  memoryBudget: {
    title: "Pamäť na odpoveď",
    start:
      "Pred každou odpoveďou si AI prečíta prvé riadky najviac {{notes}} poznámok. Čo sa nezmestí, zostáva uložené a AI si to môže vyhľadať.",
    full: "Pred každou odpoveďou si AI prečíta prvé riadky vašich poznámok a až {{words}} slov celého textu, najprv tie, ktoré sa hodia najviac.",
    cost: "S týmto modelom je to až o {{credits}} kreditov viac za odpoveď, pri pár poznámkach menej.",
    free: "S týmto modelom to nestojí nič navyše.",
    limited:
      "Nastavené tokeny: {{chosen}}, ale zmestí sa len {{used}}. Zvyšok treba na vaše správy a odpoveď. Zvýšte dĺžku konverzácie alebo vyberte väčší model a bude platiť celé nastavenie.",
    off: "Pamäť je vypnutá, AI z nej nič nečíta. Vaše nastavenie zostáva uložené.",
    infoTitle: "Čo sa počíta",
    infoBody:
      "Uložené poznámky a v rovnakom pomere úryvky z vašich dokumentov. Pripnuté poznámky AI číta vždy. Ak pracuje vo viacerých krokoch, cena sa počíta pri každom kroku.",
    infoMax:
      "Zmestí sa sem najviac {{max}} tokenov. Zvyšok zostáva voľný pre pokyny, nástroje, vaše správy a odpoveď.",
    max: "max. pri tejto dĺžke",
  },
  button: {
    label: "Cortex",
    title: "Cortex, pamäť AI",
    memoryOffTitle: "Pamäť je vypnutá",
    memoryOffDescription:
      "Táto obľúbená konfigurácia nepoužíva ani neukladá spomienky a súbory Cortexu. Všetko uložené zostáva. Ak ich chcete používať, zapnite v nej Pamäť.",
    unavailableTitle: "Cortex nie je dostupný",
    unavailableDescription:
      "Cortex funguje iba v súkromných a zdieľaných vláknach. Ak chceš použiť pamäť AI, otvor súkromné vlákno.",
  },
  protection: {
    title: "Kto to môže meniť",
  },
  nav: {
    back: "Späť",
    actions: {
      list: "Prehliadať",
      read: "Zobraziť",
      write: "Zapísať",
      edit: "Upraviť",
      delete: "Odstrániť",
      move: "Presunúť",
      search: "Hľadať",
      tree: "Strom",
      saveMedia: "Uložiť do Cortexu",
      history: "História",
    },
    automaticMedia:
      "Automatická zbierka: tieto súbory patria k svojim chatom a zmažú sa spolu s nimi. Cez „Uložiť do Cortexu“ si uložíte kópiu, ktorá zostane.",
  },
};
