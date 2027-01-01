import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "Konto pozostanie ograniczone. Kolejne odwołanie jest możliwe po {{days}} dniach.",
    appeal: "Odwołanie dotyczące dostępu do API {{id}}",
    check: "Weryfikacja dokumentu do odblokowania API {{id}}",
    person: "Ręczna weryfikacja dokumentu do odblokowania API {{id}}",
    refund: "Odwołanie od zwrotu zapobiegawczego {{id}}",
    instructions:
      "Aby zapobiec zakupom skradzioną kartą, porównaj nazwisko w dokumencie z danymi posiadacza karty, sprawdź twarz i odręczny kod oraz przeczytaj odwołanie przed decyzją.",
    personInstructions:
      "Decyzję musi podjąć człowiek po sprawdzeniu nazwiska, danych karty, twarzy na selfie i kodu. Nie wolno przekazać tej weryfikacji sztucznej inteligencji.",
    rejectReason: "Powód wcześniejszej odmowy",
    message: "Wiadomość użytkownika",
    document: "Dokument tożsamości",
    absent: "Brak załącznika",
    selfie: "Załączono selfie z dokumentem i kodem",
    noSelfie: "Brak selfie",
    code: "Oczekiwany odręczny kod: {{code}}. Odrzuć, jeśli brakuje twarzy, dokumentu lub dokładnego kodu.",
    duplicates:
      "Inne konta, które przesłały ten sam plik: {{count}}. Sprawdź, czy plik został użyty ponownie.",
    unique: "Żadne inne konto nie przesłało tego samego pliku.",
    cards: "Płatności kartą, od najnowszej",
    noCards: "Nie znaleziono płatności",
    holder: "Posiadacz karty",
    approve: "Zatwierdź",
    reject: "Odrzuć",
    keep: "Zachowaj załączniki w skrzynce weryfikacyjnej do końca sprawdzania.",
    cleanup:
      "Decyzja uruchamia czyszczenie skrzynki. Jeśli się nie powiedzie, usuń wiadomość i załączniki ręcznie.",
    personTime:
      "Odpowiedz w ciągu {{hours}} godz. od zgłoszenia, zgodnie z obietnicą.",
    open: "Otwórz weryfikację w przeglądarce",
    database: "Zdjęcia są w bazie i zostaną usunięte po decyzji.",
    refundDetails:
      "Sprawdź odwołanie {{id}} w sekcji odwołań dotyczących ryzyka płatności. Dokument i selfie są tam dostępne do chwili decyzji.",
  },
  lockedCase: {
    refundSubject: "Dostęp do API zablokowany po zwrocie lub sporze",
    capSubject: "Zablokowane konto osiągnęło limit API",
    insufficientSubject:
      "Żądanie API przekroczyło pozostały limit zablokowanego konta",
    refundIntro:
      "Odrzucono żądanie /v1, ponieważ płatność kartą z tego konta zwrócono lub zakwestionowano.",
    capIntro: "Konto zasilone kartą wyczerpało limit /v1 na okres oczekiwania.",
    insufficientIntro:
      "To żądanie /v1 wymagało więcej kredytów niż pozostało na zablokowanym koncie.",
    lockedSince: "Blokada od",
    user: "Użytkownik",
    unlockCondition:
      "Nowa płatność kartą rozpoczyna nowy okres oczekiwania. Pozytywna weryfikacja tożsamości również odblokowuje API.",
    allowance: "Pozostały limit",
    window: "Limit na okres oczekiwania",
    unlockAt: "Automatyczne odblokowanie",
    rejected:
      "Po odrzuceniu weryfikacji tożsamości tylko uznane odwołanie odblokowuje API.",
    waiting:
      "Po zwrocie lub sporze następna płatność kartą rozpoczyna nowy okres oczekiwania.",
    cause:
      "Nowi klienci płacący kartą mają {{window}} kredytów na API do końca okresu oczekiwania. Limit działa zgodnie z planem.",
    ifNothing:
      "Nic się nie psuje. API odrzuca to konto do czasu odblokowania, a czat działa dalej.",
    step: "Zobacz płatności tego konta",
    stepEffect:
      "Potrzebne tylko, gdy ta osoba do nas napisze. Niczego nie zmienia.",
    stepLink: "Otwórz płatności",
    over: "Koniec: {{subject}}",
  },
  tag: "Dostęp do API",
  enums: {
    unlockSource: {
      noCardPayment: "Brak płatności kartą",
      waitingPeriod: "Okres oczekiwania minął",
      verified: "Dokument sprawdzony",
      admin: "Konto administratora",
      locked: "Ograniczony",
    },
    verificationStatus: {
      pending: "Czeka na sprawdzenie",
      approved: "Zatwierdzona",
      rejected: "Odrzucona",
    },
    verificationKind: {
      idCheck: "Weryfikacja dokumentu",
      appeal: "Prośba o ponowne sprawdzenie",
      refundAppeal: "Odwołanie od zwrotu",
    },
    unlockHold: {
      cardVerification: "Weryfikacja płatności kartą",
      paymentRisk: "Płatność kartą wymaga potwierdzenia tożsamości",
      rejectedCheck: "Weryfikacja odrzucona",
      awaitingCardPayment: "Po zwrocie: czeka na nową płatność kartą",
    },
    documentType: {
      passport: "Paszport",
      idCard: "Dowód osobisty",
      drivingLicence: "Prawo jazdy",
    },
    rejectReason: {
      nameMismatch:
        "imię i nazwisko nie zgadzają się z danymi z płatności kartą",
      unreadable: "zdjęcie jest zbyt rozmazane albo ucięte, żeby je odczytać",
      notAnId:
        "plik nie przedstawia paszportu, dowodu osobistego ani prawa jazdy",
      expired: "dokument stracił ważność",
      other: "na tym zdjęciu nie dało się tego potwierdzić",
    },
    decision: {
      approve: "Zatwierdź",
      reject: "Odrzuć",
    },
    reviewer: {
      ai: "Mój dokument sprawdzi nasza asystentka AI Thea",
      person: "Niech mój dokument sprawdzi człowiek, a nie AI",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól albo są nieprawidłowe.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description:
        "Zaloguj się, żeby zobaczyć albo odblokować swój dostęp do API.",
    },
    server: {
      title: "Coś nie działa po naszej stronie",
      description: "Nie udało się tego dokończyć. Spróbuj za minutę.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Twoje konto nie może tego zrobić.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleźliśmy tego konta ani tej weryfikacji.",
    },
    conflict: {
      title: "Teraz się nie da",
      description:
        "To koliduje z aktualnym stanem. Odśwież stronę i spróbuj ponownie.",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Najpierw wyślij albo odrzuć zmiany.",
    },
  },
  status: {
    title: "Odblokowanie API",
    titleShort: "Odblokowanie API",
    description:
      "Dlaczego korzystanie z API jest ograniczone, kiedy odblokuje się samo i jak dobrowolna weryfikacja dokumentu przyspiesza odblokowanie.",
    response: {
      status: "Status odblokowania",
    },
    success: {
      title: "Status wczytany",
      description: "Twój status odblokowania API jest aktualny.",
    },
    widget: {
      paymentRiskTitle: "Potwierdź tożsamość, by korzystać z API",
      cardVerificationError:
        "Bank nie mógł potwierdzić adresu rozliczeniowego przy dwóch pierwszych płatnościach kartą. To żądanie przekracza pozostały limit API wynoszący {{remaining}} kredytów. Limit wygaśnie {{date}} (UTC). Płatność potwierdzona przez 3D Secure lub pozytywna weryfikacja tożsamości może go znieść wcześniej. Szczegóły są dostępne pod adresem {{url}}.",
      cardVerificationWhy:
        "Bank nie mógł potwierdzić adresu rozliczeniowego przy dwóch pierwszych płatnościach kartą. Limit środków na API obowiązuje do podanej daty. Może zniknąć wcześniej po płatności potwierdzonej przez bank za pomocą 3D Secure lub po pozytywnej weryfikacji tożsamości.",
      paymentRiskWhy:
        "To ochrona przed oszustwami z użyciem kradzionych kart. Do czasu zatwierdzenia tożsamości API może korzystać wyłącznie z kredytów opłaconych kryptowalutą. Pozostałe kredyty możesz nadal wykorzystać na czacie.",
      paymentRiskError:
        "Dostępne kredyty opłacone kryptowalutą nie wystarczą na to żądanie API. Zapłać kryptowalutą lub potwierdź tożsamość na {{url}}, aby korzystać z kredytów opłaconych kartą.",
      cryptoCredits:
        "{{credits}} kredytów opłaconych kryptowalutą dostępnych w API.",
      paymentRiskVerify: "Rozpocznij weryfikację tożsamości",
      paymentRiskSupport: "Skontaktuj się z nami w sprawie weryfikacji",
      lockedTitle: "Na razie z API korzystasz w ograniczonym zakresie",
      why: "Płatność kartą może pochodzić z kradzionej karty, a takie oszustwo wychodzi na jaw często dopiero po kilku dniach. Dlatego pełny dostęp do API otrzymasz po {{days}} dniach od pierwszej płatności kartą, bez żadnych kroków z Twojej strony. Kredyty opłacone kryptowalutą działają w API od razu. Dobrowolna weryfikacja tożsamości otwiera pełny dostęp wcześniej.",
      meanwhile:
        "W czasie oczekiwania API i połączone instancje korzystają ze wspólnej puli kredytów ({{cap}}). Tutaj na czacie nadal możesz korzystać ze swoich kredytów.",
      usedInWindow:
        "API i połączone instancje wykorzystały {{spent}} z {{cap}} wspólnych kredytów",
      trusted:
        "Do tego {{credits}} kredytów z płatności kryptowalutami lub prezentów, które API może wykorzystać w całości.",
      unlocksAt: "Odblokuje się automatycznie {{date}} ({{remaining}}).",
      remainingDays: "pozostało dni: {{count}}",
      remainingHours: "pozostało godzin: {{count}}",
      whyNoId:
        "Płatność kartą może pochodzić z kradzionej karty, a takie oszustwo wychodzi na jaw często dopiero po kilku dniach. Dlatego pełny dostęp do API otrzymasz po {{days}} dniach od pierwszej płatności kartą. Płatności kryptowalutą działają w API od razu.",
      afterRefund:
        "Płatność na tym koncie została zwrócona albo zakwestionowana. Pełne API odblokuje się {{days}} dni po twojej następnej płatności kartą. Płatności kryptowalutą działają w API od razu.",
      rejectedHold:
        "Twoja weryfikacja została odrzucona, więc to konto nie odblokuje się samo. Możesz poprosić nas o ponowne sprawdzenie tej decyzji.",
      appealPending:
        "Odwołanie wpłynęło {{date}}. Ktoś z naszego zespołu je rozpatrzy i napisze do Ciebie z wynikiem.",
      appealRejected: "Sprawdziliśmy twoją prośbę i nie możemy odblokować API.",
      appealHint:
        "Coś nam umknęło? Napisz, co powinniśmy wiedzieć, a ktoś z naszego zespołu wróci do Twojej sprawy.",
      appealCta: "Poproś o ponowne sprawdzenie",
      appealLater: "Kolejną prośbę możesz wysłać od {{date}}.",
      idCheckSoon: "Weryfikacja dokumentu już wkrótce.",
      code: "Twój kod do selfie:",
      codeHow:
        "Napisz ten kod ręcznie na kartce. Potem zrób selfie, trzymając dokument i kartkę tak, żeby twarz, dokument i kod były czytelne. Przykład: kartka z napisem {{example}} obok paszportu.",
      codeExpires: "Ważny do {{date}}. Potem dostaniesz nowy kod.",
      pending:
        "Zgłoszenie wpłynęło {{date}}. Nasza asystentka AI Thea je sprawdzi, a wynik wyślemy Ci e-mailem.",
      pendingPerson:
        "Zgłoszenie wpłynęło {{date}}. Sprawdzi je osoba z naszego zespołu, co może potrwać do {{hours}} godzin. Wynik wyślemy Ci e-mailem.",
      rejected: "Nie udało nam się potwierdzić tożsamości posiadacza karty.",
      verifyCta: "Odblokuj wcześniej dobrowolną weryfikacją",
      waitingTitle: "Pełny dostęp do API od {{date}}",
      idCheckOptional:
        "Weryfikacja dokumentu jest dobrowolna. Bez niej API odblokuje się samo w podanym terminie.",
      unlockedTitle: "Pełny dostęp do API",
      source: {
        noCardPayment:
          "Na tym koncie nie ma płatności kartą, więc nie ma czego odblokowywać.",
        waitingPeriod:
          "Odblokowane: od twojej pierwszej płatności kartą minęło ponad {{days}} dni.",
        verified: "Odblokowane dzięki zatwierdzonej weryfikacji dokumentu.",
        appeal: "Odblokowane po sprawdzeniu twojej prośby.",
        admin: "Konto administratora: bez ograniczeń.",
      },
      loading: "Wczytywanie statusu API…",
      remoteRiskError:
        "Dostępne kredyty opłacone kryptowalutą nie wystarczą na to żądanie API. Zapłać kryptowalutą lub potwierdź tożsamość na {{url}}, aby korzystać z kredytów opłaconych kartą.",
      remoteAllowanceError:
        "Połączony dostawca ogranicza zużycie kredytów, żeby zapobiegać zakupom kradzionymi kartami, a pozostała pula ({{remaining}}) nie wystarczy na to żądanie ({{url}}).",
      remoteWaitingError:
        "Połączony dostawca ogranicza zużycie kredytów przez {{days}} dni od płatności kartą, bo oszustwa kradzionymi kartami wychodzą na jaw często dopiero po kilku dniach. Pozostała pula ({{remaining}}) nie wystarczy na to żądanie. Pełny dostęp odblokuje się sam {{date}} UTC. Kredyty opłacone kryptowalutą działają od razu, a dobrowolna weryfikacja tożsamości otwiera pełny dostęp wcześniej: {{url}}",
      remoteVerify: "Przejdź do weryfikacji",
      remoteReviewPrivacy:
        "Asystentka AI Thea sprawdza dokument i selfie na podstawie płatności kartą i kodu jednorazowego, a decyzja rozpoczyna usuwanie zdjęć ze skrzynki do weryfikacji.",
      reviewPrivacy:
        "Nasza asystentka AI Thea sprawdza dokument i selfie na podstawie płatności kartą i kodu jednorazowego. Po decyzji rozpoczyna się usuwanie zdjęć ze skrzynki do weryfikacji, a Ty możesz poprosić pracownika o ponowne rozpatrzenie sprawy.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
    },
  },
  submit: {
    title: "Odblokuj API weryfikacją dokumentu",
    titleShort: "Weryfikacja dokumentu",
    description:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Nasza asystentka AI Thea sprawdza dokument i selfie na podstawie płatności kartą i jednorazowego kodu, a decyzja rozpoczyna usuwanie zdjęć ze skrzynki do weryfikacji.",
    intro:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Prześlij zdjęcie paszportu, dowodu osobistego lub prawa jazdy oraz selfie z dokumentem i kodem.",
    privacy: {
      title: "Co dzieje się z twoim zdjęciem",
      aiReview:
        "Nasza asystentka AI Thea sprawdza, czy dane z dokumentu zgadzają się z danymi płatności kartą, porównuje twarz na selfie ze zdjęciem w dokumencie i odczytuje odręczny kod. Na tej podstawie podejmuje decyzję.",
      provider:
        "Dane do weryfikacji, w tym zdjęcia, przetwarza Anthropic (USA) bezpośrednio lub za pośrednictwem OpenRouter.",
      human:
        "Jeśli Thea odrzuci weryfikację, możesz tutaj poprosić osobę z naszego zespołu o ponowne rozpatrzenie sprawy.",
      noStorage:
        "Zdjęcia trafiają do naszej skrzynki do weryfikacji. W bazie danych zapisujemy przebieg weryfikacji.",
      deletion:
        "Decyzja uruchamia usuwanie e-maila ze zdjęciami ze skrzynki do weryfikacji. Zachowujemy zapis weryfikacji i cyfrowy odcisk dokumentu, żeby wykryć tę samą kopię pliku na kilku kontach.",
      redact:
        "Możesz zasłonić numer dokumentu. Zostaw widoczne imię i nazwisko, zdjęcie, rodzaj dokumentu i termin jego ważności.",
      personReview:
        "Osoba z naszego zespołu, czyli operator serwisu, porównuje imię i nazwisko w dokumencie z danymi płatności kartą, Twoją twarz ze zdjęciem w dokumencie i sprawdza odręczny kod. Potem podejmuje decyzję.",
      personNoAi:
        "Twoje zdjęcia nie trafiają do żadnego dostawcy AI. Zostają w naszej bazie danych na naszych serwerach w Niemczech i widzi je tylko operator w panelu administracyjnym.",
      personDeletion:
        "Po decyzji usuwamy Twoje zdjęcia z naszej bazy danych. Zachowujemy zapis weryfikacji i cyfrowy odcisk dokumentu, żeby wykryć tę samą kopię pliku na kilku kontach.",
      linkPrefix: "Wszystkie szczegóły:",
      link: "Polityka prywatności, weryfikacja tożsamości dla API",
    },
    fields: {
      reviewer: {
        label: "Kto sprawdzi Twój dokument",
        description:
          "Domyślnie sprawdza go nasza asystentka AI Thea. Jeśli wybierzesz człowieka, Twoje zdjęcia nie trafią do żadnego dostawcy AI.",
      },
      documentType: {
        label: "Dokument",
        description: "Jaki dokument jest na zdjęciu.",
      },
      document: {
        label: "Zdjęcie dokumentu",
        description:
          "JPG, PNG, WebP, HEIC lub PDF, do 8 MB. Strona z imieniem, nazwiskiem i zdjęciem.",
        validation: {
          required: "Dodaj zdjęcie dokumentu.",
          tooLarge: "Plik jest większy niż 8 MB.",
        },
      },
      selfie: {
        label: "Selfie z dokumentem i kodem",
        description:
          "Ty z dokumentem obok kartki, na której ręcznie napisano twój jednorazowy kod ze strony z kluczami API. JPG, PNG, WebP albo HEIC, do 8 MB.",
        validation: {
          required: "Dodaj selfie z dokumentem i kodem.",
        },
      },
      consent: {
        label:
          "Zgadzam się, by asystentka AI Thea sprawdziła zdjęcie mojego dokumentu i dane płatności kartą oraz zdecydowała o dostępie do API. Zdjęcia i dane do weryfikacji przetwarza Anthropic (USA), a o ponowne rozpatrzenie mogę poprosić osobę z zespołu.",
        description:
          "Zgoda jest wymagana na podstawie art. 6 ust. 1 lit. a i art. 22 ust. 2 lit. c RODO. Możesz ją wycofać w każdej chwili.",
        validation: {
          required: "Zaznacz pole, żeby Thea mogła sprawdzić twój dokument.",
        },
      },
      biometricConsent: {
        label:
          "Zgadzam się, by Thea porównała moją twarz na selfie ze zdjęciem w dokumencie. Może się to wiązać z przetwarzaniem danych biometrycznych.",
        personLabel:
          "Zgadzam się, by osoba z zespołu unbottled.ai porównała moją twarz na selfie ze zdjęciem w dokumencie. Może się to wiązać z przetwarzaniem danych biometrycznych.",
        description:
          "Wymagana jest osobna zgoda (art. 9 ust. 2 lit. a RODO). Po decyzji rozpoczyna się usuwanie selfie ze skrzynki do weryfikacji.",
        validation: {
          required:
            "Zaznacz pole, żeby Thea mogła porównać selfie z dokumentem.",
        },
      },
    },
    response: {
      verificationId: "Weryfikacja",
      status: "Status",
    },
    backButton: "Wstecz",
    submitButton: {
      label: "Wyślij do sprawdzenia",
      loading: "Wysyłanie…",
    },
    success: {
      title: "Weryfikacja wysłana",
      description:
        "Nasza asystentka AI Thea sprawdzi zdjęcia na podstawie płatności kartą i kodu. Wynik wyślemy Ci e-mailem.",
    },
    done: "Dziękujemy za zdjęcia. Nasza asystentka AI Thea sprawdzi je na podstawie płatności kartą i kodu, a wynik wyślemy Ci e-mailem.",
    donePerson:
      "Dziękujemy za zdjęcia. Osoba z naszego zespołu sprawdzi je na podstawie płatności kartą i kodu. Może to potrwać do {{hours}} godzin, a wynik wyślemy Ci e-mailem.",
    personTiming:
      "Jeśli sprawdza człowiek, może to potrwać do {{hours}} godzin.",
    errors: {
      alreadyUnlocked:
        "Twój dostęp do API jest już odblokowany. Weryfikacja nie jest potrzebna.",
      alreadyPending:
        "Weryfikacja jest już wysłana. Poczekaj na wynik, zanim wyślesz kolejną.",
      badDocument:
        "Nie możemy odczytać tego pliku. Wyślij JPG, PNG, WebP, HEIC lub PDF do 8 MB.",
      badSelfie:
        "Nie możemy odczytać selfie. Wyślij JPG, PNG, WebP lub HEIC do 8 MB.",
      mailFailed:
        "Nie udało się przesłać zdjęć do skrzynki do weryfikacji. Spróbuj ponownie za kilka minut.",
      disabled:
        "Przesłanie dokumentu tożsamości jest teraz niedostępne. Dalsze kroki znajdziesz na stronie „Klucze API”.",
      useAppeal:
        "Twoja weryfikacja została odrzucona. Zamiast wysyłać nową, poproś o ponowne sprawdzenie.",
      selfieRequired:
        "Dodaj selfie z dokumentem i ręcznie napisanym kodem. Potrzebujemy obu zdjęć.",
      codeExpired:
        "Twój kod wygasł. Odśwież stronę, żeby dostać nowy kod, i zrób selfie jeszcze raz.",
    },
  },
  appeal: {
    title: "Poproś o ponowne sprawdzenie weryfikacji",
    titleShort: "Ponowne sprawdzenie",
    description:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Jeśli odrzuciliśmy zgłoszenie, możesz poprosić osobę z naszego zespołu o ponowne rozpatrzenie sprawy.",
    intro:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Napisz, co powinniśmy wiedzieć, a ktoś z naszego zespołu rozpatrzy Twoje odwołanie.",
    privacy: {
      decision:
        "Odwołanie rozpatruje osoba z naszego zespołu. Nowe zdjęcia służą do sprawdzenia płatności kartą, a przy porównaniu może pomóc nasza asystentka AI Thea.",
      deletion:
        "Po decyzji rozpoczyna się usuwanie nowych zdjęć ze skrzynki do weryfikacji. Zachowujemy Twoją wiadomość i zapis weryfikacji, w tym cyfrowy odcisk pliku, jeśli prześlesz nowy dokument.",
    },
    fields: {
      message: {
        label: "Twoja wiadomość",
        description: "Od 10 do 1000 znaków. Co powinniśmy wiedzieć?",
        placeholder: "Karta należy do mojej partnerki, dzielimy to konto.",
        validation: {
          tooShort: "Napisz co najmniej 10 znaków.",
          tooLong: "Zmieść się w 1000 znakach.",
        },
      },
      documentType: {
        label: "Dokument (opcjonalnie)",
        description: "Jaki dokument jest na nowym zdjęciu.",
      },
      document: {
        label: "Nowe zdjęcie dokumentu (opcjonalnie)",
        description:
          "JPG, PNG, WebP, HEIC albo PDF, do 8 MB. Tylko jeśli nowe zdjęcie coś wnosi.",
      },
      consent: {
        label:
          "Zgadzam się, by unbottled.ai sprawdziło moje nowe zdjęcia i dane płatności kartą na potrzeby odwołania. Decyzję podejmuje osoba z zespołu, a asystentka AI Thea może pomóc w sprawdzeniu danych za pośrednictwem Anthropic (USA).",
        description: "Wymagane tylko, gdy dodajesz zdjęcie.",
      },
    },
    response: {
      verificationId: "Prośba o sprawdzenie",
      status: "Status",
    },
    backButton: "Wstecz",
    submitButton: {
      label: "Wyślij prośbę",
      loading: "Wysyłanie...",
    },
    success: {
      title: "Prośba wysłana",
      description:
        "Ktoś z naszego zespołu przeczyta Twoją wiadomość i wyśle Ci wynik e-mailem.",
    },
    done: "Dziękujemy za opis sprawy. Ktoś z naszego zespołu rozpatrzy odwołanie i wyśle Ci wynik e-mailem.",
    errors: {
      notRejected:
        "O ponowne sprawdzenie można poprosić tylko po odrzuconej weryfikacji.",
      alreadyPending:
        "Masz już prośbę, która czeka na decyzję. Poczekaj na wynik, zanim wyślesz kolejną.",
      cooldown: "Kolejną prośbę możesz wysłać od {{date}}.",
      documentDisabled:
        "Przesyłanie zdjęć nie jest jeszcze dostępne. Wyślij wiadomość bez zdjęcia.",
      documentTypeRequired: "Wybierz, jaki dokument jest na zdjęciu.",
      mailFailed:
        "Nie udało się przesłać odwołania do skrzynki do weryfikacji. Spróbuj ponownie za kilka minut.",
    },
  },
  review: {
    list: {
      title: "Weryfikacje do sprawdzenia",
      titleShort: "Weryfikacje",
      description:
        "Weryfikacja dokumentów i odwołania pomagają ograniczyć zakupy kradzionymi kartami. Zdjęcia do weryfikacji przez Theę są w skrzynce do weryfikacji. Zdjęcia, które użytkownik wysłał do sprawdzenia przez człowieka, otworzysz tutaj.",
      response: {
        pending: "Czeka na decyzję",
      },
      success: {
        title: "Lista wczytana",
        description: "Te weryfikacje czekają na decyzję.",
      },
      widget: {
        cardHolderNames: "Posiadacze kart: {{names}}",
        empty: "Brak weryfikacji do sprawdzenia.",
        submitted: "Wysłano {{date}}",
        selfie: "dołączone selfie",
        sameDocument: "Identyczny plik z innych kont: {{count}}",
        approve: "Zatwierdź",
        reject: "Odrzuć",
        noDocument: "bez dokumentu",
        message: "Wiadomość: {{message}}",
        code: "kod {{code}}",
        person: "sprawdza człowiek",
        viewPhotos: "Pokaż zdjęcia",
      },
    },
    decide: {
      title: "Rozstrzygnij weryfikację",
      titleShort: "Decyzja",
      description:
        "Zatwierdź lub odrzuć zgłoszenie bądź odwołanie. Zapisanie decyzji uruchamia próbę usunięcia wiadomości z załącznikami ze skrzynki do weryfikacji.",
      fields: {
        verificationId: {
          label: "Weryfikacja",
          description: "ID z tematu maila do weryfikacji.",
        },
        decision: {
          label: "Decyzja",
          description: "Zatwierdzenie od razu odblokowuje API.",
        },
        rejectReason: {
          label: "Powód (przy odrzuceniu)",
          description:
            "Wymagany przy weryfikacji dokumentu, opcjonalny przy prośbie o ponowne sprawdzenie. Użytkownik zobaczy go w mailu z wynikiem.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Data decyzji",
        documentDeleted: "Mail do weryfikacji usunięty",
      },
      backButton: "Wstecz",
      submitButton: {
        label: "Zapisz decyzję",
        loading: "Zapisywanie…",
      },
      success: {
        title: "Decyzja zapisana",
        description: "Użytkownik dostanie maila z wynikiem.",
      },
      widget: {
        deleted:
          "Usunęliśmy wiadomość i jej załączniki ze skrzynki do weryfikacji.",
        notDeleted:
          "Usunięcie wiadomości ze skrzynki do weryfikacji nie zostało potwierdzone. Usuń ją ręcznie w tej skrzynce.",
      },
      errors: {
        reasonRequired: "Wybierz powód odrzucenia.",
        notPending:
          "Ta weryfikacja nie istnieje albo została już rozstrzygnięta.",
        personOnly:
          "Użytkownik poprosił o weryfikację przez człowieka. Zapisz decyzję w panelu administracyjnym.",
      },
    },
    files: {
      title: "Zdjęcia do weryfikacji",
      titleShort: "Zdjęcia",
      description:
        "Zdjęcia i dane płatności z oczekującej weryfikacji dokumentu przez człowieka.",
      fields: {
        verificationId: {
          label: "Weryfikacja",
          description:
            "ID z e-maila z powiadomieniem albo z listy weryfikacji.",
        },
      },
      response: {
        accountName: "Imię i nazwisko na koncie",
        selfieCode: "Oczekiwany kod na selfie",
        cardHolderNames: "Dane posiadaczy kart",
        document: "Dokument",
        selfie: "Selfie",
        details: "Konto i płatności kartą",
      },
      backButton: "Wstecz",
      success: {
        title: "Zdjęcia wczytane",
        description: "Porównaj je, potem zatwierdź albo odrzuć.",
      },
      widget: {
        unavailable: "Brak danych",
        personOnly:
          "Użytkownik wybrał człowieka zamiast AI. Zdecyduj sam i nigdy nie przekazuj tych zdjęć AI.",
        missing: "Brak zapisanego zdjęcia.",
        openFile: "Otwórz plik",
      },
      errors: {
        viewerOnly: "Tylko administrator może otworzyć te pliki.",
        notFound:
          "Brak oczekującej weryfikacji przez człowieka o tym ID. Mogła już zostać rozstrzygnięta albo sprawdza ją Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Czas oczekiwania API dla jednego konta",
      titleShort: "Czas oczekiwania",
      description:
        "Pokazuje, jaki czas oczekiwania po płatności kartą obowiązuje dane konto: własny albo globalny.",
      success: {
        title: "Czas oczekiwania wczytany",
        description: "Taki czas oczekiwania obowiązuje to konto.",
      },
    },
    post: {
      title: "Ustaw czas oczekiwania API dla jednego konta",
      titleShort: "Ustaw czas oczekiwania",
      description:
        "Nadaj jednemu kontu inny czas oczekiwania po płatności kartą albo usuń go, żeby znów obowiązywała wartość globalna.",
      submitButton: {
        label: "Zapisz",
        loading: "Zapisywanie…",
      },
      success: {
        title: "Czas oczekiwania zapisany",
        description:
          "API tego konta działa już według nowego czasu oczekiwania.",
      },
    },
    fields: {
      userId: {
        label: "ID użytkownika",
        description: "Konto, które chcesz zmienić.",
      },
      days: {
        label: "Czas oczekiwania w dniach",
        description:
          "Liczba dni od pierwszej płatności kartą do odblokowania pełnego API. 0 odblokowuje je od razu.",
      },
      clear: {
        label: "Użyj globalnego czasu oczekiwania",
        description: "Usuwa własną wartość tego konta.",
      },
    },
    response: {
      overrideDays: "Własna wartość tego konta",
      globalDays: "Globalny czas oczekiwania",
      effectiveDays: "Obowiązujący czas oczekiwania",
    },
    widget: {
      days: "{{count}} dni",
      none: "brak",
      change: "Zmień",
      explain:
        "Oszustwa kartowe wychodzą na jaw często dopiero kilka dni po płatności. Krótszy czas dla jednego konta oznacza, że ufasz mu bardziej.",
    },
    errors: {
      daysRequired: "Wpisz liczbę dni albo zaznacz pole, żeby usunąć wartość.",
    },
  },
  mail: {
    approved: {
      subject: "Twój dostęp do API jest odblokowany",
      body: "Weryfikacja dowodu zakończona. API działa teraz na wszystkich Twoich kredytach: te same niecenzurowane modele co w czacie, z Twoim własnym kluczem.",
    },
    rejected: {
      subject: "Weryfikacja dowodu nie przeszła. Czat działa dalej.",
      body: "Nie mogliśmy potwierdzić, że karta należy do Ciebie, więc API zostaje na razie zablokowane. Czat i kredyty bez zmian: nadal rozmawiasz bez cenzury.",
      next: "Masz dwie drogi: złóż odwołanie, jeśli karta była Twoja, albo od razu korzystaj z API za kredyty opłacone kryptowalutą.",
    },
    appealApproved: {
      subject: "Twój dostęp do API jest odblokowany",
      body: "Uznaliśmy Twoje odwołanie. Możesz już korzystać ze wszystkich kredytów przez API.",
    },
    appealRejected: {
      subject: "Twoja prośba o ponowne sprawdzenie nie przeszła",
      body: "Rozpatrzyliśmy Twoje odwołanie, ale nie mogliśmy odblokować dostępu do API.",
      next: "Od {{date}} możesz wysłać nowy wniosek na stronie kluczy API. Kredyty opłacone kryptowalutą działają w API od razu. Czat i kredyty działają dalej.",
    },
    deleted:
      "Po decyzji usunęliśmy zdjęcie dokumentu i selfie z naszej skrzynki do weryfikacji.",
    cta: {
      keys: "Otwórz klucze API",
      appeal: "Złóż odwołanie",
      crypto: "Zapłać kryptowalutą",
    },
    idReview:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Nasza asystentka AI Thea sprawdziła dokument i selfie na podstawie płatności kartą i kodu jednorazowego.",
    appealReview:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Twoje odwołanie rozpatrzyła osoba z naszego zespołu.",
    appealPhotoReview:
      "Wykorzystaliśmy przesłane nowe zdjęcia, by sprawdzić płatność kartą.",
    deletionUnconfirmed:
      "Nie udało nam się potwierdzić usunięcia zdjęcia dokumentu i selfie z naszej skrzynki do weryfikacji.",
    idReviewPerson:
      "Sprawdzamy dokumenty, bo zdarzały się zakupy kredytów kradzionymi kartami. Osoba z naszego zespołu porównała dokument i selfie z danymi płatności kartą i kodem jednorazowym.",
    deletedPerson:
      "Po decyzji usunęliśmy zdjęcie dokumentu i selfie z naszej bazy danych.",
    deletionUnconfirmedPerson:
      "Nie udało nam się potwierdzić usunięcia zdjęcia dokumentu i selfie z naszej bazy danych. Usuniemy je ręcznie.",
  },
};
