/**
 * Category definition for the SSH/Infrastructure module.
 * Covers connections, browser terminal, and Linux user management.
 * Command execution and file access now live in cortex (cortex-exec, cortex-list/read).
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { SSH_CONNECTIONS_LIST_ALIAS } from "@/ssh/connections/list/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  searchTerms: {
    ssh_linux_users_create_POST: {
      en: ["create linux user", "new ssh user", "add linux account"],
      de: [
        "linux benutzer erstellen",
        "ssh benutzer anlegen",
        "linux konto anlegen",
      ],
      pl: ["utwórz użytkownika linuksa", "nowe konto ssh"],
      es: ["crear usuario de linux", "nueva cuenta ssh"],
      fr: ["créer un utilisateur linux", "nouveau compte ssh"],
      it: ["crea un utente linux", "nuovo account ssh"],
      sk: ["vytvoriť používateľa linuxu", "nový účet ssh"],
      hi: ["लिनक्स यूज़र बनाएँ", "नया ssh खाता"],
      pt: ["criar usuário linux", "nova conta ssh"],
      id: ["buat pengguna linux", "akun ssh baru"],
    },
  },
  key: "ssh",
  mergeInto: "serviceHealth",
  job: "operations",
  space: "ssh",
  toolCopy: {
    ssh_linux_users_create_POST: {
      en: {
        title: "Create Linux user",
        description: "Add a Linux account on a server over SSH.",
      },
      de: {
        title: "Linux-Benutzer anlegen",
        description: "Über SSH ein Linux-Konto auf einem Server anlegen.",
      },
      pl: {
        title: "Utwórz użytkownika Linuksa",
        description: "Załóż konto systemowe na serwerze przez SSH.",
      },
      es: {
        title: "Crear usuario de Linux",
        description: "Crea una cuenta del sistema en un servidor por SSH.",
      },
      fr: {
        title: "Créer un utilisateur Linux",
        description: "Créez un compte système sur un serveur par SSH.",
      },
      it: {
        title: "Crea un utente Linux",
        description: "Aggiungi un account di sistema su un server tramite SSH.",
      },
      sk: {
        title: "Vytvoriť používateľa Linuxu",
        description: "Založte systémový účet na serveri cez SSH.",
      },
      hi: {
        title: "Linux यूज़र बनाएँ",
        description: "SSH से सर्वर पर Linux खाता जोड़ें।",
      },
      pt: {
        title: "Criar usuário Linux",
        description: "Adicione uma conta de sistema em um servidor via SSH.",
      },
      id: {
        title: "Buat pengguna Linux",
        description: "Tambahkan akun sistem di server melalui SSH.",
      },
    },
    "ssh-connections-list": {
      en: {
        title: "SSH connections",
        description: "See the hosts available for shell access.",
      },
      de: {
        title: "SSH-Verbindungen",
        description: "Zeigt die Rechner, auf denen eine Shell verfügbar ist.",
      },
      pl: {
        title: "Połączenia SSH",
        description: "Sprawdź, na których maszynach możesz otworzyć powłokę.",
      },
      es: {
        title: "Conexiones SSH",
        description:
          "Consulta en qué equipos puedes abrir una sesión de terminal.",
      },
      fr: {
        title: "Connexions SSH",
        description: "Consultez les machines accessibles depuis un terminal.",
      },
      it: {
        title: "Connessioni SSH",
        description:
          "Vedi su quali host puoi aprire una sessione da terminale.",
      },
      sk: {
        title: "Pripojenia SSH",
        description: "Pozrite si počítače, na ktorých môžete otvoriť terminál.",
      },
      hi: {
        title: "SSH कनेक्शन",
        description: "देखें कि किन होस्ट पर शेल खोल सकते हैं।",
      },
      pt: {
        title: "Conexões SSH",
        description: "Veja em quais máquinas você pode abrir um terminal.",
      },
      id: {
        title: "Koneksi SSH",
        description: "Lihat mesin yang bisa Anda akses lewat terminal.",
      },
    },
  },
  label: {
    "en-US": "SSH & Infra",
    "en-GLOBAL": "SSH & Infra",
    "de-DE": "SSH & Infra",
    "pl-PL": "SSH i Infra",
    "fr-FR": "SSH et infra",
    "it-IT": "SSH e infrastruttura",
    "es-ES": "SSH e infraestructura",
    "sk-SK": "SSH a infraštruktúra",
    "hi-IN": "SSH और इन्फ़्रा",
    "pt-BR": "SSH e infra",
    "id-ID": "SSH & Infra",
  },
  description: {
    "en-US": "Open a shell on your servers and manage their login accounts.",
    "en-GLOBAL":
      "Open a shell on your servers and manage their login accounts.",
    "de-DE":
      "Shells auf Ihren Servern öffnen und deren Anmeldekonten verwalten.",
    "pl-PL": "Otwieraj powłokę na serwerach i zarządzaj kontami logowania.",
    "fr-FR": "Ouvrez un terminal sur vos serveurs et gérez leurs comptes.",
    "it-IT": "Apra una shell sui server e ne gestisca gli account di accesso.",
    "es-ES":
      "Abra una terminal en sus servidores y gestione sus cuentas de acceso.",
    "sk-SK":
      "Otvorte shell na svojich serveroch a spravujte prihlasovacie účty.",
    "hi-IN": "अपने सर्वर पर शेल खोलें और उनके लॉगिन अकाउंट मैनेज करें।",
    "pt-BR":
      "Abra um terminal nos seus servidores e gerencie as contas de acesso.",
    "id-ID": "Buka shell di server Anda dan kelola akun loginnya.",
  },
  group: "platform",
  icon: "terminal",
  order: 10,
  landing: {
    destinations: ["ssh-connections-list", "ssh_linux_users_list_GET"],
    actions: ["ssh_connections_create_POST", "ssh_linux_users_create_POST"],
    destinationDescriptions: {
      "ssh-connections-list": {
        "en-US": "Servers and instances you can open a shell on.",
        "en-GLOBAL": "Servers and instances you can open a shell on.",
        "de-DE":
          "Server und Instanzen, auf denen Sie eine Shell öffnen können.",
        "pl-PL": "Serwery i instancje, na których otworzysz powłokę.",
        "fr-FR": "Serveurs et instances où ouvrir un terminal.",
        "it-IT": "Server e istanze su cui aprire una shell.",
        "es-ES": "Servidores e instancias en los que abrir una terminal.",
        "sk-SK": "Servery a inštancie, na ktorých otvoríte shell.",
        "hi-IN": "वे सर्वर और इंस्टेंस जिन पर आप शेल खोल सकते हैं।",
        "pt-BR":
          "Servidores e instâncias nos quais você pode abrir um terminal.",
        "id-ID": "Server dan instans tempat Anda dapat membuka shell.",
      },
      ssh_linux_users_list_GET: {
        "en-US": "Login accounts on the host operating system.",
        "en-GLOBAL": "Login accounts on the host operating system.",
        "de-DE": "Anmeldekonten im Betriebssystem des Hosts.",
        "pl-PL": "Konta logowania w systemie hosta.",
        "fr-FR": "Comptes de connexion du système hôte.",
        "it-IT": "Account di accesso del sistema operativo host.",
        "es-ES": "Cuentas de acceso del sistema operativo del host.",
        "sk-SK": "Prihlasovacie účty v operačnom systéme hostiteľa.",
        "hi-IN": "होस्ट ऑपरेटिंग सिस्टम के लॉगिन अकाउंट।",
        "pt-BR": "Contas de acesso no sistema operacional do host.",
        "id-ID": "Akun login pada sistem operasi host.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: SSH_CONNECTIONS_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: SSH_CONNECTIONS_LIST_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    Connections: {
      icon: "link-2",
      order: 0,
      label: {
        "en-US": "Connections",
        "en-GLOBAL": "Connections",
        "de-DE": "Verbindungen",
        "pl-PL": "Połączenia",
        "fr-FR": "Connexions",
        "it-IT": "Connessioni",
        "es-ES": "Conexiones",
        "sk-SK": "Pripojenia",
        "hi-IN": "कनेक्शन",
        "pt-BR": "Conexões",
        "id-ID": "Koneksi",
      },
    },
    Linux: {
      icon: "user",
      order: 1,
      label: {
        "en-US": "Linux Users",
        "en-GLOBAL": "Linux Users",
        "de-DE": "Linux-Benutzer",
        "pl-PL": "Użytkownicy Linux",
        "fr-FR": "Utilisateurs Linux",
        "it-IT": "Utenti Linux",
        "es-ES": "Usuarios de Linux",
        "sk-SK": "Používatelia Linuxu",
        "hi-IN": "Linux यूज़र",
        "pt-BR": "Usuários Linux",
        "id-ID": "Pengguna Linux",
      },
    },
  },
};
