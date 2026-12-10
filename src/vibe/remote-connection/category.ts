import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "remote-connections": {
      en: {
        title: "Remote connections",
        description:
          "View and manage the instances connected to this workspace.",
      },
      de: {
        title: "Remote-Verbindungen",
        description: "Verbundene Instanzen ansehen und verwalten.",
      },
      pl: {
        title: "Połączenia zdalne",
        description: "Przeglądaj i zarządzaj połączonymi instancjami.",
      },
      es: {
        title: "Conexiones remotas",
        description:
          "Consulta y administra las instancias conectadas a este espacio.",
      },
      fr: {
        title: "Connexions distantes",
        description: "Consultez et gérez les instances reliées à cet espace.",
      },
      it: {
        title: "Connessioni remote",
        description:
          "Visualizza e gestisci le istanze collegate a questo spazio di lavoro.",
      },
      sk: {
        title: "Vzdialené pripojenia",
        description: "Zobrazte a spravujte prepojené inštancie.",
      },
      hi: {
        title: "रिमोट कनेक्शन",
        description: "इस वर्कस्पेस से जुड़े इंस्टेंस देखें और सँभालें।",
      },
      pt: {
        title: "Conexões remotas",
        description:
          "Veja e gerencie as instâncias conectadas a este espaço de trabalho.",
      },
      id: {
        title: "Koneksi jarak jauh",
        description:
          "Lihat dan kelola instans yang terhubung ke ruang kerja ini.",
      },
    },
  },
  searchTerms: {
    "remote-connections": {
      en: [
        "remote connections",
        "connected instances",
        "remote instances",
        "instance connections",
      ],
      de: [
        "remote verbindungen",
        "verbundene instanzen",
        "entfernte instanzen",
        "instanzverbindungen",
      ],
      pl: ["połączenia zdalne", "połączone instancje", "zdalne instancje"],
      es: ["conexiones remotas", "instancias conectadas", "instancias remotas"],
      fr: [
        "connexions distantes",
        "instances connectées",
        "instances distantes",
      ],
      it: ["connessioni remote", "istanze connesse", "istanze remote"],
      sk: [
        "vzdialené pripojenia",
        "prepojené inštancie",
        "vzdialené inštancie",
      ],
      hi: ["रिमोट कनेक्शन", "जुड़े हुए इंस्टेंस", "रिमोट इंस्टेंस"],
      pt: ["conexões remotas", "ligações remotas", "instâncias conectadas"],
      id: ["koneksi jarak jauh", "instans terhubung", "instans jarak jauh"],
    },
  },
  key: "instances",
  mergeInto: "serviceHealth",
  job: "operations",
  space: "servers",
  label: {
    "en-US": "Connected instances",
    "de-DE": "Verbundene Instanzen",
    "pl-PL": "Połączone instancje",
    "fr-FR": "Instances connectées",
    "it-IT": "Istanze collegate",
    "es-ES": "Instancias conectadas",
    "sk-SK": "Pripojené inštancie",
    "hi-IN": "कनेक्टेड इंस्टेंस",
    "pt-BR": "Instâncias conectadas",
    "id-ID": "Instans terhubung",
    "en-GLOBAL": "Connected instances",
  },
  description: {
    "en-US": "Review connected instances and their connection status.",
    "en-GLOBAL": "Review connected instances and their connection status.",
    "de-DE": "Prüfen Sie verbundene Instanzen und deren Verbindungsstatus.",
    "pl-PL": "Sprawdź połączone instancje i stan połączeń.",
    "fr-FR": "Consultez les instances associées et l’état de leur connexion.",
    "it-IT": "Verifichi le istanze collegate e lo stato delle connessioni.",
    "es-ES":
      "Consulte las instancias vinculadas y el estado de sus conexiones.",
    "sk-SK": "Skontrolujte pripojené inštancie a stav ich spojenia.",
    "hi-IN": "कनेक्टेड इंस्टेंस और उनका कनेक्शन स्टेटस देखें।",
    "pt-BR": "Confira as instâncias conectadas e o status de cada conexão.",
    "id-ID": "Tinjau instans yang terhubung beserta status koneksinya.",
  },
  group: "system",
  icon: "network",
  order: 5,
  adminPathPrefixes: ["vibe/remote-connection"],
  landing: {
    summary: {
      alias: "platform-summary",
      scope: "platform",
      args: { section: "instances" },
      progressive: true,
    },
    destinations: ["remote-connections"],
    destinationDescriptions: {
      "remote-connections": {
        "en-US": "Linked instances and the health of each connection.",
        "en-GLOBAL": "Linked instances and the health of each connection.",
        "de-DE": "Verbundene Instanzen und der Zustand jeder Verbindung.",
        "pl-PL": "Połączone instancje i stan każdego połączenia.",
        "fr-FR": "Instances liées et état de chaque connexion.",
        "it-IT": "Istanze collegate e stato di ogni connessione.",
        "es-ES": "Instancias vinculadas y el estado de cada conexión.",
        "sk-SK": "Prepojené inštancie a stav každého pripojenia.",
        "hi-IN": "जुड़े इंस्टेंस और हर कनेक्शन की हेल्थ।",
        "pt-BR": "Instâncias vinculadas e a integridade de cada conexão.",
        "id-ID": "Instans yang ditautkan dan kondisi setiap koneksi.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "remote-connections",
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
};
