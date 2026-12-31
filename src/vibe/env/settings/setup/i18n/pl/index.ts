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
    inProgress:
      "Konfiguracja tej instancji już trwa. Zaloguj się jako admin, żeby ją dokończyć.",
    start: "Zacznij konfigurację",
    signIn: "Zaloguj się jako admin",
  },
  readOnly: {
    title: "Ustawienia są tu tylko do odczytu",
    body: "Ta instancja bierze ustawienia ze środowiska wdrożenia, więc ta strona nie może ich zapisać. Ustaw je tam, gdzie wdrażasz, i uruchom ponownie.",
  },
  admin: {
    title: "Utwórz administratora",
    shippedPassword:
      "Ta instalacja miała jeszcze hasło fabryczne. Każdy może je znaleźć, dlatego już nie działa. Ustaw własne i idź dalej. Twoje dane zostają.",
    body: "To konto zarządza całą instalacją. Wybierz własny e-mail i własne hasło.",
    code: "Kod jednorazowy",
    codeHint:
      "Znajdziesz go w logu serwera razem z linkiem do tej strony. Przy każdym starcie jest nowy.",
    email: "E-mail",
    password: "Hasło",
    confirm: "Powtórz hasło",
    save: "Zapisz i dalej",
    saving: "Tworzę konto",
    created: "Administrator utworzony",
    log: "Ta instalacja nie ma jeszcze właściciela. Kod jednorazowy: {{code}} Utwórz administratora tutaj: {{url}}",
    errors: {
      code: "Kod jest błędny. Skopiuj go z logu serwera.",
      newCode: "Za dużo prób. W logu serwera jest teraz nowy kod.",
      emailTaken: "Ten e-mail należy do innego konta. Podaj inny.",
      closed: "Ta instalacja ma już administratora. Zaloguj się.",
      failed: "Nie udało się utworzyć konta. Powód jest w logu serwera.",
      email: "Wpisz poprawny adres e-mail.",
      passwordShort: "Użyj co najmniej 8 znaków.",
      passwordDefault: "Wybierz własne hasło, nie domyślne.",
      mismatch: "Hasła się nie zgadzają.",
    },
  },
  ai: {
    title: "Kto odpowiada na czacie?",
    body: "Czat potrzebuje modelu, który odpowiada. Wystarczy jeden sposób, kolejne dodasz w każdej chwili.",
    question: "Wybierz sposób",
    another: "Dodaj kolejny sposób",
    connected: "Połączono: {{names}}",
    problem: "Nie odpowiada: {{names}}. Sprawdź tam klucz i saldo.",
    provider: "Który dostawca?",
    later: "Zrobię to później",
    account: {
      title: "Konto unbottled.ai",
      hint: "Jedno logowanie, wszystkie modele, płacisz kredytami tego konta.",
    },
    key: {
      title: "Własny klucz od dostawcy",
      hint: "Płacisz bezpośrednio dostawcy.",
    },
    server: {
      title: "Własny serwer AI",
      hint: "Modele działają na twoim sprzęcie. Nic nie opuszcza twojej sieci.",
    },
    all: {
      title: "Pokaż wszystkie sposoby",
      hint: "Klucze do obrazów, głosu i wyszukiwania, subskrypcje i inne instancje.",
    },
  },
  mail: {
    title: "Która skrzynka wysyła maile?",
    body: "Bez niej nikt nie dostanie mailem nowego hasła ani faktury. Możesz to zrobić później.",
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
