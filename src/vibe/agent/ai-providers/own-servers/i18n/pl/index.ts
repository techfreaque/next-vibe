import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Własne serwery AI",
  description:
    "Serwery własne lub wynajęte, które obsługują format OpenAI, na przykład vLLM, Ollama lub LM Studio, wraz z modelami.",
  id: "Serwer",
  add: "Połącz serwer",
  edit: "Edytuj",
  back: "Wstecz",
  empty:
    "Uruchamiaj modele na własnym sprzęcie lub u wybranego dostawcy. Potrzebujesz adresu, a jeśli serwer tego wymaga, także klucza.",
  models: "Modele",
  noModels: "Nie wybrano modeli",
  tokens: "Tokeny: {{count}}",
  usesTools: "Korzysta z narzędzi",
  readsImages: "Czyta obrazy",
  test: {
    title: "Sprawdź serwer AI",
    description: "Pyta serwer, jakie modele oferuje. Niczego nie zapisuje.",
    submit: "Sprawdź połączenie",
    again: "Sprawdź ponownie",
    testing: "Pytam serwer…",
    works: "Połączenie działa. Wybierz modele, z których można korzystać.",
    worksNoModels:
      "Serwer odpowiada, ale nie oferuje żadnego modelu. Załaduj tam model i sprawdź ponownie.",
  },
  save: {
    title: "Połącz serwer AI",
    description:
      "Zapisuje serwer i wybrane z niego modele. Każdy nowy model dostaje najpierw krótkie pytanie testowe.",
    editDescription: "Pomiń to, co ma zostać bez zmian.",
    submit: "Zapisz",
    saving: "Zadaję każdemu nowemu modelowi pytanie testowe…",
    done: "Zapisano. Modele są już na wszystkich listach.",
    chosen: "Wybrano: {{count}}",
  },
  fields: {
    name: "Nazwa",
    nameHint: "Po czym go rozpoznać, na przykład „Serwer w piwnicy”.",
    baseUrl: "Adres",
    baseUrlHint:
      "Często kończy się na /v1, na przykład http://192.0.2.10:8000/v1",
    apiKey: "Klucz",
    apiKeyHint: "Zostaw puste, jeśli serwer go nie wymaga.",
    apiKeyKeep: "Zostaw puste, aby zachować zapisany klucz.",
    models: "Modele do użycia, z nazwą z serwera",
    modelName: "Nazwa widoczna dla ludzi",
    context: "Najdłuższa rozmowa w tokenach",
    usesTools: "Potrafi korzystać z narzędzi",
    readsImages: "Potrafi czytać obrazy",
    details: "Nazwa, możliwości i koszt",
    inputCost: "Koszt 1 miliona przeczytanych tokenów w USD",
    outputCost: "Koszt 1 miliona napisanych tokenów w USD",
    costHint: "Opcjonalnie. Bez kosztu użycie liczy się jako darmowe.",
  },
  remove: {
    title: "Odłącz serwer AI",
    description:
      "Usuwa serwer, jego klucz i modele. Czaty zachowują wiadomości i nazwę modelu.",
    submit: "Odłącz",
    done: "Serwer odłączony.",
  },
  errors: {
    address:
      "To nie jest adres internetowy. Zaczyna się od http:// lub https://.",
    unreachable:
      "Brak odpowiedzi z {{address}}. Sprawdź adres i czy serwer działa. {{detail}}",
    rejected: "Serwer nie przyjmuje tego klucza.",
    keyNeeded: "Serwer wymaga klucza.",
    noList:
      "Pod {{address}} działa serwer, ale nie podaje modeli. Sprawdź, czy adres musi kończyć się na /v1.",
    noAnswer:
      "{{model}} nie odpowiedział na pytanie testowe. Niczego nie zapisano. {{detail}}",
    noServer: "Ten serwer nie jest połączony.",
    full: "Można połączyć najwyżej {{count}} modeli. Najpierw usuń jeden.",
    isDefault:
      "Nowe czaty startują z {{model}}. Najpierw wybierz inny model domyślny.",
    nameTaken: "Serwer o nazwie {{name}} już istnieje.",
    failed: "Nie udało się wczytać lub zapisać serwerów. Spróbuj ponownie.",
    adminsOnly: "Tylko administratorzy mogą zarządzać serwerami.",
    unsaved: "Masz niezapisane zmiany.",
    invalid: "Sprawdź wpisane dane.",
  },
};
