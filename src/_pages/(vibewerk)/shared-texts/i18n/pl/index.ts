// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "Adres e-mail",
  missing: "Proszę podać adres e-mail.",
  invalid: "Proszę podać poprawny adres e-mail.",
};
const passwordMissing = "Proszę podać hasło.";
const checkInput = "Proszę sprawdzić wpisane dane i spróbować ponownie.";
const unsaved = "Zmiany nie są zapisane.";
const notAllowed = "Nie mają Państwo uprawnień do tej czynności.";
const resetDone = "Hasło zostało zresetowane.";
const chooseNew = "Tutaj można ustawić nowe hasło.";
const chooseStrong =
  "Proszę wybrać silne hasło: co najmniej 8 znaków, w tym litery, cyfry i symbole.";

export const translations = {
  env: {
    appDescription:
      "Platforma AI dla firm i urzędów. Własne narzędzia opisane własnymi słowami, na Państwa serwerze albo na naszym.",
    group: { name: "Vibewerk" },
    error: {
      message: "Wystąpił nieoczekiwany błąd. Proszę odświeżyć stronę.",
      description:
        "Proszę spróbować ponownie, a jeśli problem nie zniknie, napisać do nas.",
    },
  },
  "companies/attention": { title: "Czeka na Państwa" },
  "chart-of-accounts/datev": {
    unsupported:
      "DATEV pracuje na planach kont SKR03 i SKR04. Ta firma korzysta z innego, dlatego proszę przekazać eksport dziennika.",
    numbersTitle: "Numery z biura rachunkowego",
    numbersHint:
      "Proszę poprosić biuro rachunkowe o oba numery. Wpisuje się je tylko raz.",
    accountLengthHint:
      "Zwykle są to 4. Więcej warto wybrać tylko wtedy, gdy tak wskaże biuro rachunkowe.",
    accountsTitle: "Konta, których biuro rachunkowe nie zna",
    accountsHint:
      "W Państwa księgach jest kilka własnych kont. Wystarczy raz wskazać, któremu kontu DATEV odpowiada każde z nich. W razie wątpliwości proszę zapytać biuro rachunkowe.",
    missingTitle: "Przed wysłaniem",
    missingNumbers: "Brakuje obu numerów z biura rachunkowego.",
    missingEuro:
      "Liczba zapisów bez kwoty w euro: {{count}}. Najpierw proszę wpisać kurs wymiany.",
    missingTooMany:
      "To za dużo zapisów na jeden plik. Proszę wybrać krótszy okres.",
    billsWithoutFile:
      "Liczba faktur zakupu bez załączonego dokumentu: {{count}}. Biuro rachunkowe o nie zapyta.",
    separateTax:
      "Liczba zapisów, w których podatek nie zgadza się z kwotami: {{count}}. Zostaną przekazane wiersz po wierszu. Proszę uprzedzić o tym biuro rachunkowe.",
    ready:
      "Plik jest gotowy. Proszę go zapisać i wysłać do biura rachunkowego.",
    blocked: "Najpierw proszę uzupełnić to, czego brakuje powyżej.",
    importSection: "Zapisy od biura rachunkowego",
    importSectionHint:
      "Przyszedł od biura rachunkowego plik DATEV z zapisami na zamknięcie roku lub z płacami? Tutaj można go sprawdzić i wprowadzić do ksiąg.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Wystarczy powiedzieć, czego potrzeba. AI zbuduje narzędzie.",
        footer: {
          needHelp: "Potrzebna pomoc?",
          helpText: "Potrzebna pomoc? Prosimy pisać na adres",
          unsubscribeText: "Nie chcą Państwo więcej takich wiadomości?",
          feedbackHook: "Państwa opinia pomaga nam ulepszać {{appName}}.",
          feedbackBody:
            "Coś nie działa, brakuje jakiejś funkcji albo jest pomysł na ulepszenie? Prosimy do nas napisać.",
        },
      },
    },
  },
  "messenger/greeting": {
    hey: "Dzień dobry,",
    heyNamed: "Dzień dobry, {{fullName}},",
    hi: "Dzień dobry,",
    hiNamed: "Dzień dobry, {{fullName}},",
    hello: "Dzień dobry,",
    helloNamed: "Dzień dobry, {{fullName}},",
  },
  "user/public/login": {
    title: "Logowanie",
    description:
      "W koncie widać postęp Państwa instalacji i można znaleźć faktury.",
    actions: { submit: "Zaloguj się", submitting: "Trwa logowanie…" },
    fields: {
      email: {
        label: email.label,
        description: "Adres, na który założono konto.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "Hasło",
        description: "Hasło wybrane przy zakładaniu konta.",
        help: passwordMissing,
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "Nie wylogowuj mnie" },
    },
    groups: {
      credentials: { description: "Proszę podać dane do logowania." },
    },
    footer: { createAccount: "Brak konta? Załóż konto" },
    twoFactorStep: {
      helper: "Proszę wpisać 6-cyfrowy kod z aplikacji uwierzytelniającej.",
      recoveryHelper:
        "Proszę wpisać jeden z kodów odzyskiwania. Każdy działa tylko raz.",
    },
    errors: {
      account_suspended:
        "Konto jest zawieszone. Jeśli to Państwa zdaniem pomyłka, prosimy do nas napisać.",
      account_locked:
        "Zbyt wiele nieudanych prób. Proszę spróbować ponownie za {{minutes}} min albo zresetować hasło.",
      account_locked_wait:
        "Zbyt wiele nieudanych prób. Proszę spróbować ponownie za {{minutes}} min.",
      accountLockedDescription:
        "Konto zostało zablokowane. Prosimy do nas napisać.",
      invalid_credentials:
        "Błędny adres e-mail lub hasło. Jeśli nie mają Państwo jeszcze konta, proszę je najpierw założyć.",
      pendingEmail: "Przed zalogowaniem proszę potwierdzić swój adres e-mail.",
      shippedPassword:
        "To hasło jest dostarczane razem z aplikacją i zna je każdy. Proszę ustawić własne na stronie konfiguracji.",
      shippedPasswordReset:
        "To hasło jest dostarczane razem z aplikacją i zna je każdy. Proszę ustawić własne, korzystając z odzyskiwania hasła.",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: {
      description: "Logowanie przebiegło pomyślnie.",
      message: "Logowanie przebiegło pomyślnie.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Zakładanie konta",
      description: "Jedno konto do zamówienia, faktur i Państwa instalacji.",
    },
    fields: {
      privateName: {
        label: "Imię i nazwisko",
        description: "Tak będziemy się do Państwa zwracać.",
        placeholder: "Imię i nazwisko",
        validation: {
          required: "Proszę podać imię i nazwisko.",
          maxLength: "Proszę wpisać najwyżej 100 znaków.",
        },
      },
      publicName: {
        description:
          "Widoczna w udostępnionych czatach i na forach. Jeśli pole zostanie puste, nadamy nazwę sami.",
      },
      email: {
        label: email.label,
        description: "Służy do logowania. Wyślemy na niego kod potwierdzający.",
        placeholder: "jan.kowalski@example.com",
        help: "Ten adres służy do logowania.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description:
          "Co najmniej 8 znaków, w tym wielka i mała litera oraz cyfra.",
        placeholder: "Wybierz hasło",
        validation: { required: passwordMissing },
      },
      confirmPassword: {
        validation: { required: "Proszę powtórzyć hasło." },
      },
      acceptTerms: {
        descriptionPrefix: "Proszę przeczytać",
        validation: {
          required:
            "Proszę zaakceptować regulamin i potwierdzić ukończenie 13 lat.",
        },
      },
    },
    confirmation: {
      title: "Proszę sprawdzić pocztę",
      description:
        "Aby dokończyć rejestrację, wystarczy użyć kodu lub linku z naszej wiadomości.",
      sent: "Proszę wpisać kod wysłany na adres {{email}}. Jest ważny przez 30 minut.",
      linkSent:
        "Nowa wiadomość z potwierdzeniem jest już w drodze. Aby się zalogować, proszę otworzyć link z tej wiadomości.",
      microsoftDelay:
        "Outlook i Hotmail dostarczają teraz nasze wiadomości z opóźnieniem. Proszę zajrzeć do folderu ze spamem albo podać inny adres. Nowy kod unieważnia poprzedni.",
      subject: "{{code}} to Państwa kod do {{appName}}",
      hint: "Aby dokończyć zakładanie konta, prosimy potwierdzić adres e-mail. Wystarczy wpisać ten kod na stronie rejestracji albo skorzystać z przycisku.",
      codeLabel: "Państwa kod potwierdzający:",
      ignore:
        "To nie Państwo zakładali konto? W takim razie można zignorować tę wiadomość.",
      newsletter:
        "W ten sposób potwierdzają Państwo także zapis na newsletter.",
      suggestion: "Czy chodziło o adres {{email}}?",
      heldTitle: "Państwa dane są zapisane",
      held: "W tej chwili rejestruje się naraz bardzo wiele osób, dlatego nie możemy jeszcze wysłać kodu. Za około {{minutes}} min będzie można poprosić o niego tutaj, bez ponownego wpisywania danych.",
      heldReady: "Możemy już wysłać kod na adres {{email}}.",
      bounce:
        "Wiadomość z potwierdzeniem wysłana na adres {{email}} wróciła do nas. Proszę poprawić adres, a wyślemy nowy kod.",
      bouncePolicy:
        "Państwa dostawca poczty odrzucił naszą wiadomość. Proszę spróbować z innym adresem.",
      bounceMailboxMissing:
        "Według dostawcy poczty adres {{email}} nie istnieje. Proszę sprawdzić pisownię albo podać inny adres.",
      bounceMailboxFull:
        "Skrzynka {{email}} jest pełna. Proszę podać inny adres, a wyślemy nowy kod.",
      mailServiceFull:
        "Na adresy w domenie {{domain}} nie możemy teraz wysłać kolejnych kodów. Proszę podać inny adres albo spróbować ponownie za godzinę.",
      domain: "Ta domena nie odbiera poczty. Proszę sprawdzić adres.",
      sendFailed:
        "Nie udało się wysłać wiadomości na adres {{email}}. Proszę sprawdzić adres albo spróbować ponownie.",
      cooldown:
        "Zbyt wiele próśb. Proszę chwilę poczekać przed zamówieniem nowego kodu.",
      invalid:
        "Kod lub link jest błędny albo stracił ważność. Proszę poprosić o nowy kod.",
      expired:
        "Ta rejestracja wygasła. Proszę zacząć od nowa, a wyślemy nowy kod.",
      wrongCode:
        "Błędny kod. Proszę użyć kodu z najnowszej wiadomości i spróbować ponownie.",
      staleLink:
        "Ten link pochodzi ze starszej wiadomości. Proszę otworzyć najnowszą albo wpisać podany w niej kod.",
      alreadyConfirmed:
        "Ten adres e-mail jest już potwierdzony. Wystarczy się zalogować.",
      done: "Adres e-mail potwierdzony. Logowanie przebiegło pomyślnie.",
      doneDeferred:
        "Logowanie przebiegło pomyślnie. Adres e-mail można potwierdzić później.",
    },
    reminder: {
      subject: "Prosimy potwierdzić adres e-mail w {{appName}}",
      hint: "Zakładanie konta w {{appName}} zostało rozpoczęte. Brakuje tylko potwierdzenia adresu e-mail. Potem można złożyć zamówienie i śledzić postęp instalacji.",
      button: "Potwierdź adres e-mail",
      ignore:
        "To nie Państwo zakładali konto? W takim razie można zignorować tę wiadomość. Bez Państwa potwierdzenia konto nie powstanie.",
    },
    emailCheck: {
      errors: {
        validation: { description: email.invalid },
        forbidden: { description: notAllowed },
        unsaved: { description: unsaved },
      },
    },
    post: { errors: { unsaved: { description: unsaved } } },
    errors: {
      validation: { description: checkInput },
      conflict: {
        detail:
          "Konto z tym adresem e-mail już istnieje. Wystarczy się zalogować.",
      },
      unsaved: { description: unsaved },
      autoLoginFailed:
        "Konto zostało założone, ale logowanie się nie powiodło. Proszę zalogować się nowym hasłem.",
    },
    success: {
      title: "Proszę sprawdzić pocztę",
      description: "Proszę wpisać kod z naszej wiadomości.",
    },
  },
  "user/public/verify-email": {
    description:
      "Adres e-mail potwierdza się linkiem, który wysłaliśmy. Bez tokenu link zostanie wysłany ponownie.",
    token: {
      description:
        "Z linku w wiadomości z potwierdzeniem. Puste pole oznacza, że wyślemy wiadomość ponownie.",
    },
    widget: {
      heroDescription: "Jedno kliknięcie i adres jest potwierdzony.",
      doneDescription: "Adres jest potwierdzony.",
      changedDescription:
        "Od teraz logują się Państwo adresem {{email}}. Stary adres przestał działać.",
    },
    accountChallenge: {
      prompt:
        "Proszę wpisać sześciocyfrowy kod wysłany na adres {{email}}. Jest ważny przez 30 minut. Można też otworzyć link z wiadomości, a potem się zalogować.",
      mail: "Prosimy potwierdzić adres e-mail, klikając link poniżej. Przy logowaniu można też wpisać ten kod. Jest ważny przez 30 minut.",
      notice:
        "Proszę potwierdzić adres e-mail {{email}}. Do tego czasu można dalej korzystać z konta.",
      undeliverable:
        "Nie udało się dostarczyć wiadomości na adres {{email}}. Proszę sprawdzić adres w swoim koncie albo do nas napisać.",
      invalid:
        "Kod jest błędny lub stracił ważność. Proszę użyć kodu z najnowszej wiadomości albo poprosić o nowy.",
      cooldown: "Kolejną wiadomość można zamówić po pięciu minutach.",
    },
    creditsPrompt: {
      descriptionCredits:
        "Proszę otworzyć link z naszej wiadomości. Nic nie przyszło? Możemy wysłać nową.",
      description:
        "Proszę otworzyć link z naszej wiadomości. Do tego czasu można dalej korzystać z konta.",
      sent: "Link wysłany na adres {{email}}. Warto też zajrzeć do folderu ze spamem.",
    },
    email: {
      subject: "Prosimy potwierdzić adres e-mail w {{appName}}",
      previewText:
        "Po potwierdzeniu adresu e-mail konto będzie w pełni skonfigurowane.",
      body: "prosimy potwierdzić ten adres. To na niego będziemy wysyłać faktury i nowości o Państwa instalacji.",
      newsletter: "Ten link potwierdza także zapis na newsletter.",
      reminder: {
        subject: "Czy Państwa adres e-mail jest już potwierdzony?",
        previewText: "Adres można potwierdzić za pomocą linku.",
        body: "prosimy potwierdzić linkiem adres przypisany do Państwa konta w {{appName}}.",
      },
      expiry:
        "Liczba dni ważności tego linku: {{days}}. Jeśli to nie Państwo zakładali konto, można zignorować tę wiadomość.",
      signoff: "Zespół {{appName}}",
    },
    changedNotice: {
      subject: "Zmieniono adres e-mail Państwa konta w {{appName}}",
      title: "Państwa adres e-mail został zmieniony",
      previewText:
        "Państwa konto w {{appName}} nie korzysta już z tego adresu.",
      body: "Państwa konto w {{appName}} jest teraz przypisane do adresu {{email}}. Logowanie adresem {{oldEmail}} nie jest już możliwe, a wiadomości dotyczące konta będą od teraz przychodzić na nowy adres.",
      notYouTitle: "To nie Państwa zmiana?",
      notYou:
        "W takim razie ktoś inny może mieć dostęp do Państwa konta. Prosimy odpowiedzieć na tę wiadomość albo od razu się z nami skontaktować, abyśmy mogli sprawdzić zmianę i zabezpieczyć konto.",
      signoff: "Zespół {{appName}}",
    },
    errors: {
      emailTaken:
        "Ten adres należy już do innego konta. Państwa adres e-mail pozostaje bez zmian.",
      invalidToken:
        "Ten link potwierdzający jest błędny lub stracił ważność. Proszę poprosić o nowy.",
      needLogin:
        "Proszę się zalogować, a wyślemy wiadomość z potwierdzeniem jeszcze raz.",
      validation: { description: checkInput },
      unauthorized: {
        description:
          "Proszę się zalogować, a wyślemy wiadomość z potwierdzeniem jeszcze raz.",
      },
      forbidden: { description: notAllowed },
      unsavedChanges: { description: unsaved },
    },
    success: {
      verified: "Państwa adres e-mail jest potwierdzony.",
      alreadyVerified: "Państwa adres e-mail był już potwierdzony.",
      emailChanged: "Gotowe. Państwa adres e-mail to teraz {{email}}.",
      sent: "Wysłaliśmy wiadomość z potwierdzeniem. Proszę sprawdzić pocztę.",
    },
  },
  "user/public/reset-password": {
    confirm: {
      description: chooseNew,
      groups: {
        verification: {
          description: "Proszę potwierdzić chęć zmiany hasła.",
        },
        newPassword: { description: "Proszę ustawić nowe hasło." },
      },
      fields: {
        token: {
          description: "Kod z naszej wiadomości",
          help: "Kod jest w wiadomości e-mail od nas. Proszę wpisać go tutaj.",
        },
        email: {
          description: "Państwa adres e-mail",
          validation: { invalid: email.invalid },
        },
        password: { description: "Nowe hasło", help: chooseStrong },
        confirmPassword: {
          description: "Proszę powtórzyć nowe hasło.",
        },
      },
      errors: {
        validation: { description: checkInput },
        forbidden: { description: notAllowed },
        conflict: {
          description: "Podczas obsługi żądania wystąpił konflikt.",
        },
      },
      success: { description: resetDone, password_reset: resetDone },
    },
    request: {
      ui: {
        subtitle: "Proszę podać swój adres e-mail. Wyślemy na niego link.",
        microsoftDelivery:
          "Wiadomości do zmiany hasła mogą obecnie nie docierać do skrzynek Outlook i Hotmail. Jeśli link nie przyjdzie, prosimy napisać na adres {{email}}.",
      },
      fields: {
        email: {
          description: email.missing,
          placeholder: "jan.kowalski@example.com",
          help: "Proszę podać adres e-mail swojego konta.",
          validation: { invalid: email.invalid },
        },
      },
      success: {
        sent: "Jeśli dla tego adresu istnieje konto, właśnie wysłaliśmy na niego link.",
      },
    },
    success: { password_reset: resetDone },
  },
  "user/public/reset-password/request": {
    ui: {
      subtitle:
        "Proszę podać swój adres e-mail. Wyślemy link, przez który można ustawić nowe hasło.",
    },
    email: {
      title: "Nowe hasło do {{appName}}",
      subject: "Państwa nowe hasło do {{appName}}",
      previewText:
        "Czas ustawić nowe hasło do {{appName}}. Link jest ważny przez {{hours}} godz.",
      requestInfo:
        "otrzymaliśmy prośbę o nowe hasło do Państwa konta w {{appName}}. Jeśli to Państwa prośba, hasło można ustawić za pomocą przycisku.",
      buttonText: "Ustaw nowe hasło",
      ignoreTitle: "To nie Państwa prośba?",
      ignoreInfo:
        "W takim razie można zignorować tę wiadomość. Dotychczasowe hasło się nie zmieni.",
      signoff: "Zespół {{appName}}",
    },
    groups: {
      emailInput: {
        description:
          "Proszę podać adres e-mail, a wyślemy na niego instrukcję.",
      },
    },
    fields: {
      email: {
        description: email.missing,
        placeholder: "jan.kowalski@example.com",
        help: "Proszę podać adres e-mail swojego konta.",
        validation: { invalid: email.invalid },
      },
    },
    response: {
      nextSteps: {
        checkEmail: "Proszę sprawdzić pocztę, także folder ze spamem.",
        clickLink: "Proszę otworzyć link z naszej wiadomości.",
        createPassword: "Proszę ustawić nowe, bezpieczne hasło.",
      },
    },
  },
  "user/public/reset-password/confirm": {
    description: chooseNew,
    email: {
      title: "Państwa hasło zostało zmienione",
      subject: "Hasło do {{appName}} zostało zmienione",
      previewText:
        "Hasło do {{appName}} zostało zmienione. Można się już zalogować.",
      successMessage:
        "Państwa hasło zostało zmienione. Od teraz można logować się nowym hasłem.",
      securityTitle: "To nie Państwo zmienili hasło?",
      securityWarning:
        "Prosimy od razu do nas napisać, abyśmy mogli zabezpieczyć konto.",
    },
    groups: {
      verification: {
        description: "Proszę potwierdzić chęć zmiany hasła.",
      },
      newPassword: { description: "Proszę ustawić nowe hasło." },
    },
    fields: {
      token: {
        description: "Kod z naszej wiadomości",
        help: "Kod jest w wiadomości e-mail od nas. Proszę wpisać go tutaj.",
      },
      email: {
        description: "Państwa adres e-mail",
        validation: { invalid: email.invalid },
      },
      password: { description: "Nowe hasło", help: chooseStrong },
      confirmPassword: { description: "Proszę powtórzyć nowe hasło." },
    },
    response: {
      securityTip:
        "Po włączeniu weryfikacji dwuetapowej konto będzie lepiej chronione.",
      nextSteps: [
        "Proszę zalogować się nowym hasłem.",
        "Proszę zaktualizować hasła zapisane w przeglądarce.",
        "Proszę włączyć weryfikację dwuetapową.",
      ],
    },
    errors: {
      validation: { description: checkInput },
      forbidden: { description: notAllowed },
      conflict: {
        description: "Podczas obsługi żądania wystąpił konflikt.",
      },
    },
    success: { description: resetDone, password_reset: resetDone },
  },
  "user/private/me/password": {
    currentPassword: { placeholder: "Obecne hasło" },
  },
  "users/create": {
    invite: {
      name: "Państwa konto jest gotowe",
      subject: "Państwa konto w {{appName}}",
      preview: "Wystarczy ustawić hasło i się zalogować",
      title: "Państwa konto jest gotowe",
      body: "założyliśmy dla Państwa konto w {{appName}}. Do logowania służy ten adres e-mail: {{email}}. Najpierw proszę ustawić hasło.",
      expiry:
        "Link jest ważny przez {{hours}} godz. Później wystarczy otworzyć {{loginUrl}} i skorzystać z odzyskiwania hasła, a przyjdzie nowy link.",
    },
  },
  contact: {
    errors: {
      intakeRateLimited:
        "Przed chwilą otrzymaliśmy od Państwa już kilka zapytań. Prosimy spróbować ponownie za {{seconds}} s.",
      createFailed: {
        description:
          "Nie możemy teraz przyjąć Państwa zapytania. Prosimy spróbować później.",
      },
      repositoryCreateDetails:
        "Nie możemy teraz przyjąć Państwa zapytania. Prosimy spróbować później.",
      validation: {
        description: checkInput,
        messageEmpty: "Przed wysłaniem proszę napisać wiadomość.",
        emailInvalid: email.invalid,
        emailRequired: "Proszę podać adres e-mail, abyśmy mogli odpowiedzieć.",
      },
      network: {
        description:
          "Z powodu błędu połączenia nie udało się przetworzyć zapytania.",
      },
      unauthorized: { description: notAllowed },
      unsavedChanges: { description: unsaved },
      conflict: {
        description: "Z powodu konfliktu nie udało się przetworzyć zapytania.",
      },
    },
    response: {
      success: "Państwa wiadomość do nas dotarła.",
      successTicket:
        "Państwa wiadomość do nas dotarła. Ma numer {{ticketRef}}.",
    },
    success: { description: "Państwa wiadomość do nas dotarła." },
    email: {
      user_confirmation: {
        title: "Otrzymaliśmy Państwa zapytanie",
        subject: "{{tag}}Otrzymaliśmy Państwa zapytanie",
        previewText: "Odpowiedź przyjdzie e-mailem.",
        thankYou: "dziękujemy za wiadomość do {{appName}}.",
        confirmation:
          "Odpowiemy na ten adres. Jeśli chcą Państwo coś dodać, wystarczy odpisać na tę wiadomość.",
        overviewTitle: "Państwa zapytanie w skrócie",
        yourMessage: "Państwa wiadomość",
        step1: "Czytamy Państwa wiadomość",
        step2: "Odpowiedź przychodzi e-mailem na ten adres",
        step3: "Coś do dodania? Wystarczy odpisać na tę wiadomość.",
        signoff: "Z poważaniem\nZespół {{appName}}",
      },
    },
  },
  contacts: {
    list: {
      description:
        "Wszyscy klienci i dostawcy Państwa firmy w jednej książce adresowej. Wyszukiwarka znajduje nazwę, numer, e-mail i numer VAT UE.",
    },
    widget: {
      payable: "Należne od Państwa",
      unpaidInvoices: "Należne Państwu",
      openBalance: "Tyle klient ma Państwu jeszcze zapłacić",
      toBill: "To, na co trzeba jeszcze wystawić fakturę",
      supplierRelationship:
        "Faktury zakupu od tego dostawcy są w sekcji Dokumenty.",
      mainAddressHint:
        "Ten adres pojawia się na fakturach dla klienta, jeśli nie ma osobnego adresu do faktur.",
      nextFirstSale: "Kontakt jest założony. Można już przygotować ofertę.",
      emptyHint:
        "Proszę dodać pierwszego klienta lub dostawcę. Z tych kontaktów korzystają oferty i faktury.",
    },
    fields: {
      name: {
        required: "Proszę wpisać nazwę.",
        description: "Pełna nazwa firmy albo imię i nazwisko osoby.",
      },
      code: {
        description:
          "Wewnętrzny numer klienta lub dostawcy. W jednej firmie każdy numer może wystąpić tylko raz.",
      },
      vatNumber: {
        description:
          "Numer VAT UE w takiej postaci, w jakiej widnieje w dokumentach kontaktu.",
      },
      taxId: {
        description: "Numer nadany kontaktowi przez urząd skarbowy.",
      },
      country: {
        description: "Kraj, w którym znajduje się adres.",
      },
      isCustomer: {
        description: "To klient: Państwo mu sprzedają.",
      },
      isVendor: {
        description: "To dostawca: Państwo u niego kupują.",
      },
      vendorPaymentTermsDays: {
        description: "Liczba dni na zapłatę faktur od tego dostawcy.",
      },
      notes: {
        description: "Widoczne tylko dla Państwa zespołu.",
      },
    },
    create: {
      description:
        "Na początek wystarczy nazwa. E-mail, telefon i adres można dodać od razu albo później.",
    },
    archive: {
      success: {
        description:
          "Kontakt nie pojawia się już na listach wyboru. W każdej chwili można go przywrócić.",
      },
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Kwoty dotyczą całej firmy. Wyszukiwanie i zawężanie listy ich nie zmieniają.",
    },
    enums: {
      kind: {
        customer: "Państwo otrzymują pieniądze",
        vendor: "Państwo płacą, np. czynsz",
      },
    },
    detail: {
      endWarning: "Przed końcem umowy trzeba zdecydować o jej przedłużeniu.",
      noMilestonesHint:
        "Po dodaniu etapów prac lub płatności łatwo mieć je na oku.",
      noDocumentsHint:
        "Proszę powiązać z umową faktury sprzedaży i zakupu, aby zobaczyć, ile na niej zostaje zysku.",
      noPricesHint:
        "Uzgodnione ceny można wpisać w sekcji „Zmień warunki”. Przy sprawdzaniu faktur zostaną z nimi porównane.",
    },
    milestone: {
      actionHint:
        "Jeśli to Państwo otrzymują pieniądze, z etapu z kwotą można utworzyć fakturę. Jeśli Państwo płacą, proszę powiązać fakturę zakupu od dostawcy.",
      invoiceNext: "Proszę sprawdzić szkic w sekcji „Faktury” i go wysłać.",
    },
    documents: {
      description:
        "Powiązane faktury liczą się do przychodów i kosztów tej umowy. Ich kwoty są porównywane z uzgodnionymi cenami.",
      billHint:
        "Faktura zakupu. Przy umowie, z której Państwo otrzymują pieniądze, liczy się jako koszt bezpośredni.",
    },
    profitability: {
      revenue: "Wystawione faktury",
      billCost: "Otrzymane faktury",
      description:
        "Przy każdej umowie widać, ile zafakturowano i ile kosztowała. Korekty in minus pomniejszają zafakturowaną kwotę. Do kosztów liczą się powiązane faktury zakupu i godziny zapisane w projekcie.",
    },
    fields: {
      partnerHint: "Osoba lub firma, z którą zawarto umowę.",
      endDateHint: "Przy umowie na czas nieokreślony pole zostaje puste.",
      noticeDaysHint:
        "Liczba dni przed końcem umowy, w których najpóźniej trzeba ją wypowiedzieć.",
      currencyHint: "Bez wyboru obowiązuje waluta Państwa firmy.",
      termsHint:
        "Miejsce na ustalenia, na przykład zakres świadczeń lub terminy płatności.",
      taxRateHint:
        "Puste pole oznacza stawkę podstawową obowiązującą w Państwa kraju.",
    },
    list: {
      emptyMessage:
        "Proszę dodać pierwszą umowę. Przypomnimy o niej na czas, zanim minie termin wypowiedzenia.",
    },
    create: {
      description:
        "Z kim jest umowa, ile Państwo płacą lub otrzymują i jak długo obowiązuje.",
      next: "Proszę otworzyć umowę. Po jej podpisaniu i aktywowaniu mogą przychodzić przypomnienia.",
    },
    terms: {
      pricesHint:
        "Ta lista zastępuje wszystkie uzgodnione ceny. Jeśli któraś cena przestaje obowiązywać, proszę usunąć jej wiersz.",
    },
  },
  crm: {
    opportunityList: {
      description: "Państwa zapytania, możliwe przychody i następny krok.",
      success: {
        description: "Zapytania są aktualne.",
      },
      widget: {
        emptyHint: "Proszę dodać pierwsze zapytanie.",
      },
    },
    activityList: {
      description: "Telefony, e-maile, spotkania i zadania przy zapytaniach.",
      success: {
        description: "Zadania są aktualne.",
      },
    },
    inquiry: {
      inquiryNext: "Po otwarciu zapytania można zaplanować następny telefon.",
      callNote: "Czego dotyczyła rozmowa?",
      nextCallHint:
        "Jeśli kolejny telefon nie jest potrzebny, pole zostaje puste.",
    },
    fields: {
      companyId: {
        description: "Państwa firma, do której wpłynęło zapytanie.",
      },
      mine: {
        description: "Pokazuje tylko to, co jest przypisane do Państwa.",
      },
      contactName: {
        description: "Osoba, z którą prowadzone są rozmowy.",
      },
      phone: {
        description: "Numer, pod którym można zastać tę osobę.",
      },
      expectedRevenue: {
        description: "Cena netto, jeśli można ją już w przybliżeniu określić.",
      },
      expectedCloseDate: {
        description: "Przewidywany termin decyzji.",
      },
      assignedUserId: {
        description:
          "Kto się tym zajmie? Jeśli pole zostanie puste, zadanie trafi do Państwa.",
      },
    },
    stageList: {
      description:
        "Kolumny zapytań z kolejnością i prawdopodobieństwem zawarcia transakcji.",
      success: {
        description: "Etapy zapytań są aktualne.",
      },
    },
    opportunityCreate: {
      success: {
        description: "Zapytanie widnieje już w Państwa zestawieniu.",
      },
    },
    opportunityGet: {
      widget: {
        nextQuote:
          "Czas wysłać klientowi ofertę. Kontakt i tytuł są już wpisane.",
      },
    },
    opportunityUpdate: {
      description: "Tu można zmienić kontakt, kwotę i dane zapytania.",
      success: {
        description: "Zmiany są zapisane.",
      },
    },
    opportunityMove: {
      description:
        "Przenosi zapytanie na inny etap. Obowiązuje prawdopodobieństwo nowego etapu, dopóki nie zostanie wpisana własna wartość.",
    },
    opportunityLost: {
      widget: {
        consequence:
          "Zapytanie zniknie z listy otwartych szans. Można je później otworzyć ponownie.",
      },
    },
    opportunityQuote: {
      widget: {
        consequence:
          "Powstanie szkic oferty dla klienta. Po otwarciu oferty można dodać pozycje i ją wysłać.",
      },
    },
    activityCreate: {
      success: {
        description: "Zadanie widnieje przy zapytaniu i na liście zadań.",
      },
    },
    activityUpdate: {
      success: {
        description: "Zmiany są zapisane.",
      },
    },
    pipelineReport: {
      figures: "Liczby o zapytaniach",
      description:
        "Widać tu, do kogo zadzwonić i ile mogą przynieść otwarte zapytania.",
      success: {
        description: "Liczby pochodzą z Państwa zapytań.",
      },
    },
  },
  documents: {
    list: {
      description:
        "Miejsce na Państwa pliki. Można je znaleźć po nazwie lub folderze.",
      widget: {
        emptyHint:
          "Proszę dodać plik. Można go powiązać z klientem lub sprawą.",
      },
    },
    linkCustomer: {
      description: "Proszę wybrać klienta, którego dotyczy ten plik.",
      customerMissing: "Proszę wybrać klienta z tej firmy.",
    },
    filing: {
      duplicateNext:
        "Proszę wybrać inny plik albo wrócić do dokumentów i wyszukać plik o podanej nazwie.",
      folderHelp: "Proszę wpisać nazwę istniejącego lub nowego folderu.",
      afterCopy:
        "Adres można wysłać współpracownikom, którzy mają już dostęp do tego pliku.",
      copyError: "Proszę spróbować jeszcze raz skopiować adres pliku.",
      keepExtension: "Proszę zostawić pierwotne rozszerzenie pliku.",
    },
    fields: {
      recordType: {
        description: "Czego dotyczy ten plik?",
      },
    },
    upload: {
      description:
        "Plik można zapisać w folderze albo powiązać z klientem lub sprawą.",
      success: {
        description: "Plik został zapisany.",
      },
      widget: {
        chooseTypeHint:
          "Proszę dodać plik. Można go powiązać z klientem lub sprawą.",
      },
    },
    download: {
      success: {
        description: "Plik można przejrzeć lub pobrać.",
      },
      widget: {
        webOnly:
          "Aby pobrać ten plik, proszę otworzyć aplikację w przeglądarce.",
      },
    },
    delete: {
      description:
        "Usuwanie pliku. Dokumenty, które trzeba przechowywać, zostają.",
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "Czeka na Państwa",
      },
    },
    widget: {
      nothingToApprove: "Żadne rozliczenie nie czeka na Państwa akceptację.",
      nothingToPost: "Nie ma zatwierdzonych wydatków do zaksięgowania.",
      approvalQueue:
        "Tu widać wydatki, które mogą Państwo zatwierdzić. Własne są w widoku „{{mine}}”.",
      unnamedApprover:
        "Dokument może sprawdzić osoba z prawem do zatwierdzania. Warto zapytać w firmie, kto zatwierdza wydatki.",
      noApprover:
        "W tej chwili nikt inny nie może zatwierdzić tego wydatku. Proszę poprosić firmę o nadanie prawa do zatwierdzania jeszcze jednej osobie.",
      addEmployeeHint:
        "Przed wpisaniem wydatku proszę dodać aktywnego pracownika.",
      noLines: "Najpierw proszę wpisać, za co i ile zapłacono.",
      receiptsMissing:
        "Po załączeniu paragonu lub faktury można przekazać wydatek do zatwierdzenia.",
    },
    list: {
      description:
        "Przekazywanie dokumentów, zatwierdzanie wydatków i przegląd, komu firma jest jeszcze winna pieniądze.",
    },
    fields: {
      employeeId: {
        description:
          "Kto wyłożył pieniądze? Przy rozliczaniu własnych wydatków pole zostaje puste.",
      },
      title: {
        label: "Za co zapłacono?",
      },
      amount: {
        description: "Pełna zapłacona kwota.",
      },
      paidBy: {
        description:
          "Jeśli mają wrócić do Państwa własne pieniądze, proszę wybrać płatność prywatną.",
      },
      postingDate: {
        description:
          "Data, pod którą wydatek trafi do ksiąg. Bez wyboru jest to dzisiaj.",
      },
    },
    create: {
      description: "Wystarczy wpisać, za co zapłacono, i załączyć dokument.",
      widget: {
        receiptRequired: "Proszę dodać zdjęcie dokumentu lub plik PDF.",
        titleHelp: "Proszę krótko opisać, za co zapłacono.",
        amountHelp: "Proszę wpisać kwotę nie mniejszą niż 0,01.",
        taxHelp: "Proszę wpisać stawkę podatku od 0 do 100%.",
        receiptTooLarge: "Proszę wybrać mniejszy plik.",
        receiptUnreadable: "Proszę wybrać czytelne zdjęcie lub plik PDF.",
        savedForTrip:
          "Dokument jest przypisany do delegacji. Zwrot nastąpi razem z dietami po rozliczeniu wyjazdu.",
        savedReady:
          "Dokument jest załączony. Można już przekazać wydatek do zatwierdzenia.",
        savedNeedsAmount:
          "Dokument jest załączony. Przed przekazaniem wydatku proszę wpisać kwotę.",
        savedNeedsReceipt:
          "Przed przekazaniem wydatku proszę załączyć dokument.",
      },
    },
    submit: {
      success: {
        description: "Wydatek czeka na zatwierdzenie.",
      },
      widget: {
        consequence:
          "Wydatek trafi do sprawdzenia. Jeśli wróci, będzie można go poprawić.",
      },
    },
    approve: {
      widget: {
        consequence: "Proszę sprawdzić, kto zapłacił i ile trzeba mu zwrócić.",
      },
    },
    refuse: {
      widget: {
        consequence:
          "Rozliczenie wróci do pracownika razem z Państwa uzasadnieniem.",
      },
    },
    post: {
      description:
        "Księgowanie zatwierdzonego wydatku. Kwoty zapłacone prywatnie czekają na zwrot.",
      success: {
        description:
          "Wydatek jest w księgach. Kwoty zapłacone prywatnie można teraz oznaczyć jako zwrócone.",
      },
      widget: {
        companyPaidHint:
          "Część pozycji opłaciła firma. Proszę wybrać konto karty, rachunek bankowy lub kasę.",
      },
    },
    reimburse: {
      description: "Proszę zapisać, z którego konta zwrócono pieniądze.",
      widget: {
        consequence:
          "Zwrot należy zapisać po przelaniu lub wypłaceniu pieniędzy.",
      },
    },
    repayment: {
      explain:
        "Kwotę należy oznaczyć dopiero po jej przelaniu lub wypłaceniu. Data zostanie zapisana. Wpis do ksiąg można dodać osobno.",
      changed:
        "Kwota do zwrotu się zmieniła. Proszę ponownie otworzyć listę i sprawdzić nową kwotę.",
    },
  },
  "finance/bank": {
    ui: {
      allMatchedHint:
        "Wszystkie zaimportowane operacje na tym rachunku są uzgodnione. Przypisania są w widoku „Wszystkie”.",
      csvHelp:
        "Proszę wybrać eksport z banku albo przypisać kolumny CSV. Wymagane są data księgowania i kwota ze znakiem.",
      chooseBankAccount: "Wybierz rachunek bankowy",
      chooseBankAccountHint:
        "Po otwarciu rachunku widać operacje, które trzeba jeszcze przypisać.",
      chooseScope: "Proszę wybrać firmę i aktywny rachunek bankowy.",
      chooseScopeHint:
        "Proszę wybrać powyżej firmę i rachunek bankowy albo podłączyć bank, aby pobierać wyciągi.",
      chooseScopeHintImport:
        "Tu przypisuje się operacje bankowe do faktur i dokumentów. Proszę wybrać powyżej rachunek i wgrać wyciąg z banku w formacie CSV, CAMT.053, MT940 lub PDF.",
      pickLineHint:
        "Proszę otworzyć operacje bankowe i wybrać jedną nierozliczoną.",
      noAccountsHint:
        "Najpierw proszę skonfigurować księgowość lub dodać w niej rachunek bankowy. Potem można zaimportować wyciąg.",
      noCandidatesHint: "Proszę sprawdzić rachunek, walutę i kwotę zapisu.",
    },
    workList: {
      confirmOne:
        "Proszę sprawdzić operację i proponowane przypisanie. Jeśli zapis już istnieje, operacja zostanie z nim powiązana.",
      confirmSummary:
        "Każda zaznaczona operacja zostanie powiązana z pokazaną pozycją. To, co już zaksięgowano, nie zostanie zaksięgowane drugi raz. Tam, gdzie coś się nie zgadza, proszę usunąć zaznaczenie. Zaraz potem można to cofnąć.",
    },
    adjustment: {
      followupHint:
        "Proszę sprawdzić tymczasowy szkic faktury albo usunąć potwierdzone przypisanie.",
      settingsHint:
        "Zasady, według których operacja bankowa i faktura są uznawane za tę samą płatność.",
      invalidSettings:
        "Proszę sprawdzić parę walut, limity i aktywne konta tej firmy.",
      unavailable:
        "Nie udało się zaksięgować wyrównania. Proszę sprawdzić datę, otwarty okres księgowy i konta.",
      otherCurrencyHint:
        "Potrzebne tylko przy płaceniu faktur w walucie innej niż waluta rachunku.",
    },
    statement: {
      textColumnHint:
        "Proszę wybrać kolumnę z nazwą płatnika lub tytułem przelewu. Bez niej nie da się przypisać płatności do faktur.",
      dropHint:
        "Wystarczy przeciągnąć tutaj wyciąg z banku: CSV, CAMT.053, MT940 lub PDF. Format zostanie rozpoznany automatycznie.",
    },
    balances: {
      differenceHint:
        "Różnica to saldo bankowe pomniejszone o saldo księgi głównej. Jeśli nie zgadza się już saldo początkowe, proszę sprawdzić wcześniejsze zapisy.",
    },
    check: {
      balanceDetails:
        "Proszę sprawdzić datę i walutę na wyciągu. Kontrola sald wymaga pełnych dni księgowania.",
      balanceMismatch:
        "Saldo początkowe razem z zaksięgowanymi operacjami nie daje salda końcowego. Proszę sprawdzić, czy w porównaniu z oryginałem wyciągu żadnych wierszy nie brakuje ani się nie powtarza.",
      journalMatch:
        "Proszę wybrać nierozliczony zapis z tym samym rachunkiem bankowym, kwotą i walutą.",
      splitTargetInvalid:
        "Proszę sprawdzić, czy wszystkie faktury sprzedaży, faktury zakupu i konta należą do tej firmy i zgadzają się z kierunkiem płatności.",
    },
    autoMatch: {
      undoChanged:
        "Jedna z tych operacji została w międzyczasie zmieniona. Niczego nie cofnięto. Proszę ją otworzyć i tam usunąć przypisanie.",
      description:
        "Te operacje jednoznacznie pasują do faktury sprzedaży, faktury zakupu lub zapisu. Po sprawdzeniu listy można przyjąć wszystkie naraz.",
    },
    split: {
      description:
        "Jedna płatność za kilka faktur? Wystarczy wpisać, która część czego dotyczy.",
      missing: {
        target: "W każdym wierszu proszę wybrać, czego dotyczy płatność.",
        amount: "W każdym wierszu proszę wpisać kwotę.",
      },
    },
    list: {
      description:
        "Przegląd zaimportowanych operacji bankowych i ich uzgadnianie z zapisami.",
    },
    reconcile: {
      splitWhy:
        "Tego nie da się przypisać w jednym kroku. Przy podziale to dopasowanie jest już wpisane, wystarczy dodać resztę.",
      noSuggestionHint:
        "W księgach nie ma jeszcze pasującego zapisu. Czego dotyczyła ta operacja?",
      chooseCategory:
        "Proszę wybrać, czego dotyczyła płatność. Potem można ją zaksięgować.",
      suggestedCategory:
        "Tytuł płatności pasuje do tej kategorii. Można ją zmienić.",
    },
  },
  "finance/payroll-import": {
    list: {
      description:
        "Tu można wczytać plik od biura rachunkowego, sprawdzić koszty każdej osoby i zobaczyć kwoty do przelewów.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Informacje o Państwa pracy i koncie. Najnowsze nieprzeczytane są na górze.",
      },
    },
  },
  "tax/vat-return": {
    description:
      "Tu widać przewidywaną kwotę do zapłaty i można zebrać liczby dla biura rachunkowego.",
    workflow: {
      draft: "Projekt · proszę sprawdzić przed zapłatą",
      adviser: "Dla biura rachunkowego",
      file: "Pobierz tabelę dla biura rachunkowego",
      scope:
        "Tu widać dokumenty zapisane w tym okresie. Przy niektórych zakupach podatek liczy się osobno. Pominięte kwoty są oznaczone.",
      excludedNotice:
        "W projekcie brakuje podatku w kwocie {{amount}}. Proszę przejrzeć oznaczone dokumenty.",
    },
    enums: {
      vatXmlValidation: {
        portalUpload:
          "Proszę pobrać plik, zalogować się do Mein ELSTER, otworzyć zaliczkową deklarację VAT (Umsatzsteuer-Voranmeldung) i wybrać „Formulardaten hochladen”. Portal wypełni pola i je sprawdzi. Po porównaniu liczb deklarację wysyła się w portalu. Wcześniej nie jest ona złożona.",
      },
    },
    dueByFormat: {
      GENERIC_VAT: "Termin złożenia deklaracji poda urząd skarbowy.",
    },
    headline: {
      outputVatHint:
        "Podatek z Państwa faktur oraz podatek, który przy niektórych zakupach Państwo sami są winni",
      inputVatHint: "Kwota, którą można odliczyć od podatku należnego",
    },
    disclaimer:
      "Proszę sprawdzić kwoty. Deklarację składa się przez portal podatkowy albo przekazuje do biura rachunkowego.",
  },
  "contact/tickets": {
    list: {
      description:
        "Państwa pytania, uwagi i życzenia, każde ze statusem i ostatnią odpowiedzią.",
    },
    widget: { waitingForYou: "Czeka na Państwa odpowiedź" },
    email: {
      reply: {
        title: "Odpowiedź na Państwa zapytanie ({{ticketRef}})",
        notice: "Odpowiedzieliśmy na Państwa zapytanie.",
        answerHint:
          "Jeszcze jakieś pytania? Można odpisać na tę wiadomość albo odpowiedzieć na stronie zgłoszenia. Numer {{ticketRef}} jest w temacie, dzięki temu odpowiedź trafi we właściwe miejsce.",
      },
    },
  },
  "payment/invoice/[invoiceId]/public-view": {
    get: { success: { description: "Szczegóły faktury" } },
    token: { description: "Kod dostępu z wiadomości z fakturą" },
    widget: {
      noLongerValidHint:
        "Nadawca anulował tę fakturę. Prosimy jej nie opłacać. W razie pytań prosimy o kontakt z firmą, która ją przysłała.",
    },
  },
  "payment/invoice/[invoiceId]/send": {
    delivery: {
      emailText:
        "Firma {{company}} wystawiła fakturę {{number}}. Można ją otworzyć tutaj:\n{{url}}",
    },
  },
  "payment/invoice/reminders": {
    email: {
      intro: {
        stage_3:
          "z faktury {{invoiceNumber}} wystawionej przez {{companyName}} (termin płatności {{dueDate}}) nadal pozostaje do zapłaty {{amount}}. Prosimy o przelanie tej kwoty albo o kontakt w razie pytań.",
      },
      alreadyPaidNote: "Jeśli płatność została już zrobiona, dziękujemy!",
    },
  },
  "payment/document-delivery": {
    deliver: {
      bodyIntro: "W załączniku przesyłamy {{document}} w formacie PDF.",
    },
  },
  hr: {
    requestRefuse: {
      widget: {
        consequence:
          "Ta osoba zobaczy Państwa wiadomość i będzie mogła złożyć wniosek o te dni ponownie.",
      },
    },
    requestList: {
      description: "Kto ma wolne i które wnioski czekają na Państwa zgodę.",
    },
    fields: {
      workWeek: {
        description:
          "Zwykłe dni pracy. Jeśli żaden nie będzie zaznaczony, liczą się tylko zmiany wpisane pojedynczo.",
      },
      extraWorkDays: {
        description: "Dni pracy niezgodne ze zwykłym planem tygodniowym.",
      },
      daysOff: {
        description: "Dni wolne, także święta, w które się nie pracuje.",
      },
      employeeNumber: {
        description:
          "Wewnętrzny numer pracownika. W jednej firmie się nie powtarza.",
      },
      employmentType: {
        description: "Zgodnie z tym, co zapisano w umowie.",
      },
      country: {
        description: "Kraj, w którym ta osoba pracuje.",
      },
      createDimension: {
        description:
          "Tworzy w księgowości odpowiednie miejsce powstawania kosztów, na którym można księgować koszty i wydatki.",
      },
      allocationAmount: {
        description:
          "Liczba dni lub godzin. Wartość z minusem koryguje wcześniejszy wpis.",
      },
      requestEmployee: {
        description: "Osoba, która ma mieć wolne.",
      },
      scope: {
        description:
          "Wszystkie wnioski, własne albo te, które czekają na Państwa.",
      },
    },
    figures: {
      ownTeamOnly: "Tylko Państwo i osoby, którymi Państwo kierują.",
    },
    employeeCreate: {
      description:
        "Wystarczy imię i nazwisko, pierwszy dzień pracy i liczba godzin w tygodniu.",
    },
    employeeUpdate: {
      description:
        "Tu można zmienić dane dotyczące pracy, logowania i dane poufne.",
    },
    departmentCreate: {
      description: "Nowy dział, w razie potrzeby wewnątrz innego.",
      success: {
        description: "Można już przypisać do niego pracowników.",
      },
    },
    typeCreate: {
      description:
        "Nowy powód nieobecności, np. szkolenie lub urlop rodzicielski.",
    },
    typeList: {
      description:
        "Jakie nieobecności przewiduje Państwa firma i na jakich zasadach.",
    },
    requestCreate: {
      description: "Proszę wpisać, kiedy ta osoba ma wolne i dlaczego.",
    },
    balance: {
      search: "Szukaj po nazwisku",
    },
    workflow: {
      recordedMessage:
        "Nieobecność jest zatwierdzona. Nic więcej nie trzeba robić.",
      employeeReady:
        "{{name}} widnieje już na liście pracowników. Można teraz wpisać dni wolne tej osoby.",
    },
    widget: {
      emptyEmployeesHint:
        "Proszę dodać osoby, które dla Państwa pracują, w razie potrzeby z dostępem do aplikacji.",
      emptyDepartmentsHint: "Działy pozwalają grupować pracowników i koszty.",
      emptyAllocationsHint:
        "Proszę ustalić, ile czasu wolnego przysługuje danej osobie w roku.",
      nothingToApprove: "Nic nie czeka na Państwa akceptację",
    },
    holidays: {
      regionUnknown:
        "Święta obowiązujące w Państwa regionie liczą się dopiero, gdy region jest podany w adresie firmy.",
      national:
        "Znane są tylko święta ogólnokrajowe. Regionalne proszę wpisać w planie pracy jako dni wolne.",
      missing:
        "Dla tego kraju nie ma kalendarza świąt. Święta proszę wpisać w planie pracy jako dni wolne.",
    },
    team: {
      description:
        "Wystarczy wybrać dzień, aby zobaczyć, kto jest, a kogo nie ma.",
      day: {
        description: "Dzień do sprawdzenia. Bez wyboru: dzisiaj.",
      },
    },
  },
  inventory: {
    stockList: {
      get: {
        description: "Co gdzie leży i czego zaczyna brakować.",
        response: {
          warehouseName: "Miejsce składowania",
        },
        widget: {
          defaultLowStockRule: "Stan minimalny: {{threshold}}",
          reorderPointRule: "Stan minimalny: {{threshold}}",
          valueMissing:
            "Po wpisaniu ceny zakupu za sztukę pojawi się tu wartość Państwa zapasów.",
          emptyHint:
            "Po zaksięgowaniu przyjęcia towaru pojawi się tu stan magazynu.",
        },
      },
    },
    warehouseCreate: {
      post: {
        code: {
          description:
            "Jeśli skrót ma zostać nadany automatycznie, pole zostaje puste.",
        },
      },
    },
    warehouseList: {
      get: {
        widget: {
          subtitle:
            "Tu są Państwa zapasy. Po otwarciu magazynu widać stan i wartość.",
          emptyHint:
            "Proszę utworzyć pierwszy magazyn, aby zarządzać zapasami.",
        },
        search: {
          empty: "Żaden magazyn nie pasuje do wyszukiwania.",
        },
      },
    },
    warehouseGet: {
      get: {
        widget: {
          select: "Wybierz magazyn",
        },
      },
    },
    valuation: {
      quantityOnly:
        "Ilość jest zapisana. Bez ceny zakupu wartość w księgach się nie zmienia.",
      booked: "Wartość towaru jest też w księgach",
      notBooked: "Ilość jest zapisana. Wartość nie trafiła jeszcze do ksiąg.",
      fields: {
        counterAccountId: {
          description:
            "Jeśli zakup lub stratę chcą Państwo zaksięgować jak zwykle, pole zostaje puste.",
        },
      },
    },
    stockReceive: {
      post: {
        description:
          "Proszę wpisać, ile towaru przyszło. Jeśli cena zakupu jest znana, można ją dodać.",
        unitCost: {
          description: "Cenę można znaleźć na fakturze od dostawcy.",
        },
      },
    },
    breakage: {
      quantityError: "Proszę wpisać ilość większą od 0, która jest na stanie.",
    },
    transferCreate: {
      post: {
        widget: {
          pickSource: "Po wybraniu magazynu źródłowego widać jego stan.",
          itemsRequired:
            "Proszę wpisać ilość przynajmniej dla jednego produktu.",
        },
      },
    },
    transferList: {
      get: {
        widget: {
          emptyHint:
            "Aby przenieść towar z jednego magazynu do drugiego, proszę utworzyć przesunięcie.",
        },
      },
    },
    transferGet: {
      get: {
        widget: {
          noItemsHint:
            "Produkty do przeniesienia dodaje się przy tworzeniu przesunięcia. Bez pozycji nie można go wysłać.",
          select: "Wybierz przesunięcie",
        },
      },
    },
  },
  "inventory/replenishment": {
    order: {
      description:
        "Powstanie po jednym szkicu zamówienia dla każdego dostawcy i magazynu.",
      consequence:
        "Na razie nic nie zostanie wysłane. Szkic można sprawdzić i wysłać w zakupach.",
    },
    fields: {
      companyId: {
        description: "Firma, dla której domawiany jest towar.",
      },
    },
    reorderRuleList: {
      widget: {
        empty:
          "Nie ma jeszcze stanów minimalnych. Po dodaniu pierwszego program będzie wiedział, kiedy domówić towar.",
      },
    },
    reorderRuleSet: {
      description: "Stan minimalny i zamawiana ilość produktu w magazynie.",
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextLines: "Proszę wpisać, co Państwo oferują i w jakiej cenie.",
      nextSend:
        "Oferta jest zapisana. Można ją wysłać e-mailem albo odnotować, że została już wysłana.",
      nextAcceptDraft:
        "Oferta jest zapisana. Jeśli klient już się zgodził, można teraz utworzyć zamówienie.",
      nextAccept:
        "Wysyłka jest odnotowana. Gdy klient się zgodzi, można utworzyć zamówienie.",
    },
  },
  "payment/estimate/[estimateId]/send": {
    post: {
      description:
        "Wysyłka oferty do klienta e-mailem albo odnotowanie, że została już wysłana.",
      form: {
        description:
          "Wysyłka oferty do klienta e-mailem albo odnotowanie, że została już wysłana.",
      },
    },
    share: {
      emailFailed:
        "Oferta jest oznaczona jako wysłana, ale e-mail nie został wysłany. Proszę skopiować link i przesłać go samodzielnie.",
      noEmail:
        "Nie wysłano żadnego e-maila. Jeśli klient ma odpowiedzieć online, proszę skopiować link.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    get: {
      response: {
        remainingCredit: "Kwota, którą można jeszcze skorygować",
      },
    },
    widget: {
      cancelledSummary: "Klient nie musi już płacić tej faktury.",
      draftNext:
        "To jeszcze szkic. Proszę wystawić fakturę i w razie potrzeby od razu wysłać ją klientowi.",
      customerStillOwes:
        "Z innych faktur ten klient ma Państwu jeszcze do zapłaty {{amount}}.",
    },
  },
  sales: {
    fields: {
      dueDate: {
        description:
          "Puste pole oznacza termin płatności ustalony w zamówieniu.",
      },
      returnWarehouseId: {
        description:
          "Jeśli pole zostanie puste, towar wróci do magazynu, z którego wyszedł.",
      },
      partnerId: {
        description: "Klient wybrany z Państwa kontaktów.",
      },
      deliveryPartnerId: {
        description:
          "Inny adres dostawy klienta. Puste pole oznacza adres klienta.",
      },
      currency: {
        description: "Waluta cen i faktur. Puste pole oznacza walutę firmy.",
      },
      paymentTermsDays: {
        description:
          "Liczba dni na zapłatę faktur. Puste pole oznacza termin płatności przypisany do klienta.",
      },
      unitPrice: {
        description:
          "Cena netto za jednostkę przed rabatem. Jeśli ma obowiązywać cena z cennika klienta, po wybraniu artykułu pole zostaje puste.",
      },
    },
    orderInvoice: {
      success: {
        description: "Po otwarciu faktury można sprawdzić szkic i go wysłać.",
      },
      widget: {
        downPaymentHint:
          "Proszę wpisać procent albo stałą kwotę netto. Podatek zostanie doliczony według stawek z zamówienia.",
      },
      description:
        "Szkic faktury na dostarczone ilości, zaliczkę albo wybrane ilości. Zaliczki są rozliczane w fakturze końcowej.",
    },
    orderGet: {
      widget: {
        nextInvoice:
          "Zamówienie jest zrealizowane. Można już wystawić fakturę.",
        nextPayment: "Klient ma Państwu jeszcze do zapłaty {{amount}}.",
        nextConfirm:
          "Proszę potwierdzić zamówienie. Potem można dostarczać i fakturować.",
        nextAddLine: "Proszę dodać pierwszą pozycję.",
        noLines:
          "Nie ma jeszcze pozycji. Proszę dodać pierwszy artykuł lub usługę.",
      },
    },
    orderCreate: {
      description:
        "Wszystko, co zamówił klient, z cenami, rabatami i VAT. Zamówienie pozostaje szkicem do czasu potwierdzenia.",
    },
    orderList: {
      description:
        "Przegląd zamówień według klienta, stanu dostawy i stanu fakturowania.",
    },
    orderUpdate: {
      description:
        "Zmiana klienta, terminów, warunków lub notatek w szkicu zamówienia.",
      success: {
        description: "Zmiany są zapisane.",
      },
    },
    orderLineAdd: {
      description: "Dodawanie artykułu lub usługi do szkicu zamówienia.",
    },
    orderLineRemove: {
      description: "Usuwanie pozycji ze szkicu zamówienia.",
    },
    orderConfirm: {
      description:
        "Potwierdzenie szkicu zamówienia. Pozycje zostaną zablokowane, a zamówienie będzie można dostarczać i fakturować.",
      success: {
        description: "Zamówienie można już dostarczać i fakturować.",
      },
      widget: {
        consequence:
          "Od tej chwili pozycje i ceny są ustalone. Można dostarczać i fakturować.",
      },
    },
    orderReturn: {
      description:
        "Przyjęcie zwrotu dostarczonego towaru. Towar wraca do magazynu, a klient dostaje fakturę korygującą lub wymianę.",
      widget: {
        nothingOpen:
          "Klient nie ma z tego zamówienia towaru, który można przyjąć z powrotem.",
        consequenceReplace:
          "Towar wraca do magazynu. W zamówieniu znów czeka na dostawę, więc można wysłać towar na wymianę.",
      },
    },
  },
  projects: {
    fields: {
      scope: {
        description: "Wpisy wszystkich pracowników albo tylko własne.",
      },
      entryDescription: {
        description:
          "Przy grupowaniu według zadań wpisy bez zadania pojawią się na fakturze z opisem wykonanej pracy.",
      },
      taxRate: {
        description:
          "Stawka podatku w procentach, np. 23 dla 23%. Puste pole oznacza domyślną stawkę Państwa firmy.",
      },
      tags: {
        description: "Dzięki tagom łatwiej znaleźć podobne zadania.",
      },
      agent: {
        description:
          "Nazwa asystenta AI, który zmienia zadanie. Jeśli to Państwo wprowadzają zmianę, pole zostaje puste.",
      },
      entryEmployee: {
        description:
          "Osoba, która wykonała pracę. Przy własnym czasie pracy wystarczy zostawić „Ja”.",
      },
    },
    projectList: {
      description:
        "Przy każdym projekcie: kto nim kieruje, ile godzin zaplanowano i zapisano oraz jaka kwota czeka na fakturę.",
    },
    projectGet: {
      description:
        "Otwarte zadania, godziny zaplanowane i zapisane oraz kwoty czekające na fakturę. Przy odpowiednich uprawnieniach widać też przychody pomniejszone o koszty.",
    },
    projectInvoice: {
      description:
        "Szkic faktury dla klienta na podstawie godzin z projektu albo stałej ceny.",
      success: {
        description:
          "Szkic jest zapisany. Po otwarciu można sprawdzić kwoty i pozycje. Godziny pozostają w tym szkicu do czasu wystawienia lub anulowania faktury.",
      },
      widget: {
        sample:
          "Widać tylko początek listy. Liczba pokazanych wpisów: {{entries}}. Suma obejmuje wszystkie wpisy do zafakturowania z tego okresu.",
        previewError:
          "Nie udało się wczytać godzin. Proszę ponownie otworzyć formularz.",
        hoursHint:
          "Do szkicu trafiają tylko otwarte godziny do zafakturowania. Jeśli któraś data zostanie pusta, okres z tej strony nie ma granicy.",
      },
    },
    taskMove: {
      description:
        "Zmiana etapu zadania. Przy zakończeniu zadania zapisywany jest czas.",
    },
    taskList: {
      description:
        "Zadania według etapu w przeglądzie zadań, według terminu w kalendarzu albo tylko własne.",
    },
    timesheetList: {
      description:
        "Zapisane godziny według projektu i pracownika: z tego tygodnia, własne albo te, które czekają na fakturę.",
    },
    widget: {
      commentPlaceholder: "Proszę napisać komentarz. Wysyła go Ctrl i Enter.",
      minutesHelp: "Liczba przepracowanych minut, na przykład 45.",
      taskAdded: "Dodano „{{title}}”. Można od razu wpisać następne zadanie.",
      emptyProjectsHint:
        "Po założeniu projektu dla klienta można planować zadania i zapisywać godziny.",
      emptyTasksHint:
        "Proszę nazwać pierwsze zadanie. Osobny termin można ustawić w dodatkowych danych.",
    },
    projectCreate: {
      description:
        "Wystarczy nazwać projekt. Jeśli termin jest znany, można go od razu wpisać.",
      success: {
        description: "Można już dodawać zadania do tego projektu.",
      },
    },
    projectUpdate: {
      description:
        "Zmiana klienta, kierownika projektu, cen, planowanych godzin lub terminów.",
    },
    projectArchive: {
      widget: {
        consequence:
          "W zamkniętym projekcie nikt nie może już zapisywać godzin. Można go otworzyć ponownie, zmieniając status.",
      },
    },
    taskComment: {
      description:
        "Dodaje komentarz do historii zadania. Po wskazaniu etapu zadanie zostanie od razu przeniesione.",
    },
    taskCreate: {
      success: {
        description:
          "Można otworzyć zadanie albo dodać następne z poziomu listy.",
      },
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "Szkic jest zapisany. Proszę przekazać zamówienie dostawcy, a potem odnotować wysłanie.",
      supplierAccepted:
        "Potwierdzenie od dostawcy jest zapisane. Gdy towar dotrze, proszę wpisać dostawę.",
      sentRecorded:
        "Zamówienie jest oznaczone jako wysłane. Gdy towar dotrze, proszę wpisać dostawę.",
      quantityTooHigh: "Proszę wpisać ilość od 0 do {{maximum}}.",
      quantityPrecision: "Proszę wpisać najwyżej cztery cyfry po przecinku.",
    },
    bankCounterpartyNames: {
      description:
        "Nazwy, pod którymi ten dostawca występuje na wyciągach bankowych. Operacja z jedną z nich należy do tego dostawcy.",
    },
    defaultTaxRate: {
      description:
        "VAT, który dostawca wykazuje na fakturach i który jest już zawarty w Państwa płatności. Jeśli go nie nalicza, pole zostaje puste.",
    },
    vendorCreate: {
      post: {
        description: "Dodawanie nowego dostawcy Państwa firmy.",
      },
      partnerId: {
        nameRequired: "Proszę wpisać nazwę dostawcy albo wybrać kontakt.",
      },
    },
    vendorList: {
      get: {
        widget: {
          subtitle: "U kogo Państwo kupują, za ile i kiedy ostatnio.",
          emptyHint:
            "Proszę dodać firmy, u których Państwo kupują. Potem w zamówieniach i fakturach zakupu wystarczy wybrać je po nazwie.",
        },
      },
    },
    vendorDeactivate: {
      post: {
        widget: {
          reactivateHint:
            "Aby znów zamawiać, proszę otworzyć dostawcę, wybrać „Edytuj dostawcę” i ustawić go jako aktywnego.",
        },
      },
    },
    orderCreate: {
      post: {
        widget: {
          subtitle:
            "U kogo, co i dokąd. Do chwili wysłania zamówienie pozostaje szkicem.",
        },
      },
    },
    orderUpdate: {
      patch: {
        description: "Zmiana danych i pozycji w szkicu zamówienia.",
        widget: {
          lockedMessage:
            "To zamówienie zostało już wysłane. Aby zmienić dostawcę, walutę lub dostawę, proszę je anulować i utworzyć nowe.",
        },
      },
    },
    orderSend: {
      post: {
        widget: {
          consequence:
            "Zamówienie można złożyć u dostawcy e-mailem albo w dotychczasowy sposób. Po jego złożeniu proszę to tutaj odnotować.",
          noLines: "Przed wysłaniem proszę dodać przynajmniej jedną pozycję.",
        },
        success: {
          description: "Gdy towar dotrze, proszę wpisać dostawę.",
        },
      },
    },
    orderConfirm: {
      post: {
        widget: {
          consequence:
            "Tu odnotowuje się, że dostawca przyjął zamówienie. Gdy towar dotrze, można wpisać dostawę.",
        },
        success: {
          description:
            "Potwierdzenie jest zapisane. Gdy towar dotrze, proszę wpisać dostawę.",
        },
      },
    },
    orderLineRemove: {
      post: {
        widget: {
          unavailable:
            "Proszę ponownie otworzyć szkic zamówienia i wybrać pozycję do usunięcia.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Sprawdzono w programie",
        usedTools_other: "Sprawdzono w programie",
        usedToolsIn_one: "Sprawdzono w programie",
        usedToolsIn_other: "Sprawdzono w programie",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Gotowe" } } },
    formErrors: {
      email: email.invalid,
      confirm: "Proszę zaznaczyć to pole.",
      date: "Taka data nie istnieje albo jest niepełna. Proszę wpisać ją tak: {{example}}.",
    },
  },
  "vibe/ui/locale-picker": {
    description:
      "Wybór języka oraz kraju, od którego zależą podatki i faktury.",
    regionHint: "Pokazuje to, co obowiązuje w Państwa kraju.",
    noResults: "Nie znaleziono kraju. Proszę spróbować innej nazwy.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "Co klient powinien wiedzieć" },
      purchasePrice: {
        description:
          "Cena, którą płacą Państwo za jednostkę, bez VAT. Na jej podstawie szacujemy w rankingu brakujące koszty zakupu.",
        invalid: "Proszę wpisać poprawną cenę zakupu, od zera w górę.",
      },
      sku: {
        description: "Państwa własny numer produktu",
      },
      categoryId: {
        description: "Grupuje produkty na listach",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      nameError: "Proszę nadać każdemu rozmiarowi inną nazwę.",
      priceError: "Proszę wpisać cenę od 0 w górę.",
      saved:
        "Rozmiary są zapisane, każdy z własną ceną sprzedaży. Liczba rozmiarów: {{count}}. Teraz można wpisać stan każdego z nich.",
    },
    opening: {
      warehouseError:
        "Stan początkowy wymaga aktywnego magazynu w Państwa firmie.",
      quantityError:
        "Proszę wpisać ilość od 0, z najwyżej czterema cyframi po przecinku.",
    },
    post: {
      description: "Dodawanie produktu lub usługi do katalogu.",
      sku: {
        description: "Państwa własny numer produktu",
      },
      type: {
        label: "Co Państwo sprzedają?",
      },
      currency: {
        description: "Waluta, w której podana jest cena",
      },
      categoryId: {
        description: "Grupuje produkty na listach",
      },
      success: {
        description: "Produkt jest już w katalogu.",
      },
    },
  },
  "products/catalog/list": {
    sales: {
      description:
        "Widać tu, na którym produkcie po odjęciu kosztu zakupu zarabiają Państwo najwięcej.",
    },
    get: {
      description:
        "Wszystkie produkty z katalogu, według grupy, typu lub statusu.",
      success: {
        description: "Poniżej są produkty z Państwa katalogu.",
      },
      widget: {
        emptyMessage:
          "Tu są produkty i usługi, które Państwo sprzedają. Faktury, kasa i zakupy pobierają stąd cenę, jednostkę i stawkę podatku.",
      },
    },
  },
  "payment/invoice/[invoiceId]/record-payment": {
    post: {
      description: "Proszę wpisać, ile pieniędzy wpłynęło za tę fakturę.",
    },
    amount: {
      description: "Przy częściowej wpłacie tylko otrzymana kwota.",
    },
    receiptKey: {
      description:
        "Dla tej samej płatności proszę użyć tego samego klucza, a dla kolejnej nowego.",
    },
    accountNodeId: {
      description: "Rachunek bankowy lub kasa, do której wpłynęła płatność.",
    },
    widget: {
      defaultAccount:
        "Jeśli nic nie zostanie tu wybrane, wpłata trafi na konto „{{name}}”.",
      notOpenMessage:
        "Płatności można zapisywać tylko do wystawionych i nieopłaconych faktur. Proszę najpierw wystawić fakturę albo otworzyć właściwą.",
    },
    overpaymentAsAdvance: {
      description:
        "Nadwyżka ponad kwotę do zapłaty zostanie zaksięgowana jako otrzymana zaliczka. Można ją rozliczyć z następną fakturą tego klienta.",
    },
    paymentAmount: {
      description:
        "Kwota, która wpłynęła na Państwa konto w walucie płatności.",
    },
  },
  "payment/bill/[billId]/pay": {
    post: {
      widget: {
        fxHint:
          "To pole wypełnia się tylko wtedy, gdy zapłacono w innej walucie niż waluta faktury.",
      },
    },
    reference: {
      description:
        "Tytuł przelewu. Trafia do zapisu księgowego, dzięki czemu łatwo odszukać płatność.",
    },
    paymentCurrency: {
      description:
        "Waluta płatności, jeśli była inna niż na fakturze. Puste pole oznacza walutę faktury.",
    },
    paymentAmount: {
      description: "Kwota pobrana z Państwa konta w walucie płatności.",
    },
    requestKey: {
      description:
        "Przy powtórzeniu żądania proszę użyć tego samego klucza, a zostanie zaksięgowane tylko raz. Dla następnego księgowania proszę użyć nowego klucza.",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "Płatność jest zapisana. Jeśli dostawca przysłał fakturę korygującą, można ją tutaj dodać.",
      supplierOwedTotal:
        "Łącznie do zapłaty temu dostawcy pozostaje {{amount}}.",
      draftNext:
        "Szkic jest zapisany. Proszę porównać go z fakturą i zatwierdzić.",
      existingBooking: {
        choose:
          "Pasuje kilka zaksięgowanych płatności bankowych, najbliższa z dnia {{date}} ({{amount}}). Właściwą można wybrać przy zatwierdzaniu.",
      },
      lineReviewRequired:
        "Suma pozycji różni się od zapisanej kwoty faktury. Przed edycją lub zatwierdzeniem proszę sprawdzić oryginał dokumentu.",
      taxPending:
        "Kwota podatku od dostawcy nie jest jeszcze wyjaśniona. Proszę potwierdzić ją na podstawie dokumentu, zanim faktura zostanie oznaczona jako otrzymana lub zaksięgowana.",
      bankDocumentTaxReview:
        "Dokument od dostawcy powiązano dopiero po zaksięgowaniu. Proszę sprawdzić, czy potrzebne jest przeksięgowanie podatkowe lub księgowe. Pierwotny zapis pozostaje.",
      reverseCharge: "VAT, który Państwo sami odprowadzają",
    },
  },
  "payment/bill/list": {
    duplicates: {
      chooseCompany: "Proszę wybrać firmę, aby sprawdzić jej faktury zakupu.",
    },
    widget: {
      empty: {
        hint: "Fakturę warto zapisać, gdy tylko przyjdzie od dostawcy.",
      },
    },
  },
  "payment/invoice/list": {
    widget: {
      noInvoicesHint: "Proszę wystawić pierwszą fakturę.",
    },
  },
  "vibe/unified-ui/templates/control-panel": {
    noRecordsHint:
      "Proszę usunąć któreś z kryteriów albo poszukać czegoś innego.",
    nothingInViewHint: "Być może szukana rzecz jest w innym widoku.",
  },
} satisfies OwnScopeTexts<SharedScopes>;
