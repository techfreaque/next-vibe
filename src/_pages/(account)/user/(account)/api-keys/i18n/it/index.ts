import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Chiavi API",
  metaTitle: "Chiavi API: {{appName}}",
  description:
    "Una chiave, {{modelCount}} modelli di chat. Formati OpenAI e Anthropic, addebitati sui tuoi crediti.",
  unauthenticated: {
    title: "Accedi per gestire le tue chiavi API",
    subtitle:
      "Le chiavi appartengono al tuo account. Accedi, scegli qualsiasi piano da {{subPrice}} al mese e crea la tua prima chiave in pochi secondi.",
    point1:
      "{{modelCount}} modelli di chat dietro un endpoint compatibile con OpenAI",
    point2:
      "Funziona con Claude Code, Codex, OpenCode, Cline e qualsiasi SDK OpenAI",
    point3: "Stesso prezzo della chat. Nessuna fattura API separata.",
    logIn: "Accedi",
    signUp: "Crea account",
    docs: "Leggi prima la documentazione API",
  },
};
