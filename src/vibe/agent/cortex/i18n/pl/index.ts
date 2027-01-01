import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "To zadanie pracuje w {{folder}} i tylko tam zmienia pliki, poza folderem .git. Podaj ścieżkę wewnątrz.",
    readOnly:
      "To zadanie może tylko czytać {{folder}}. Żeby zmieniało pliki, uruchom je z prawem zapisu.",
  },
  pin: {
    loaded: "Reguła: ten plik jest wczytywany w każdej rozmowie.",
    notLoaded:
      "Zapisano, ale to nie jest reguła: rozmowa widzi ten plik tylko wtedy, gdy pasuje do tematu albo zostanie otwarty. Przypnij go, aby był wczytywany w każdej rozmowie.",
    archived:
      "Ten plik jest zarchiwizowany, więc rozmowy go nie wczytują. Przypnij go, aby znów był regułą.",
    unread:
      "To jeszcze nie reguła: w tekście jest „pinned: true”, ale plik nie jest przypięty i rozmowy go nie wczytują. Przypnij go albo usuń tę linię.",
    wrongFolder:
      "„pinned: true” nic tu nie daje: w każdej rozmowie wczytują się tylko pliki z /memories. Jeśli to reguła, przenieś tam ten plik.",
    others:
      "{{note}} Przypięte pliki mają razem {{totalLimit}} znaków, nowsze mają pierwszeństwo. Nie w całości wczytane: {{paths}}.",
    on: "Reguła w każdym czacie",
    saveFirst: "Najpierw zapisz zmiany",
    badge: "Obowiązuje w każdym czacie",
    badgeCut: "Za długie: działa tylko początek",
    cutByFile:
      "Ten plik jest przypięty, ale za długi: ma {{chars}} znaków, a z każdego przypiętego pliku wczytuje się najwyżej {{fileLimit}}. Wiersze {{from}}-{{to}} nie trafiają do rozmów. Skróć plik albo przenieś te wiersze do drugiego przypiętego pliku.",
    cutByTotal:
      "Ten plik jest przypięty, ale wszystkie przypięte pliki razem mogą mieć najwyżej {{totalLimit}} znaków, a nowsze mają pierwszeństwo. Wiersze {{from}}-{{to}} nie trafiają do rozmów. Skróć lub odepnij inne pliki.",
  },
  dream: {
    receipt: {
      numbers: "Co zostało przeczytane i ile to kosztowało",
      doubts: "Czy to się jeszcze zgadza?",
      doubtsWhy: "Zostało, bo w twoich wiadomościach nic o tym nie było.",
      documents: "Dokumenty, o które prosisz w czatach",
      documentCredits: "{{credits}} kredytów",
      lines: "Od innych, nie od Ciebie",
      linesWhy:
        "Zapisane ze źródłem, jeszcze nie w twoich notatkach. Po potwierdzeniu trafi do nich.",
      lastRun: "Zanotowane przez Twoją AI",
      messages: "Przeczytane nowe wiadomości",
      files: "Przeczytane zmienione pliki",
      changed: "Zaktualizowane pliki",
      credits: "Kredyty",
      unchanged: "W notatkach nie było nic do zmiany.",
      more: "Zostało jeszcze coś do przeczytania. Następne uruchomienie zacznie od tego miejsca.",
    },
    names: {
      night: "Noc, {{date}}",
      week: "Podsumowanie tygodnia, {{date}}",
    },
    others: {
      own: "Z Twoich czatów, {{date}}",
      title: "Zanotowane od innych",
      file: "Według {{path}}, {{date}}",
      agreed:
        "Według odpowiedzi z czatu „{{chat}}”, przyjętej przez Ciebie, {{date}}",
    },
    noRoom:
      "Za mało kredytów na przebieg pamięci: następna część może kosztować do {{credits}}. Nic nie pobrano i nic nie przepada, kolejny przebieg zacznie w tym miejscu.",
    unreadable: "Odpowiedź modelu nie była listą zmian.",
    stopped:
      "Przebieg pamięci został zatrzymany. To, co gotowe, zostaje, reszta czeka na następny przebieg.",
    chatTitle: "Przebieg pamięci {{day}}",
    conflict:
      "Plik {{path}} zmienił się po tym, jak odczytał go przebieg pamięci. Zostaje nowszy tekst, a z tej części nic nie zapisano.",
    notStored:
      "Nie udało się zapisać tej części przebiegu pamięci. Żaden plik się nie zmienił. Następny przebieg do niej wróci.",
  },
  refused: {
    needsProposal:
      'Użytkownik nie wymienił {{path}}. Usunięcie lub przeniesienie takiego pliku albo zmiana więcej niż {{limit}} takich plików wymaga jego zgody. Nic nie zostało zmienione. Wywołaj {{tool}} z {"changes":[{"path":"...","action":"change","what":"..."}]} i podaj każdy plik, który chcesz zmienić, przenieść lub usunąć: użytkownik zobaczy listę i ją zatwierdzi. Nowe pliki nie wymagają zgody.',
    locked:
      "{{path}} jest zablokowany. Tylko użytkownik może go zmienić, przenieść, usunąć albo odblokować w Cortex. Powiedz użytkownikowi, co chcesz zmienić.",
    needsApproval:
      "Przy {{path}} użytkownik chce być pytany przed każdą zmianą. Nic nie zmieniono, bo w tym uruchomieniu nie ma kogo zapytać. Powiedz użytkownikowi, jaką zmianę chcesz wprowadzić. Może ją zlecić na czacie, gdzie karta poprosi go o zgodę, albo zezwolić na zmiany pliku w Cortex.",
    askWithCard:
      "Przy {{path}} użytkownik chce być pytany przed każdą zmianą. Nic nie zmieniono, a użytkownika jeszcze nie zapytano. Wywołaj narzędzie Cortex tylko dla tej zmiany i bez callbackMode: wtedy karta zapyta użytkownika.",
    lockedBecause:
      "{{path}} jest zablokowany: {{reason}} Tylko użytkownik może go zmienić, przenieść, usunąć albo odblokować. Powiedz użytkownikowi, co chcesz zmienić.",
    loosen:
      "Tylko użytkownik może osłabić ochronę {{path}}. Możesz dodać ochronę, ale nie możesz jej zdjąć.",
    isTaken:
      "Pod {{path}} jest teraz inny plik. Najpierw go przenieś albo zmień mu nazwę.",
    onlyUserErases:
      "Pliki na zawsze możesz usunąć tylko Ty, w koszu na stronie ze swoimi plikami.",
    isFolder: "{{path}} to folder. Wybierz nazwę pliku w jego środku.",
    skillRules:
      "Ten skill ma zasady dla asystenta, które może usunąć tylko użytkownik. Zostaw je bez zmian albo poproś użytkownika, żeby zmienił je w skillu.",
  },
  scaffold: {
    roots: {
      memories: "wspomnienia",
      documents: "dokumenty",
    },
    memories: {
      identity: {
        purpose: "Kim jesteś: imię, rola, cele, styl komunikacji",
      },
      expertise: {
        purpose: "Co umiesz: umiejętności, narzędzia, doświadczenie",
      },
      context: {
        purpose:
          "Bieżąca sytuacja: aktywne projekty, preferencje, ograniczenia",
      },
      life: {
        purpose:
          "Cele życiowe i aktualny stan: kariera, zdrowie, relacje, finanse, rozwój, cel",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Szybkie wpisy - zapisuj od razu, porządkuj gdy kontekst jest jasny",
        icon: "inbox",
      },
      projects: {
        purpose: "Aktywna praca - jeden podfolder na projekt",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Stałe referencje - rzeczy warte zachowania na zawsze",
        icon: "book-open",
      },
      journal: {
        purpose: "Datowane wpisy - pomysły, refleksje, obserwacje",
        icon: "pen-line",
      },
      templates: {
        purpose:
          "Struktury do wielokrotnego użycia dla powtarzających się zadań",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Imię",
          content: `---\npriority: 100\ntags: [tożsamość]\n---\n\n<!-- Twoje imię i jak wolisz być nazywany. AI uzupełni to podczas pierwszej rozmowy. -->\n`,
        },
        role: {
          name: "Rola",
          content: `---\npriority: 100\ntags: [tożsamość, praca]\n---\n\n<!-- Twoja zawodowa rola, czym się zajmujesz i w jakim kontekście działasz. -->\n`,
        },
        goals: {
          name: "Cele",
          content: `---\npriority: 90\ntags: [tożsamość, cele]\n---\n\n<!-- Twoje główne cele - co chcesz zbudować, osiągnąć lub poprawić. Krótko- i długoterminowo. -->\n`,
        },
        communication: {
          name: "Komunikacja",
          content: `---\npriority: 85\ntags: [tożsamość, styl]\n---\n\n<!-- Jak preferujesz się komunikować: ton, głębokość, format, co cię irytuje, co cenisz. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Umiejętności",
          content: `---\npriority: 80\ntags: [kompetencje]\n---\n\n<!-- Twoje techniczne i zawodowe umiejętności. W czym jesteś ekspertem, czego się uczysz. -->\n`,
        },
        tools: {
          name: "Narzędzia",
          content: `---\npriority: 75\ntags: [kompetencje, tech]\n---\n\n<!-- Narzędzia, języki, frameworki i platformy, których regularnie używasz. Preferowany stack. -->\n`,
        },
        background: {
          name: "Doświadczenie",
          content: `---\npriority: 70\ntags: [kompetencje]\n---\n\n<!-- Twoje doświadczenie i jak tu dotarłeś. Kształtuje kontekst każdej interakcji. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Projekty",
          content: `---\npriority: 80\ntags: [kontekst, projekty]\n---\n\n<!-- Aktywne projekty: nad czym pracujesz, co jest teraz najważniejsze. -->\n`,
        },
        preferences: {
          name: "Preferencje",
          content: `---\npriority: 70\ntags: [kontekst]\n---\n\n<!-- Sposób pracy: jak lubisz pracować, co cię spowalnia, co pomaga ci się skupić. -->\n`,
        },
        constraints: {
          name: "Ograniczenia",
          content: `---\npriority: 65\ntags: [kontekst]\n---\n\n<!-- Ograniczenia, twarde zasady i rzeczy niepodlegające negocjacji w zachowaniu AI wobec ciebie. -->\n`,
        },
      },
      life: {
        career: {
          name: "Kariera",
          content: `---\npriority: 90\ntags: [życie, kariera, cele]\n---\n\n## Aktualny stan\n\n<!-- Co faktycznie robisz zawodowo? Rola, firma/projekt, poziom dochodów, satysfakcja 1-10. -->\n\n## Cele\n\n<!-- Krótkoterminowe (ten miesiąc): -->\n<!-- Średnioterminowe (ten rok): -->\n<!-- Długoterminowe (3-5 lat): -->\n\n## Aktywne projekty\n\n<!-- Które projekty w /dokumenty/projekty/ służą teraz twojej karierze? Jaki jest związek? -->\n\n## Przeszkody\n\n<!-- Co zmieniłoby wszystko gdyby zostało rozwiązane? Jaka jest największa przeszkoda? -->\n\n## Wzorce\n\n<!-- Powtarzające się motywy kariery: do czego wracasz, co cię wyczerpuje, co cię napędza. -->\n`,
        },
        health: {
          name: "Zdrowie",
          content: `---\npriority: 90\ntags: [życie, zdrowie, cele]\n---\n\n## Aktualny stan\n\n<!-- Szczery obraz: kondycja fizyczna, stan psychiczny, jakość snu, dolegliwości lub obawy. -->\n\n## Rutyny\n\n<!-- Co naprawdę robisz (nie co planujesz). Ćwiczenia, rytm snu, nawyki żywieniowe. -->\n\n## Energia\n\n<!-- Co cię ładuje? Co cię wyczerpuje? Kiedy w ciągu dnia/tygodnia jesteś najostrzejszy? -->\n\n## Cele\n\n<!-- Krótkoterminowe (ten miesiąc): -->\n<!-- Długoterminowe (ten rok): -->\n\n## Przeszkody\n\n<!-- Co stoi na przeszkodzie lepszemu zdrowiu? Czas, motywacja, wiedza, środowisko? -->\n`,
        },
        relationships: {
          name: "Relacje",
          content: `---\npriority: 85\ntags: [życie, relacje, cele]\n---\n\n## Bliskie osoby\n\n<!-- 3-5 osób, które liczą się najbardziej. Partner, rodzina, najbliżsi przyjaciele. Jak układa się z każdą? -->\n\n## Aktualny stan\n\n<!-- Ogólna kondycja relacji. Z kim jesteś blisko? Od kogo się oddaliłeś? -->\n\n## Inwestycja\n\n<!-- Kto potrzebuje od ciebie więcej teraz? Gdzie za bardzo, a gdzie za mało inwestujesz? -->\n\n## Cele\n\n<!-- Co chcesz zbudować lub naprawić w relacjach w tym roku? -->\n\n## Przeszkody\n\n<!-- Co stoi na drodze? Czas, odległość, nierozwiązany konflikt, unikanie? -->\n`,
        },
        finances: {
          name: "Finanse",
          content: `---\npriority: 85\ntags: [życie, finanse, cele]\n---\n\n## Aktualny stan\n\n<!-- Miesięczne przychody vs wydatki. Oszczędności. Długi. Ocena stabilności 1-10. -->\n\n## Poduszka finansowa\n\n<!-- Ile miesięcy przeżyłbyś bez dochodu? Jaki masz runway? -->\n\n## Cele\n\n<!-- Krótkoterminowe (ten miesiąc): -->\n<!-- Długoterminowe (ten rok): -->\n\n## Wzrost\n\n<!-- Jak budujesz majątek lub bezpieczeństwo finansowe? Inwestycje, dodatkowe dochody, płatne umiejętności. -->\n\n## Przeszkody\n\n<!-- Jakie jest największe ryzyko lub przeszkoda finansowa teraz? -->\n`,
        },
        growth: {
          name: "Rozwój",
          content: `---\npriority: 85\ntags: [życie, rozwój, nauka, cele]\n---\n\n## Aktualny fokus\n\n<!-- Czego aktywnie się uczysz lub co rozwijasz? Co kliknie? -->\n\n## Luka kompetencyjna\n\n<!-- Jaka umiejętność lub wiedza, jeśli zdobyta, odblokowałaby dla ciebie następny poziom? -->\n\n## Cele\n\n<!-- Czego chcesz się nauczyć lub opanować w tym roku? Bądź konkretny. -->\n\n## Zasoby\n\n<!-- Książki, kursy, mentorzy, społeczności, które pomagają. Co działa? -->\n\n## Przeszkody\n\n<!-- Co spowalnia twój rozwój? Czas, fokus, dostęp, strach? -->\n`,
        },
        purpose: {
          name: "Sens",
          content: `---\npriority: 95\ntags: [życie, sens, wartości, cele]\n---\n\n## Gwiazda przewodnia\n\n<!-- Jedno lub dwa zdania: o czym fundamentalnie jest twoje życie? Co jesteś tu, żeby zrobić lub zbudować? -->\n\n## Podstawowe wartości\n\n<!-- 3-5 wartości, które kierują twoimi decyzjami. Nie aspiracje - rzeczy, którymi naprawdę żyjesz. -->\n\n## Jak wygląda sukces\n\n<!-- Za 5 lat: jak konkretnie wygląda dla ciebie dobrze przeżyte życie? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Notatki ze spotkania",
        content: `---\ntype: szablon\ntags: [spotkania, szablon]\n---\n\n# Notatki ze spotkania - [Data]\n\n**Uczestnicy:**\n**Cel:**\n\n## Kontekst\n\nKrótkie tło - dlaczego to spotkanie się odbyło.\n\n## Agenda\n\n1.\n2.\n3.\n\n## Kluczowe decyzje\n\n-\n\n## Zadania\n\n- [ ] @osoba - zadanie - termin [data]\n\n## Notatki\n\n---\n*Przeniesiono z: /dokumenty/skrzynka*\n`,
      },
      projectBrief: {
        name: "Opis projektu",
        content: `---\ntype: szablon\ntags: [projekty, szablon]\nstatus: szkic\n---\n\n# Opis projektu: [Nazwa]\n\n**Odpowiedzialny:**\n**Start:**\n**Cel:**\n\n## Problem\n\nCo się psuje lub boli bez tego? Jeden akapit, bez wypełniacza.\n\n## Cel\n\nJedno zdanie. Konkretny wynik. Mierzalny jeśli możliwe.\n\n## Zakres\n\n**W zakresie:**\n-\n\n**Poza zakresem:**\n-\n\n## Kryteria sukcesu\n\n- [ ]\n- [ ]\n\n## Ryzyka\n\n| Ryzyko | Prawdopodobieństwo | Wpływ | Przeciwdziałanie |\n|--------|-------------------|-------|------------------|\n|        |                   |       |                  |\n\n## Zasoby\n\nLinki, referencje, wcześniejsze prace.\n`,
      },
      weeklyReview: {
        name: "Podsumowanie tygodnia",
        content: `---\ntype: szablon\ntags: [przegląd, tygodniowy, szablon]\n---\n\n# Tydzień od [Data]\n\n## Co zostało zrobione\n\n-\n\n## Co nie\n\n-\n\n## Napotkane przeszkody\n\n-\n\n## Czego się nauczyłem\n\n-\n\n## Fokus na następny tydzień\n\n1.\n2.\n3.\n\n## Poziom energii (1–10)\n\nPraca:\nOsobisty:\n\n---\n*Trzymaj poniżej 200 słów. Szybkość ważniejsza niż kompletność.*\n`,
      },
      decisionLog: {
        name: "Dziennik decyzji",
        content: `---\ntype: szablon\ntags: [decyzje, architektura, szablon]\n---\n\n# Decyzja: [Tytuł]\n\n**Data:**\n**Status:** zaproponowana | zaakceptowana | zastąpiona | przestarzała\n**Decydenci:**\n\n## Kontekst\n\nJaka sytuacja wymusiła tę decyzję? Jakie ograniczenia istnieją?\n\n## Rozważane opcje\n\n### Opcja A - [Nazwa]\n\n**Zalety:**\n**Wady:**\n\n### Opcja B - [Nazwa]\n\n**Zalety:**\n**Wady:**\n\n## Decyzja\n\nWybraliśmy **Opcję [X]**, ponieważ:\n\n## Konsekwencje\n\n**Dobre:**\n**Złe:**\n**Neutralne:**\n\n---\n*Podlinkuj ten plik z odpowiedniego opisu projektu lub komentarza w kodzie.*\n`,
      },
      knowledgeArticle: {
        name: "Artykuł z wiedzą",
        content: `---\ntype: szablon\ntags: [wiedza, referencja, szablon]\n---\n\n# [Temat]\n\n**Ostatnio zweryfikowano:**\n**Źródło:**\n\n## Podsumowanie\n\nJeden akapit. Czym to jest, dlaczego ma znaczenie, kiedy ma zastosowanie?\n\n## Jak to działa\n\nGłówna mechanika. Bez wypełniacza - tylko to, co potrzebujesz, żeby to zrozumieć lub zastosować.\n\n## Kiedy używać\n\n-\n-\n\n## Kiedy NIE używać\n\n-\n\n## Przykłady\n\n\`\`\`\nwklej przykład tutaj\n\`\`\`\n\n## Referencje\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "Plik",
      dir: "Folder",
    },
    viewType: {
      list: "Lista",
      kanban: "Kanban",
      calendar: "Kalendarz",
      grid: "Siatka",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Synchronizuj",
      local: "Tylko lokalnie",
    },
    protectionMode: {
      none: "AI może zmieniać",
      confirm: "AI najpierw pyta Ciebie",
      block: "Tylko Ty możesz zmieniać",
    },
    creditFeature: {
      write: "Zapis",
      edit: "Edycja",
      search: "Wyszukiwanie",
      embedding: "Osadzanie",
    },
  },
  folderNames: {
    memories: "Wspomnienia",
    documents: "Dokumenty",
    threads: "Czaty",
    uploads: "Przesłane pliki",
    gens: "Utworzone media",
    searches: "Wyszukiwania w sieci",
    skills: "Umiejętności",
    favorites: "Ulubione",
    tasks: "Zadania",
    ssh: "Komputery",
    identity: "O Tobie",
    expertise: "Twoja wiedza i umiejętności",
    context: "Preferencje i plany",
    life: "Twoje życie",
    inbox: "Do uporządkowania",
    projects: "Projekty",
    knowledge: "Wiedza",
    journal: "Dziennik",
    templates: "Szablony",
    media: "Zapisane media",
    dreamLog: "Raporty z nocy",
    private: "Prywatne",
    shared: "Udostępnione",
    public: "Publiczne",
    background: "Automatyczne",
    images: "Obrazy",
    audio: "Audio",
    video: "Wideo",
    other: "Inne",
  },
  folderPurposes: {
    memories: "Co Twoja AI wie o Tobie. Sięga po to, gdy pasuje do czatu.",
    documents:
      "Twoje notatki i pliki. Twoja AI zagląda tu, gdy czegoś potrzebujesz.",
    threads: "Wszystkie Twoje czaty. Każdy otwiera się jako czat.",
    uploads:
      "Pliki dołączone w czatach. Znikają razem z czatem, więc zapisz to, co ma zostać.",
    gens: "Obrazy, audio i wideo od Twojej AI. Znikają razem z czatem, więc zapisz to, co ma zostać.",
    searches: "Czego Twoja AI szukała w sieci.",
    skills:
      "Role, w które Twoja AI może wejść. Każda otwiera się jako umiejętność.",
    favorites: "Umiejętności, które masz pod ręką.",
    tasks: "Co Twoja AI robi według harmonogramu.",
    ssh: "Komputery, na których Twoja AI może pracować.",
  },
  mounts: {
    memory: "Wspomnienie",
    document: "Dokument",
    thread: "Wątek",
    skill: "Umiejętność",
    task: "Zadanie",
    favorite: "Ulubiony",
  },
  memoryBudget: {
    title: "Pamięć na odpowiedź",
    start:
      "Przed każdą odpowiedzią AI czyta pierwsze linijki notatek, najwyżej {{notes}}. To, co się nie mieści, zostaje zapisane i AI może to sprawdzić.",
    full: "Przed każdą odpowiedzią AI czyta pierwsze linijki Twoich notatek i do {{words}} słów w całości, zaczynając od najlepiej pasujących.",
    cost: "Przy tym modelu to do {{credits}} kredytów więcej za odpowiedź, a przy kilku notatkach mniej.",
    free: "Przy tym modelu nic to dodatkowo nie kosztuje.",
    limited:
      "Ustawione tokeny: {{chosen}}, ale mieści się tylko {{used}}. Reszta jest potrzebna na Twoje wiadomości i odpowiedź. Zwiększ długość rozmowy albo wybierz większy model, a zadziała całe ustawienie.",
    off: "Pamięć jest wyłączona, więc AI nic z niej nie czyta. Twoje ustawienie zostaje zapisane.",
    infoTitle: "Co się wlicza",
    infoBody:
      "Zapisane notatki i w tej samej proporcji fragmenty Twoich dokumentów. Przypięte notatki AI czyta zawsze. Gdy pracuje w kilku krokach, koszt liczy się przy każdym kroku.",
    infoMax:
      "Mieści się tu najwyżej {{max}} tokenów. Reszta zostaje na instrukcje, narzędzia, Twoje wiadomości i odpowiedź.",
    max: "maks. przy tej długości",
  },
  button: {
    label: "Korteks",
    title: "Korteks - pamięć AI",
    memoryOffTitle: "Pamięć jest wyłączona",
    memoryOffDescription:
      "Ten ulubiony nie używa ani nie zapisuje wspomnień i plików Korteksu. Wszystko, co zapisane, zostaje. Aby z nich korzystać, włącz w ulubionym Pamięć.",
    unavailableTitle: "Korteks niedostępny",
    unavailableDescription:
      "Korteks działa tylko w prywatnych i udostępnionych wątkach. Utwórz prywatny wątek, żeby używać pamięci AI.",
  },
  protection: {
    title: "Kto może to zmienić",
  },
  nav: {
    back: "Wstecz",
    actions: {
      list: "Przeglądaj",
      read: "Podgląd",
      write: "Zapisz",
      edit: "Edytuj",
      delete: "Usuń",
      move: "Przenieś",
      search: "Szukaj",
      tree: "Drzewo",
      saveMedia: "Zachowaj w Cortex",
      history: "Historia",
    },
    automaticMedia:
      "Kolekcja automatyczna: te pliki należą do swoich czatów i znikają razem z nimi. Użyj „Zachowaj w Cortex” przy pliku, żeby zapisać kopię, która zostanie.",
  },
};
