import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Zadziałała reguła antyfraudowa",
    flagged: "Zgłoszono płatność",
    manyMethods: "Próby różnymi metodami płatności",
    refunded: "Płatność zwrócona",
    disputed: "Reklamacja kartowa",
    held: "Zarezerwowana płatność bez decyzji",
  },
  flaggedBy: {
    issuer: "Bank wydający kartę",
    resolutionCenter: "Klient w Resolution Center na Whop",
  },
  trigger: {
    manual: "Zwrot uruchomił administrator.",
    blockedCard:
      "Karta należy do konta z zablokowanymi płatnościami kartą, więc aplikacja zwróciła pieniądze.",
    riskRule: "Zwrot uruchomiła reguła antyfraudowa.",
    flagged:
      "Bank albo klient zgłosił płatność z tego konta, więc aplikacja zwróciła pieniądze.",
    issuerAlert:
      "Bank ostrzegł przed oszustwem, a operator płatności zwrócił pieniądze.",
    provider: "Operator płatności sam zwrócił pieniądze.",
    admin: "Zwrotu dokonał administrator.",
    duplicate:
      "Klient zapłacił dwa razy przy zmianie karty, więc aplikacja zwróciła jedną płatność.",
    standard: "Zwrot zgłosił operator płatności.",
  },
  deleted: "usunięte konto",
  noAmount: "nieznana kwota",
  noDeadline: "nie podano terminu",
  steps: {
    dossier: {
      title: "Obejrzyj wszystkie próby płatności kartą na tym koncie",
      effect:
        "Pokazuje karty, nazwiska, adresy i powiązane konta. Niczego nie zmienia.",
      link: "Otwórz płatności konta",
    },
    refund: {
      title: "Zwróć {{amount}}",
      effect:
        "Wybierz to, jeśli próby poniżej nie wyglądają na jedną prawdziwą osobę. Pieniądze wracają na kartę, abonament się kończy, niewykorzystane kredyty przepadają, płatności kartą zostają zablokowane, a klient dostaje maila. Tego nie da się cofnąć.",
      link: "Otwórz zwrot",
    },
    keep: {
      title: "Zatrzymaj pieniądze",
      effect:
        "Wybierz to, jeśli wygląda to na prawdziwą osobę. Zamyka sprawę i niczego więcej nie zmienia.",
      link: "Zamknij sprawę",
      note: "Sprawdzone: prawdziwa osoba, płatności zostają.",
    },
    block: {
      undoReason: "Sprawdzone: to jedna prawdziwa osoba.",
      title: "Zablokuj płatności kartą na tym koncie",
      effect:
        "Wybierz to, jeśli próby poniżej wyglądają na kradzione karty. Konto zachowuje kredyty i nadal może płacić kryptowalutą.",
      link: "Otwórz blokadę",
      reason:
        "Kilka metod płatności w kilka minut, wygląda na kradzione karty.",
    },
    sweep: {
      title: "Rozstrzygnij zarezerwowaną płatność teraz",
      effect:
        "Sprawdza jeszcze raz wszystkie zarezerwowane płatności, a potem je pobiera albo zwalnia. Pobraną płatność można później zwrócić.",
      link: "Otwórz sprawdzanie",
    },
    dispute: {
      title: "Odpowiedz na reklamację do: {{deadline}}",
      effect:
        "Pokazuje reklamację, jej powód i nasze dowody. Samej odpowiedzi udziela się u operatora płatności.",
      link: "Otwórz reklamację",
    },
    told: {
      title: "Sprawdź, czy klient dostał maila",
      effect:
        "Pokazuje maile wysłane na {{email}}. Jeśli żaden nie dotyczy zwrotu, napisz do klienta. Drugi mail nie zaszkodzi.",
      link: "Otwórz wysłane maile",
      close: "Zamknij sprawę, gdy klient już wie",
      closeEffect: "Zamyka tę sprawę i nie zmienia niczego innego.",
      closeNote: "Klient wie o zwrocie.",
    },
  },
  figures: {
    attempts: "Próby płatności kartą",
    amount: "Kwota",
    paid: "Zapłacone dotąd z tego konta",
    score: "Ocena ryzyka",
    fee: "Opłata, która zostaje u operatora",
    told: "Klient poinformowany",
    yes: "tak",
    no: "nie",
    deadline: "Odpowiedź do",
    account: "Konto",
    payments: "Płatności",
  },
  cases: {
    decided: {
      subject: "Załatwione: konto {{account}}",
      summary: "W sprawie konta {{account}} nie ma już nic do rozstrzygnięcia.",
    },
    fraudRule: {
      subject:
        "Zdecyduj o {{amount}}: reguła antyfraudowa na koncie {{account}}",
      summary:
        "Reguła antyfraudowa zadziałała przy płatności kartą z konta {{account}}. Pieniądze są jeszcze u nas. Zatrzymać czy zwrócić?",
      ifNothing:
        "Zatrzymujemy pieniądze. Jeśli właściciel karty zgłosi płatność, bank je odbierze i doliczy nam opłatę.",
    },
    flagged: {
      subject: "Zdecyduj o {{amount}}: zgłoszono konto {{account}}",
      summary:
        "{{who}}: zgłoszenie płatności z konta {{account}}. Płatności, które aplikacja zwraca sama: {{returning}}. Płatności, które czekają na ciebie: {{count}}.",
      ifNothing:
        "Zatrzymujemy pieniądze. Jeśli właściciel karty zgłosi płatność, bank je odbierze i doliczy nam opłatę.",
    },
    flaggedReturned: {
      subject: "Zgłoszono konto {{account}}, nic do rozstrzygnięcia",
      summary:
        "{{who}}: zgłoszenie płatności z konta {{account}}. Żadna inna płatność nie czeka na ciebie. Płatności, które aplikacja zwraca sama: {{returning}}.",
      ifNothing: "Nic. O każdym zwrocie przyjdzie mail.",
    },
    methodsPaid: {
      subject:
        "Zdecyduj o {{amount}}: konto {{account}} próbowało różnych metod płatności",
      summary:
        "Konto {{account}} w kilka minut próbowało różnych metod płatności i pobrano {{amount}}. Zatrzymać czy zwrócić?",
      ifNothing:
        "Zatrzymujemy pieniądze. Jeśli właściciel karty zgłosi płatność, bank je odbierze i doliczy nam opłatę.",
    },
    methodsUnpaid: {
      subject:
        "Konto {{account}} próbowało różnych metod płatności, nic nie pobrano",
      summary:
        "Konto {{account}} w kilka minut próbowało różnych metod płatności. Żadna próba się nie udała, więc nie ma czego zwracać.",
      ifNothing:
        "Konto może próbować dalej. Każda udana płatność kartą dostaje ocenę ryzyka. Po dobie bez nowych prób sprawa się zamyka.",
    },
    refunded: {
      subject: "{{amount}}: zwrot na konto {{account}}",
      summary:
        "{{amount}} wróciło do właściciela konta {{account}}. Nic więcej nie trzeba robić.",
      ifNothing: "Nic. Zwrot jest zapisany.",
    },
    refundedUntold: {
      subject:
        "{{amount}}: zwrot na konto {{account}}, klient może o tym nie wiedzieć",
      summary:
        "{{amount}} wróciło do właściciela konta {{account}}, ale nie mamy potwierdzenia, że klient dostał naszego maila.",
      ifNothing: "Zwrot może klienta zaskoczyć i napisze do nas.",
    },
    disputed: {
      subject: "Reklamacja kartowa na {{amount}}, konto {{account}}",
      summary:
        "Bank klienta z konta {{account}} kwestionuje {{amount}}. Odpowiedź do: {{deadline}}.",
      ifNothing:
        "Bez odpowiedzi bank zwykle przyznaje rację właścicielowi karty i pieniądze przepadają.",
    },
    disputeClosed: {
      subject: "Reklamacja na {{amount}} zamknięta, konto {{account}}",
      summary:
        "Reklamacja na {{amount}} z konta {{account}} jest zamknięta. Nie ma już na co odpowiadać.",
      ifNothing: "Nic.",
    },
    held: {
      subject: "{{amount}} zarezerwowane od {{minutes}} min, bez decyzji",
      summary:
        "Płatność kartą z konta {{account}} jest zarezerwowana, ale ani pobrana, ani zwolniona.",
      ifNothing:
        "Aplikacja sama spróbuje ponownie. Po {{hours}} godz. Whop obciąży kartę, także bez decyzji.",
    },
  },
};
