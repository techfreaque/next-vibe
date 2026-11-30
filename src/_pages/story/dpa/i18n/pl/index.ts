import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Umowa powierzenia przetwarzania danych: {{appName}}",
    category: "Prawne",
    description:
      "Umowa powierzenia przetwarzania danych zgodnie z art. 28 RODO dla klientów biznesowych {{appName}}: hosting w Niemczech, dalsze podmioty przetwarzające, środki bezpieczeństwa, usuwanie danych.",
    imageAlt: "Umowa powierzenia przetwarzania danych",
    keywords:
      "umowa powierzenia przetwarzania danych, DPA, AVV, art. 28 RODO, dalsze podmioty przetwarzające, {{appName}} RODO",
  },
  printAriaLabel: "Drukuj umowę powierzenia przetwarzania danych",
  onThisPage: "Na tej stronie",
  printButton: "Drukuj",
  title: "Umowa powierzenia przetwarzania danych",
  lastUpdated: "Wersja 1.0, 30 listopada 2026",
  bindingVersionNotice:
    "Tłumaczenie ma charakter wyłącznie informacyjny. Wiążąca prawnie jest niemiecka wersja tego dokumentu.",
  template: {
    title: "Wzór dla klientów biznesowych",
    body: "To nasza standardowa umowa zgodnie z art. 28 RODO dla klientów, którzy korzystają z {{appName}} w celach biznesowych i przetwarzają przy tym dane osobowe innych osób, na przykład pracowników, klientów lub kontaktów. Staje się wiążąca po podpisaniu przez obie strony.",
    howTo:
      "Aby ją zawrzeć, prześlij nam nazwę firmy, adres i osobę kontaktową. Otrzymasz egzemplarz podpisany przez nas:",
  },
  sections: {
    parties: {
      title: "Strony",
      intro: "Niniejsza umowa zostaje zawarta pomiędzy:",
      controllerLabel: "Administrator (Klient)",
      controllerValue:
        "Nazwa firmy, adres i osoba kontaktowa zgodnie z podpisanym egzemplarzem.",
      processorLabel: "Podmiot przetwarzający (Usługodawca)",
      processorService: "Operator {{appName}}",
    },
    subject: {
      title: "Przedmiot i czas trwania",
      matter:
        "Usługodawca prowadzi dla Klienta platformę AI {{appName}} na podstawie Regulaminu (umowa główna). W ramach tego Usługodawca przetwarza dane osobowe w imieniu Klienta. Niniejsza umowa określa obowiązki obu stron w zakresie ochrony danych przy tym przetwarzaniu.",
      duration:
        "Umowa obowiązuje tak długo, jak Klient korzysta z platformy na podstawie umowy głównej. Wygasa z chwilą usunięcia konta Klienta. Obowiązki dotyczące usunięcia danych i zachowania poufności obowiązują również po tym terminie.",
    },
    scope: {
      title: "Charakter, cel, rodzaje danych i kategorie osób",
      purposeTitle: "Charakter i cel przetwarzania",
      purpose: {
        storage:
          "Przechowywanie konta Klienta, czatów, wspomnień, przesłanych i wygenerowanych plików na serwerach Usługodawcy w Niemczech.",
        ai: "Przekazywanie treści każdego zapytania do AI dostawcy modelu wybranego przez Klienta oraz zwracanie odpowiedzi.",
        media:
          "Generowanie, przechowywanie i udostępnianie obrazów, wideo, muzyki i mowy oraz transkrypcja nagrań głosowych.",
        search:
          "Wykonywanie wyszukiwań w sieci i pobieranie stron internetowych, gdy AI ma coś zbadać.",
        email:
          "Wysyłanie wiadomości e-mail potrzebnych do działania platformy, na przykład kodów rejestracji i potwierdzeń płatności.",
      },
      dataTitle: "Rodzaje danych osobowych",
      data: {
        account:
          "Dane kont użytkowników Klienta: imię i nazwisko, adres e-mail, ustawienia.",
        content:
          "Treści wprowadzane przez Klienta: wiadomości, prompty, notatki, wspomnienia oraz wszelkie zawarte w nich dane osobowe.",
        files:
          "Przesłane pliki oraz wygenerowane obrazy, wideo i nagrania audio.",
        voice: "Nagrania głosowe przesłane do transkrypcji.",
        usage:
          "Dane o korzystaniu: zużycie kredytów, znaczniki czasu, logi techniczne i adresy IP.",
        billing: "Dane rozliczeniowe: plan, płatności, faktury.",
      },
      specialCategories:
        "Platforma nie jest przeznaczona do przetwarzania szczególnych kategorii danych osobowych (art. 9 RODO). Jeśli Klient wprowadza takie dane, odpowiada za posiadanie podstawy prawnej oraz za wybór odpowiedniego dla nich dostawcy modelu.",
      subjectsTitle: "Kategorie osób, których dane dotyczą",
      subjects: {
        users:
          "Użytkownicy platformy po stronie Klienta, na przykład pracownicy.",
        mentioned:
          "Osoby, których dane Klient wprowadza do platformy, na przykład klienci, kontakty lub kandydaci do pracy.",
      },
    },
    instructions: {
      title: "Polecenia",
      documented:
        "Usługodawca przetwarza dane wyłącznie na udokumentowane polecenie Klienta. Polecenia wynikają z umowy głównej i niniejszej umowy oraz są wydawane poprzez korzystanie z platformy przez Klienta, na przykład przez wybór modelu, uruchomienie zapytania do AI, udostępnienie folderu lub usunięcie danych. Dalsze polecenia wymagają formy dokumentowej.",
      unlawful:
        "Jeśli zdaniem Usługodawcy polecenie narusza przepisy o ochronie danych, Usługodawca niezwłocznie informuje o tym Klienta i może wstrzymać jego wykonanie do czasu, aż Klient je potwierdzi lub zmieni.",
      noOwnUse:
        "Usługodawca nie wykorzystuje danych Klienta do własnych celów. W szczególności nie trenuje ani nie dostraja na nich modeli AI i nie sprzedaje ani nie licencjonuje ich osobom trzecim. Przetwarzanie wykraczające poza polecenia odbywa się wyłącznie wtedy, gdy wymaga tego prawo Unii lub prawo niemieckie; Usługodawca informuje wtedy o tym Klienta z wyprzedzeniem, chyba że prawo tego zabrania.",
    },
    confidentiality: {
      title: "Poufność",
      content:
        "Usługodawca zapewnia, że każda osoba mająca dostęp do danych jest zobowiązana do zachowania poufności, umownie albo na mocy ustawowego obowiązku. Obowiązek ten trwa również po zakończeniu jej pracy.",
    },
    security: {
      title: "Bezpieczeństwo przetwarzania",
      intro:
        "Usługodawca stosuje techniczne i organizacyjne środki wymagane przez art. 32 RODO. Środki obowiązujące w chwili podpisania umowy wymienia załącznik na końcu niniejszej umowy.",
      changes:
        "Usługodawca może dostosowywać środki do postępu technicznego, o ile poziom ochrony nie spadnie poniżej opisanego w załączniku.",
    },
    subprocessors: {
      title: "Dalsze podmioty przetwarzające",
      authorisation:
        "Klient udziela ogólnej zgody na korzystanie z dalszych podmiotów przetwarzających wymienionych w polityce prywatności. Wykaz podaje dla każdego z nich cel, dane, państwo i link do jego polityki prywatności.",
      listLink: "Aktualny wykaz dalszych podmiotów przetwarzających",
      changes:
        "Usługodawca informuje Klienta o każdym zamierzonym dodaniu lub zastąpieniu dalszego podmiotu przetwarzającego, aktualizując wykaz i powiadamiając Klienta e-mailem co najmniej 14 dni wcześniej. W tym terminie Klient może wnieść sprzeciw z ważnego powodu związanego z ochroną danych. Jeśli strony nie znajdą rozwiązania, każda z nich może wypowiedzieć umowę w zakresie, którego dotyczy zmiana.",
      obligations:
        "Usługodawca korzysta wyłącznie z dalszych podmiotów przetwarzających, które zapewniają wystarczające gwarancje ochrony danych, i zobowiązuje je umownie do przestrzegania obowiązków w zakresie ochrony danych. Wielu dostawców AI oferuje wyłącznie swoje standardowe warunki; jeśli indywidualna umowa nie jest możliwa, obowiązują ich opublikowane warunki i warunki przetwarzania danych. Polityka prywatności podaje dla każdego dostawcy, co publikuje on na temat przechowywania zapytań i trenowania na nich.",
      choice:
        "Dostawcy modeli AI otrzymują dane tylko wtedy, gdy Klient wybierze jeden z ich modeli. To Klient, wybierając model, decyduje, którzy dostawcy otrzymują zapytanie.",
    },
    transfers: {
      title: "Przekazywanie danych do państw trzecich",
      content:
        "Platforma i jej dane są hostowane w Niemczech. Niektórzy dostawcy AI, wyszukiwania i płatności mają siedzibę poza UE, głównie w USA. Przekazanie do nich następuje tylko wtedy, gdy Klient korzysta z funkcji, która od nich zależy, a w przypadku modeli AI tylko wtedy, gdy Klient wybierze model danego dostawcy. Jeśli dostawca je oferuje, podstawą przekazania są standardowe klauzule umowne Komisji Europejskiej. Niektórzy dostawcy AI nie oferują takiego zabezpieczenia; polityka prywatności wymienia ich wraz z państwem siedziby każdego dostawcy, dzięki czemu Klient może unikać ich modeli.",
    },
    assistance: {
      title: "Wsparcie Klienta",
      rights:
        "Usługodawca wspiera Klienta w odpowiadaniu na żądania osób, których dane dotyczą. W większości odbywa się to samodzielnie: użytkownicy mogą wyeksportować swoje dane i usunąć konto w ustawieniach. W pozostałych sprawach Usługodawca pomaga na żądanie.",
      breach:
        "Usługodawca bez zbędnej zwłoki powiadamia Klienta po stwierdzeniu naruszenia ochrony danych osobowych dotyczącego danych Klienta i przekazuje informacje, których Klient potrzebuje do wypełnienia własnych obowiązków zgłoszeniowych.",
      dpia: "Na żądanie Usługodawca wspiera Klienta przy ocenach skutków dla ochrony danych oraz konsultacjach z organami nadzorczymi, w zakresie dotyczącym przetwarzania na podstawie niniejszej umowy.",
    },
    deletion: {
      title: "Usunięcie i zwrot danych",
      export:
        "Klient może w dowolnej chwili wyeksportować dane konta, czaty i wspomnienia w ustawieniach jako plik JSON, razem z linkami do pobrania przesłanych i wygenerowanych plików.",
      erase:
        "Po usunięciu konta Usługodawca natychmiast usuwa z systemu produkcyjnego dane konta Klienta, czaty i wspomnienia. Przesłane i wygenerowane pliki są usuwane automatycznie w ciągu godziny. Kopie zapasowe są nadpisywane rotacyjnie i znikają najpóźniej po 35 dniach.",
      retained:
        "Dane, które Usługodawca musi przechowywać z mocy prawa, na przykład faktury i dokumenty płatności zgodnie z niemieckim prawem podatkowym i handlowym (8 lat), są przechowywane przez okres ustawowy bez powiązania z kontem, a następnie usuwane.",
    },
    audits: {
      title: "Wykazanie zgodności i audyty",
      content:
        "Usługodawca udostępnia Klientowi informacje niezbędne do wykazania przestrzegania niniejszej umowy. Usługodawca nie posiada obecnie własnej certyfikacji, takiej jak ISO 27001. Klient może przeprowadzić audyt albo zlecić go audytorowi zobowiązanemu do zachowania poufności, po uprzednim zawiadomieniu w rozsądnym terminie, w zwykłych godzinach pracy i bez zakłócania działalności. Klient ponosi własne koszty.",
    },
    final: {
      title: "Odpowiedzialność i postanowienia końcowe",
      liability: "Odpowiedzialność określa art. 82 RODO.",
      precedence:
        "W razie sprzeczności między niniejszą umową a umową główną w zakresie ochrony danych pierwszeństwo ma niniejsza umowa. Zmiany wymagają formy dokumentowej.",
      law: "Niniejsza umowa podlega prawu niemieckiemu. Jeśli którekolwiek postanowienie okaże się nieważne, pozostała część umowy pozostaje w mocy.",
    },
    toms: {
      title: "Załącznik: Techniczne i organizacyjne środki",
      intro: "Środki obowiązujące na dzień 30 listopada 2026:",
      items: {
        location:
          "Lokalizacja: wszystkie dane platformy są przechowywane na serwerach wirtualnych wynajmowanych od Hostinger w centrach danych w Niemczech. Kontrolę fizycznego dostępu zapewnia operator centrum danych.",
        serverAccess:
          "Dostęp do serwerów: logowanie administratora wyłącznie za pomocą kluczy SSH, logowanie hasłem zablokowane z wyjątkiem jednego stałego adresu, automatyczna blokada przy powtarzających się nieudanych próbach logowania.",
        network:
          "Sieć: zapora sieciowa na hoście udostępnia wyłącznie porty WWW i SSH. Baza danych, magazyn plików i cache nie są dostępne z internetu.",
        transport:
          "Szyfrowanie w transmisji: wszystkie połączenia z platformą korzystają z HTTPS (TLS). Połączenia między naszymi systemami są szyfrowane.",
        passwords: "Hasła są przechowywane wyłącznie jako skróty Argon2id.",
        appAccess:
          "Kontrola dostępu w aplikacji: uprawnienia oparte na rolach; foldery prywatne widzi tylko ich właściciel; funkcje administracyjne są ograniczone do operatora.",
        separation:
          "Separacja: każdy rekord jest przypisany do swojego konta, a dostęp jest sprawdzany przy każdym zapytaniu.",
        minimisation:
          "Minimalizacja danych: dostawcy AI i wyszukiwania otrzymują treść zapytania, ale nie adres e-mail ani ID konta użytkownika.",
        availability:
          "Dostępność: baza danych i magazyn plików są stale kopiowane, dzięki czemu platforma działa dalej, gdy jeden z komponentów ulegnie awarii.",
        backups:
          "Kopie zapasowe: codzienna kopia zapasowa jest przechowywana na sprzęcie kontrolowanym przez operatora w Niemczech, 7 wersji dziennych i 4 tygodniowe.",
        certificates:
          "Certyfikaty: Usługodawca nie posiada własnej certyfikacji. Certyfikaty dostawcy hostingu są wymienione na jego stronie internetowej.",
      },
    },
    signatures: {
      title: "Podpisy",
      intro: "Podpisane przez obie strony:",
      place: "Miejscowość, data: ____________________",
      name: "Imię i nazwisko: ____________________",
      signature: "Podpis: ____________________",
    },
  },
};
