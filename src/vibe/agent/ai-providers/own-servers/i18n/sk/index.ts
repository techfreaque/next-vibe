import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vlastné servery AI",
  description:
    "Vlastné alebo prenajaté servery, ktoré používajú formát OpenAI, napríklad vLLM, Ollama alebo LM Studio, s ich modelmi.",
  id: "Server",
  add: "Pripojiť server",
  edit: "Upraviť",
  back: "Späť",
  empty:
    "Používajte modely na vlastnom hardvéri alebo u poskytovateľa, ktorého si vyberiete. Potrebujete adresu a ak ho server žiada, aj kľúč.",
  models: "Modely",
  noModels: "Nie sú vybrané žiadne modely",
  tokens: "Tokeny: {{count}}",
  usesTools: "Používa nástroje",
  readsImages: "Číta obrázky",
  test: {
    title: "Otestovať server AI",
    description: "Opýta sa servera, aké modely ponúka. Nič sa neuloží.",
    submit: "Otestovať spojenie",
    again: "Otestovať znova",
    testing: "Pýtam sa servera…",
    works: "Spojenie funguje. Vyberte modely, ktoré možno používať.",
    worksNoModels:
      "Server odpovedá, ale neponúka žiadny model. Načítajte ho tam a otestujte znova.",
  },
  save: {
    title: "Pripojiť server AI",
    description:
      "Uloží server a modely, ktoré sa z neho použijú. Každý nový model najprv dostane krátku skúšobnú otázku.",
    editDescription: "Vynechajte, čo má zostať rovnaké.",
    submit: "Uložiť",
    saving: "Každý nový model dostáva skúšobnú otázku…",
    done: "Uložené. Modely sú už vo všetkých zoznamoch.",
    chosen: "Vybrané: {{count}}",
  },
  fields: {
    name: "Názov",
    nameHint: "Podľa čoho ho spoznáte, napríklad „Server v pivnici“.",
    baseUrl: "Adresa",
    baseUrlHint: "Často sa končí na /v1, napríklad http://192.0.2.10:8000/v1",
    apiKey: "Kľúč",
    apiKeyHint: "Nechajte prázdne, ak ho server nežiada.",
    apiKeyKeep: "Nechajte prázdne, ak má zostať uložený kľúč.",
    models: "Modely, ktoré sa použijú, s názvom zo servera",
    modelName: "Zobrazovaný názov",
    context: "Najdlhšia konverzácia v tokenoch",
    usesTools: "Vie používať nástroje",
    readsImages: "Vie čítať obrázky",
    details: "Názov, schopnosti a cena",
    inputCost: "Cena za 1 milión prečítaných tokenov v USD",
    outputCost: "Cena za 1 milión napísaných tokenov v USD",
    costHint: "Nepovinné. Bez ceny sa používanie počíta ako bezplatné.",
  },
  remove: {
    title: "Odpojiť server AI",
    description:
      "Odstráni server, jeho kľúč a modely. V chatoch zostanú správy aj názov modelu.",
    submit: "Odpojiť",
    done: "Server je odpojený.",
  },
  errors: {
    address: "Toto nie je webová adresa. Začína sa na http:// alebo https://.",
    unreachable:
      "{{address}} neodpovedá. Skontrolujte adresu a či server beží. {{detail}}",
    rejected: "Server tento kľúč neprijal.",
    keyNeeded: "Server žiada kľúč.",
    noList:
      "Na adrese {{address}} je server, ale neuvádza žiadne modely. Skontrolujte, či sa adresa nemá končiť na /v1.",
    noAnswer:
      "{{model}} neodpovedal na skúšobnú otázku. Nič sa neuložilo. {{detail}}",
    noServer: "Tento server nie je pripojený.",
    full: "Pripojiť možno najviac {{count}} modelov. Najprv jeden odstráňte.",
    isDefault:
      "Nové chaty začínajú s {{model}}. Najprv vyberte iný predvolený model.",
    nameTaken: "Server s názvom {{name}} už existuje.",
    failed: "Servery sa nepodarilo načítať alebo uložiť. Skúste to znova.",
    adminsOnly: "Servery môžu spravovať len administrátori.",
    unsaved: "Máte neuložené zmeny.",
    invalid: "Skontrolujte zadané údaje.",
  },
};
