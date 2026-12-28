import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Konfiguracja {{appName}}",
    description: "Pierwsza konfiguracja Twojej własnej instancji.",
  },
  stepOf: "Krok {{current}} z {{total}}",
  back: "Wstecz",
  continue: "Dalej",
  getKey: "Zdobądź klucz",
  restart: {
    title: "Wczytujemy Twoje ustawienia",
    reload: "Odśwież stronę",
  },
  welcome: {
    title: "Twoja instancja działa.",
    body: "Zabezpiecz ją własnym loginem admina, połącz AI i możesz rozmawiać. Zajmie to dwie minuty.",
    inProgress:
      "Konfiguracja tej instancji już trwa. Zaloguj się jako admin, żeby ją dokończyć.",
    failed:
      "Wbudowany login admina nie zadziałał. Jeśli już go zmieniłeś, zaloguj się swoim.",
    start: "Zacznij konfigurację",
    starting: "Uruchamiam",
    signIn: "Zaloguj się jako admin",
  },
  readOnly: {
    title: "Ustawienia są tu tylko do odczytu",
    body: "Ta instancja bierze ustawienia ze środowiska wdrożenia, więc ta strona nie może ich zapisać. Ustaw je tam, gdzie wdrażasz, i uruchom ponownie.",
  },
  admin: {
    confirm: "Powtórz hasło",
    save: "Zapisz i dalej",
    errors: {
      email: "Wpisz poprawny adres e-mail.",
      passwordShort: "Użyj co najmniej 8 znaków.",
      passwordDefault: "Wybierz własne hasło, nie domyślne.",
      mismatch: "Hasła się nie zgadzają.",
    },
  },
  extras: {
    skipFinish: "Pomiń i zakończ",
    finish: "Zakończ konfigurację",
    errors: {
      s3Incomplete:
        "Magazyn S3 potrzebuje endpointu, regionu, bucketu i obu kluczy.",
    },
  },
  done: {
    title: "Gotowe.",
    body: "Twoja instancja jest skonfigurowana i należy do Ciebie.",
    admin: "Login admina: {{email}}",
    aiUnbottled: "AI: Twoje konto unbottled.ai",
    aiKeys: "AI: Twoje własne klucze dostawców",
    aiClaude: "AI: Claude Code na tym komputerze",
    aiNone:
      "Nie połączono jeszcze AI. Do rozmów potrzebny jest jeden dostawca. Dodasz go w każdej chwili w ustawieniach admina.",
    start: "Zacznij rozmowę",
    later: "Wszystko tutaj zmienisz później w ustawieniach admina.",
  },
};
