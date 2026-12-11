import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    models: {
      en: {
        title: "Model catalog",
        description:
          "Compare available AI models, their capabilities and prices.",
      },
      de: {
        title: "Modellkatalog",
        description:
          "Verfügbare KI-Modelle, ihre Funktionen und Preise vergleichen.",
      },
      pl: {
        title: "Katalog modeli",
        description: "Porównaj dostępne modele AI, ich możliwości i ceny.",
      },
      es: {
        title: "Catálogo de modelos",
        description:
          "Compara los modelos de IA disponibles, sus funciones y sus precios.",
      },
      fr: {
        title: "Catalogue de modèles",
        description:
          "Comparez les modèles d’IA disponibles, leurs fonctions et leurs prix.",
      },
      it: {
        title: "Catalogo dei modelli",
        description:
          "Confronta i modelli di IA disponibili, le funzioni e i prezzi.",
      },
      sk: {
        title: "Katalóg modelov",
        description: "Porovnajte dostupné modely AI, ich možnosti a ceny.",
      },
      hi: {
        title: "मॉडल कैटलॉग",
        description: "उपलब्ध एआई मॉडल, उनके फ़ीचर और कीमतें देखें।",
      },
      pt: {
        title: "Catálogo de modelos",
        description:
          "Compare os modelos de IA disponíveis, seus recursos e preços.",
      },
      id: {
        title: "Katalog model",
        description: "Bandingkan model AI yang tersedia, fitur, dan harganya.",
      },
    },
    "model-catalog-scan": {
      en: {
        title: "Provider scan results",
        description:
          "Review new models, price changes and retirements found by the last provider scan.",
      },
      de: {
        title: "Ergebnisse der Anbieterprüfung",
        description:
          "Neue Modelle, Preisänderungen und angekündigte Abschaltungen der letzten Prüfung ansehen.",
      },
      pl: {
        title: "Wyniki przeglądu dostawców",
        description:
          "Sprawdź nowe modele, zmiany cen i zapowiedziane wyłączenia wykryte w ostatnim przeglądzie.",
      },
      es: {
        title: "Resultados del rastreo de proveedores",
        description:
          "Consulta los modelos nuevos, cambios de precio y retiradas que detectó el último rastreo.",
      },
      fr: {
        title: "Résultats du relevé des fournisseurs",
        description:
          "Consultez les nouveaux modèles, les prix modifiés et les retraits relevés.",
      },
      it: {
        title: "Risultati della verifica dei fornitori",
        description:
          "Controlla nuovi modelli, variazioni di prezzo e ritiri rilevati nell’ultima verifica.",
      },
      sk: {
        title: "Výsledky kontroly poskytovateľov",
        description:
          "Pozrite si nové modely, zmeny cien a ohlásené vypnutia z poslednej kontroly.",
      },
      hi: {
        title: "प्रदाता जाँच के नतीजे",
        description:
          "पिछली जाँच में मिले नए मॉडल, बदली कीमतें और बंद होने वाले मॉडल देखें।",
      },
      pt: {
        title: "Resultados da verificação de provedores",
        description:
          "Confira novos modelos, mudanças de preço e descontinuações da última verificação.",
      },
      id: {
        title: "Hasil pemeriksaan penyedia",
        description:
          "Lihat model baru, perubahan harga, dan penghentian yang ditemukan pada pemeriksaan terakhir.",
      },
    },
    "model-catalog-scan-run": {
      en: {
        title: "Scan model providers",
        description:
          "Start a new check for model and price changes at supported providers.",
      },
      de: {
        title: "Modellanbieter prüfen",
        description:
          "Bei den unterstützten Anbietern eine neue Prüfung auf Modell- und Preisänderungen starten.",
      },
      pl: {
        title: "Sprawdź dostawców modeli",
        description:
          "Rozpocznij przegląd zmian modeli i cen u obsługiwanych dostawców.",
      },
      es: {
        title: "Rastrear proveedores de modelos",
        description:
          "Inicia una comprobación de modelos y precios en los proveedores compatibles.",
      },
      fr: {
        title: "Vérifier les fournisseurs de modèles",
        description:
          "Lancez une vérification des modèles et des prix chez les fournisseurs pris en charge.",
      },
      it: {
        title: "Verifica i fornitori di modelli",
        description:
          "Avvia un controllo dei modelli e dei prezzi presso i fornitori supportati.",
      },
      sk: {
        title: "Skontrolovať poskytovateľov modelov",
        description:
          "Spustite novú kontrolu modelov a cien u podporovaných poskytovateľov.",
      },
      hi: {
        title: "मॉडल प्रदाताओं की जाँच करें",
        description: "समर्थित प्रदाताओं के मॉडल और कीमतों में बदलाव की नई जाँच शुरू करें।",
      },
      pt: {
        title: "Verificar provedores de modelos",
        description:
          "Inicie uma nova verificação de modelos e preços nos provedores disponíveis.",
      },
      id: {
        title: "Periksa penyedia model",
        description:
          "Mulai pemeriksaan perubahan model dan harga pada penyedia yang didukung.",
      },
    },
  },
  searchTerms: {
    models: {
      en: [
        "model catalog",
        "model catalogue",
        "available models",
        "ai model list",
        "model price",
        "model prices",
      ],
      de: [
        "modellkatalog",
        "modelle",
        "ki modelle",
        "modellliste",
        "verfügbare modelle",
        "modellpreise",
        "modellpreis ändern",
      ],
      pl: ["katalog modeli", "modele ai", "dostępne modele"],
      es: ["catálogo de modelos", "modelos de ia", "modelos disponibles"],
      fr: ["catalogue de modèles", "modèles ia", "modèles disponibles"],
      it: [
        "catalogo dei modelli",
        "catalogo modelli",
        "modelli ia",
        "modelli disponibili",
      ],
      sk: ["katalóg modelov", "modely ai", "dostupné modely"],
      hi: ["मॉडल कैटलॉग", "एआई मॉडल", "उपलब्ध मॉडल", "मॉडल सूची"],
      pt: ["catálogo de modelos", "modelos de ia", "modelos disponíveis"],
      id: ["katalog model", "model ai", "daftar model", "model yang tersedia"],
    },
  },
  key: "modelCatalog",
  job: "ai-media",
  space: "models",
  label: {
    "en-US": "Models",
    "de-DE": "Modelle",
    "pl-PL": "Modele",
    "fr-FR": "Modèles",
    "it-IT": "Modelli",
    "es-ES": "Modelos",
    "sk-SK": "Modely",
    "hi-IN": "मॉडल",
    "pt-BR": "Modelos",
    "id-ID": "Model",
    "en-GLOBAL": "Models",
  },
  description: {
    "en-US": "Browse model availability and provider catalog changes.",
    "de-DE": "Prüfen Sie verfügbare Modelle und Änderungen im Anbieterkatalog.",
    "pl-PL": "Sprawdź dostępność modeli i zmiany w katalogach dostawców.",
    "fr-FR":
      "Consultez les modèles disponibles et les changements de catalogue.",
    "it-IT":
      "Consulti i modelli disponibili e le modifiche ai cataloghi dei fornitori.",
    "es-ES":
      "Consulte los modelos disponibles y los cambios en los catálogos de proveedores.",
    "sk-SK":
      "Skontrolujte dostupnosť modelov a zmeny v katalógoch poskytovateľov.",
    "hi-IN": "मॉडल की उपलब्धता और प्रोवाइडर कैटलॉग के बदलाव देखें।",
    "pt-BR":
      "Consulte a disponibilidade dos modelos e mudanças no catálogo dos provedores.",
    "id-ID": "Lihat ketersediaan model dan perubahan katalog penyedia.",
    "en-GLOBAL": "Browse model availability and provider catalog changes.",
  },
  group: "ai",
  icon: "cpu",
  order: 2,
  launcher: { group: "ai", order: 3 },
  appHome: ["models"],
  adminPathPrefixes: ["vibe/agent/models"],
  landing: {
    destinations: ["models", "model-catalog-scan", "refusal-index-leaderboard"],
    destinationDescriptions: {
      models: {
        "en-US": "Browse available models and compare prices.",
        "en-GLOBAL": "Browse available models and compare prices.",
        "de-DE": "Verfügbare Modelle ansehen und Preise vergleichen.",
        "pl-PL": "Przeglądaj dostępne modele i porównuj ceny.",
        "fr-FR": "Consultez les modèles disponibles et comparez les prix.",
        "it-IT": "Esplori i modelli disponibili e confronti i prezzi.",
        "es-ES": "Consulte los modelos disponibles y compare los precios.",
        "sk-SK": "Prezrite si dostupné modely a porovnajte ceny.",
        "hi-IN": "उपलब्ध मॉडल देखें और कीमतों की तुलना करें।",
        "pt-BR": "Explore os modelos disponíveis e compare preços.",
        "id-ID": "Telusuri model yang tersedia dan bandingkan harganya.",
      },
      "model-catalog-scan": {
        "en-US": "New upstream models, price drift and announced shutdowns.",
        "en-GLOBAL":
          "New upstream models, price drift and announced shutdowns.",
        "de-DE":
          "Neue Modelle der Anbieter, Preisänderungen und angekündigte Abschaltungen.",
        "pl-PL":
          "Nowe modele dostawców, zmiany cen i zapowiedziane wyłączenia.",
        "fr-FR":
          "Nouveaux modèles des fournisseurs, écarts de prix et arrêts annoncés.",
        "it-IT":
          "Nuovi modelli dei fornitori, variazioni di prezzo e dismissioni annunciate.",
        "es-ES":
          "Nuevos modelos de los proveedores, cambios de precio y cierres anunciados.",
        "sk-SK": "Nové modely poskytovateľov, zmeny cien a ohlásené vypnutia.",
        "hi-IN": "नए अपस्ट्रीम मॉडल, कीमतों में बदलाव और घोषित शटडाउन।",
        "pt-BR":
          "Novos modelos dos provedores, variações de preço e descontinuações anunciadas.",
        "id-ID":
          "Model baru dari penyedia, perubahan harga, dan penghentian layanan yang diumumkan.",
      },
      "refusal-index-leaderboard": {
        "en-US": "How often each model answers, hedges or refuses.",
        "en-GLOBAL": "How often each model answers, hedges or refuses.",
        "de-DE": "Wie oft jedes Modell antwortet, ausweicht oder ablehnt.",
        "pl-PL": "Jak często każdy model odpowiada, wykręca się lub odmawia.",
        "fr-FR": "À quelle fréquence chaque modèle répond, esquive ou refuse.",
        "it-IT": "Quanto spesso ogni modello risponde, divaga o rifiuta.",
        "es-ES": "Con qué frecuencia cada modelo responde, evade o se niega.",
        "sk-SK": "Ako často každý model odpovie, vyhne sa alebo odmietne.",
        "hi-IN": "हर मॉडल कितनी बार जवाब देता है, टालता है या मना करता है।",
        "pt-BR":
          "Com que frequência cada modelo responde, desconversa ou recusa.",
        "id-ID": "Seberapa sering tiap model menjawab, mengelak, atau menolak.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "models",
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuModels: {
      icon: "cpu",
      order: 0,
      label: menuLabel({
        en: "Models",
        de: "Modelle",
        pl: "Modele",
        fr: "Modèles",
        it: "Modelli",
        es: "Modelos",
        sk: "Modely",
        hi: "मॉडल",
        pt: "Modelos",
        id: "Model",
      }),
      items: ["models"],
    },
    appMenuCatalogScan: {
      icon: "refresh-cw",
      order: 2,
      label: menuLabel({
        en: "New models",
        de: "Neue Modelle",
        pl: "Nowe modele",
        fr: "Nouveaux modèles",
        it: "Nuovi modelli",
        es: "Modelos nuevos",
        sk: "Nové modely",
        hi: "नए मॉडल",
        pt: "Novos modelos",
        id: "Model baru",
      }),
      items: ["model-catalog-scan"],
    },
    appMenuRefusalIndex: {
      icon: "bar-chart-2",
      order: 3,
      label: menuLabel({
        en: "Refusal index",
        de: "Verweigerungsindex",
        pl: "Indeks odmów",
        fr: "Indice de refus",
        it: "Indice di rifiuto",
        es: "Índice de rechazo",
        sk: "Index odmietnutí",
        hi: "रिफ़्यूज़ल इंडेक्स",
        pt: "Índice de recusa",
        id: "Indeks penolakan",
      }),
      items: [
        {
          alias: "refusal-index-questions",
          label: menuLabel({
            en: "Refusal Index questions",
            de: "Refusal-Index-Fragen",
            pl: "Pytania Refusal Index",
            fr: "Questions du Refusal Index",
            it: "Domande del Refusal Index",
            es: "Preguntas del Refusal Index",
            sk: "Otázky Refusal Index",
            hi: "Refusal Index प्रश्न",
            pt: "Perguntas do Refusal Index",
            id: "Pertanyaan Refusal Index",
          }),
        },
        {
          alias: "refusal-index-runs",
          label: menuLabel({
            en: "Refusal Index runs",
            de: "Refusal-Index-Läufe",
            pl: "Przebiegi Refusal Index",
            fr: "Exécutions du Refusal Index",
            it: "Esecuzioni del Refusal Index",
            es: "Ejecuciones del Refusal Index",
            sk: "Behy Refusal Index",
            hi: "Refusal Index रन",
            pt: "Execuções do Refusal Index",
            id: "Proses Refusal Index",
          }),
        },
      ],
    },
    appMenuSettings: {
      icon: "settings",
      order: 4,
      label: appMenuWords.settings,
      items: ["uncensored-consent"],
    },
  },
};
