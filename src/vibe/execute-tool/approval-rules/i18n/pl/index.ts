import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zawsze najpierw pytaj",
  description:
    "Wybierz narzędzia, których AI użyje dopiero wtedy, gdy człowiek się zgodzi. Nikt nie może tego wyłączyć u siebie.",
  how: "AI pokazuje, co chce zrobić, i czeka na zgodę albo odmowę. Jeśli pracuje w tle, prośba czeka w jej czacie, a osoba dostaje powiadomienie.",
  schedules:
    "Narzędzie, które ktoś zaplanował bez AI, uruchamia się o czasie i nie pyta.",
  add: {
    title: "Dodaj inne narzędzie",
    label: "Narzędzie",
    search: "Szukaj narzędzi",
    placeholder: "Wybierz narzędzie",
  },
  list: {
    otherAsks: "{{app}}. AI pyta przed każdym uruchomieniem.",
    title: "Które narzędzia najpierw pytają?",
    hint: "Włączone narzędzie u każdego czeka na zgodę. Każda zmiana działa od razu.",
    asks: "{{tool}} zawsze najpierw pyta",
    empty: "Na liście nie ma jeszcze narzędzi",
    everyone: "Wszyscy",
    who: "Kogo pytamy przed uruchomieniem {{tool}}",
    gone: "Tego narzędzia już nie ma",
  },
  save: {
    title: "Zapisz narzędzie, które zawsze pyta",
    description:
      "Ustaw, żeby narzędzie najpierw pytało wszystkich albo wybrane role, lub zdejmij je z listy.",
    tool: "Nazwa narzędzia",
    asks: "Czy zawsze najpierw pyta",
    roles: "Kogo pyta. Puste znaczy wszystkich.",
  },
  saved: "Zapisano. Działa od następnego użycia narzędzia.",
  refused:
    "{{tool}} działa tutaj tylko za zgodą człowieka, a w tym miejscu nikt nie może odpowiedzieć. Uruchom je z czatu, tam pojawi się prośba.",
  refusedUnwatched:
    "{{tool}} wymaga zgody człowieka, a tego uruchomienia nikt nie widzi, więc nic się nie wykonało. Wywołaj je w czacie, tam pojawi się prośba. Dla harmonogramu lub pracy w tle człowiek może pozwolić na to wcześniej, wpisując je wśród dozwolonych narzędzi. AI nie może dać tej zgody.",
  unread:
    "Nie udało się odczytać listy narzędzi, które zawsze pytają, więc {{tool}} się nie uruchomiło. Spróbuj za chwilę.",
  errors: {
    unknownTool: "Nie ma narzędzia o nazwie {{tool}}.",
    adminsOnly: "Tylko administratorzy mogą to zmienić.",
    failed: "Nie udało się. Spróbuj jeszcze raz.",
    invalid: "Wybierz narzędzie z listy.",
  },
  tools: {
    messenger_send_POST: {
      name: "Wysłanie maila lub wiadomości",
      asks: "AI pyta, zanim trafi do odbiorcy.",
    },
    "support-ticket-admin-reply": {
      name: "Odpowiedź na zgłoszenie",
      asks: "AI pyta, zanim klient dostanie odpowiedź.",
    },
    "outreach-send-batch": {
      name: "Wysyłka maili do wielu kontaktów",
      asks: "AI pyta, zanim maile wyjdą.",
    },
    "x-post": {
      name: "Publikacja na X",
      asks: "AI pyta, zanim ktokolwiek zobaczy wpis.",
    },
    "skill-publish": {
      name: "Publikacja umiejętności",
      asks: "AI pyta, zanim inni ją zobaczą i użyją.",
    },
    "invoice-refund": {
      name: "Zwrot za fakturę",
      asks: "AI pyta, zanim pieniądze wrócą do klienta.",
    },
    "payment-batch-approve": {
      name: "Zatwierdzanie płatności",
      asks: "AI pyta, zanim lista płatności zostanie zatwierdzona.",
    },
    "user-delete": {
      name: "Usuwanie konta",
      asks: "AI pyta, zanim czyjeś konto zniknie.",
    },
    "cortex-delete": {
      name: "Usuwanie plików",
      asks: "AI pyta, zanim coś trafi do kosza.",
    },
    "cortex-exec": {
      name: "Polecenia na serwerze",
      asks: "AI pyta, zanim zrobi coś na podłączonym komputerze.",
    },
  },
};
