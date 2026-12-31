import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eigene KI-Server",
  description:
    "Server, die du selbst betreibst oder mietest und die das OpenAI-Format sprechen, etwa vLLM, Ollama oder LM Studio, mit ihren Modellen.",
  id: "Server",
  add: "Server verbinden",
  edit: "Bearbeiten",
  back: "Zurück",
  empty:
    "Modelle auf eigener Hardware oder bei einem Anbieter deiner Wahl nutzen. Du brauchst die Adresse und, falls der Server einen verlangt, einen Schlüssel.",
  models: "Modelle",
  noModels: "Keine Modelle ausgewählt",
  tokens: "{{count}} Token",
  usesTools: "Nutzt Werkzeuge",
  readsImages: "Liest Bilder",
  test: {
    title: "KI-Server testen",
    description:
      "Fragt einen Server, welche Modelle er anbietet. Es wird nichts gespeichert.",
    submit: "Verbindung testen",
    again: "Noch einmal testen",
    testing: "Server wird gefragt …",
    works:
      "Die Verbindung steht. Wähle die Modelle aus, die verwendet werden dürfen.",
    worksNoModels:
      "Der Server antwortet, bietet aber kein Modell an. Lade dort eines und teste noch einmal.",
  },
  save: {
    title: "KI-Server verbinden",
    description:
      "Speichert einen Server und die Modelle, die davon genutzt werden. Jedes neue Modell bekommt vorher eine kurze Testfrage.",
    editDescription: "Was gleich bleiben soll, weglassen.",
    submit: "Speichern",
    saving: "Jedes neue Modell bekommt eine Testfrage …",
    done: "Gespeichert. Die Modelle stehen jetzt in allen Modelllisten.",
    chosen: "{{count}} ausgewählt",
  },
  fields: {
    name: "Name",
    nameHint: "Woran man ihn erkennt, etwa „Server im Keller“.",
    baseUrl: "Adresse",
    baseUrlHint: "Endet oft auf /v1, etwa http://192.0.2.10:8000/v1",
    apiKey: "Schlüssel",
    apiKeyHint: "Leer lassen, wenn der Server keinen verlangt.",
    apiKeyKeep: "Leer lassen, um den gespeicherten Schlüssel zu behalten.",
    models: "Modelle, die genutzt werden, mit dem Namen auf dem Server",
    modelName: "Angezeigter Name",
    context: "Längste Unterhaltung in Token",
    usesTools: "Kann Werkzeuge nutzen",
    readsImages: "Kann Bilder lesen",
    details: "Name, Fähigkeiten und Kosten",
    inputCost: "Kosten je 1 Million gelesene Token in USD",
    outputCost: "Kosten je 1 Million geschriebene Token in USD",
    costHint: "Freiwillig. Ohne Angabe zählt die Nutzung als kostenlos.",
  },
  remove: {
    title: "KI-Server trennen",
    description:
      "Entfernt den Server, seinen Schlüssel und seine Modelle. Chats behalten ihre Nachrichten und den Namen des Modells.",
    submit: "Trennen",
    done: "Server getrennt.",
  },
  errors: {
    address: "Das ist keine Webadresse. Sie beginnt mit http:// oder https://.",
    unreachable:
      "Keine Antwort von {{address}}. Prüfe die Adresse und ob der Server läuft. {{detail}}",
    rejected: "Der Server nimmt diesen Schlüssel nicht an.",
    keyNeeded: "Der Server verlangt einen Schlüssel.",
    noList:
      "Unter {{address}} ist ein Server, aber er nennt keine Modelle. Prüfe, ob die Adresse auf /v1 enden muss.",
    noAnswer:
      "{{model}} hat die Testfrage nicht beantwortet. Es wurde nichts gespeichert. {{detail}}",
    noServer: "Dieser Server ist nicht verbunden.",
    full: "Es können bis zu {{count}} Modelle verbunden sein. Entferne zuerst eines.",
    isDefault:
      "Neue Chats starten mit {{model}}. Wähle zuerst ein anderes Standardmodell.",
    nameTaken: "Es gibt schon einen Server namens {{name}}.",
    failed:
      "Die Server konnten nicht geladen oder gespeichert werden. Versuch es noch einmal.",
    adminsOnly: "Nur Administratoren können Server verwalten.",
    unsaved: "Deine Änderungen sind noch nicht gespeichert.",
    invalid: "Prüfe deine Eingaben.",
  },
};
