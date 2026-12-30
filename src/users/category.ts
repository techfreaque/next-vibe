import type {
  CategoryDefinition,
  RecordSearchDestination,
} from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { USERS_CREATE_ALIAS } from "./create/constants";
import { USERS_LIST_ALIAS } from "./list/constants";
import type directory from "./list/definition";
import { USERS_STATS_ALIAS } from "./stats/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "users-list": {
      en: {
        title: "Users",
        description: "Find a user account and review its activity.",
      },
      de: {
        title: "Nutzer",
        description:
          "Finde Nutzer über ihre E-Mail-Adresse und sieh dir ihre Käufe an.",
      },
      pl: {
        title: "Użytkownicy",
        description: "Znajdź konto użytkownika i sprawdź jego aktywność.",
      },
      es: {
        title: "Usuarios",
        description: "Busca una cuenta de usuario y revisa su actividad.",
      },
      fr: {
        title: "Utilisateurs",
        description: "Recherchez un compte et consultez son activité.",
      },
      it: {
        title: "Utenti",
        description: "Cerca un account utente e controllane l’attività.",
      },
      sk: {
        title: "Používatelia",
        description: "Nájdite používateľský účet a skontrolujte jeho aktivitu.",
      },
      hi: {
        title: "यूज़र",
        description: "यूज़र का खाता और उसकी गतिविधि देखें।",
      },
      pt: {
        title: "Usuários",
        description: "Encontre uma conta de usuário e veja sua atividade.",
      },
      id: {
        title: "Pengguna",
        description: "Temukan akun pengguna dan lihat aktivitasnya.",
      },
    },
    "users-create": {
      en: {
        title: "Create app account",
        description: "Create a user account for this app.",
      },
      de: {
        title: "App-Konto erstellen",
        description: "Lege ein Benutzerkonto für diese App an.",
      },
      pl: {
        title: "Utwórz konto w aplikacji",
        description: "Załóż użytkownikowi konto w tej aplikacji.",
      },
      es: {
        title: "Crear cuenta en la aplicación",
        description: "Da de alta una cuenta de usuario en esta aplicación.",
      },
      fr: {
        title: "Créer un compte dans l’application",
        description: "Ajoutez un compte utilisateur à cette application.",
      },
      it: {
        title: "Crea un account nell’app",
        description: "Registra un utente in questa applicazione.",
      },
      sk: {
        title: "Vytvoriť účet v aplikácii",
        description: "Založte používateľovi účet v tejto aplikácii.",
      },
      hi: {
        title: "ऐप खाता बनाएँ",
        description: "इस ऐप में किसी यूज़र का नया खाता बनाएँ।",
      },
      pt: {
        title: "Criar conta no aplicativo",
        description: "Cadastre uma conta de usuário neste aplicativo.",
      },
      id: {
        title: "Buat akun aplikasi",
        description: "Daftarkan akun pengguna di aplikasi ini.",
      },
    },
  },
  searchTerms: {
    "users-create": {
      en: ["create user", "new user account", "add an app user"],
      de: [
        "benutzer erstellen",
        "benutzerkonto anlegen",
        "app konto erstellen",
      ],
      pl: ["utwórz użytkownika", "nowe konto w aplikacji"],
      es: ["crear usuario", "nueva cuenta de usuario"],
      fr: ["créer un utilisateur", "nouveau compte utilisateur"],
      it: ["crea utente", "nuovo account utente"],
      sk: ["vytvoriť používateľa", "nový používateľský účet"],
      hi: ["यूज़र बनाएँ", "नया ऐप खाता"],
      pt: ["criar usuário", "nova conta de usuário"],
      id: ["buat pengguna", "akun aplikasi baru"],
    },
    "users-list": {
      en: ["users", "user management", "user accounts", "customer accounts"],
      de: [
        "benutzer",
        "nutzer",
        "konten",
        "benutzerverwaltung",
        "kundenkonten",
      ],
      pl: ["użytkownicy", "konta użytkowników", "zarządzanie użytkownikami"],
      es: ["usuarios", "cuentas de usuario", "gestión de usuarios"],
      fr: ["utilisateurs", "comptes utilisateurs", "gestion des utilisateurs"],
      it: ["utenti", "account utente", "gestione utenti"],
      sk: ["používatelia", "používateľské účty", "správa používateľov"],
      hi: ["यूज़र", "यूज़र खाते", "उपयोगकर्ता प्रबंधन"],
      pt: [
        "usuários",
        "utilizadores",
        "contas de usuário",
        "contas de utilizador",
        "gestão de usuários",
      ],
      id: ["pengguna", "akun pengguna", "kelola pengguna"],
    },
  },
  key: "usersDirectory",
  job: "help-customer",
  space: "directory",
  group: "people",
  icon: "user",
  order: 5,
  launcher: { group: "customers", order: 5 },
  appHome: ["users-list"],
  adminPathPrefixes: ["users"],
  label: {
    "en-US": "Users",
    "de-DE": "Nutzer",
    "pl-PL": "Użytkownicy",
    "fr-FR": "Utilisateurs",
    "it-IT": "Utenti",
    "es-ES": "Usuarios",
    "sk-SK": "Používatelia",
    "hi-IN": "यूज़र",
    "pt-BR": "Usuários",
    "id-ID": "Pengguna",
    "en-GLOBAL": "Users",
  },
  description: {
    "en-US": "Find people, review access and manage user accounts.",
    "de-DE":
      "Suche nach Nutzern, prüfe ihre Zugriffsrechte und verwalte ihre Konten.",
    "pl-PL": "Wyszukuj użytkowników i zarządzaj ich kontami oraz dostępem.",
    "fr-FR":
      "Recherchez des utilisateurs et gérez leurs comptes et leurs accès.",
    "it-IT":
      "Cerca gli utenti, controlla i loro permessi e gestisci gli account.",
    "es-ES": "Busca usuarios, revisa sus permisos y gestiona sus cuentas.",
    "sk-SK": "Vyhľadajte používateľov a spravujte ich účty a prístupové práva.",
    "hi-IN": "लोग खोजें, एक्सेस देखें और यूज़र अकाउंट मैनेज करें।",
    "pt-BR": "Encontre usuários, confira permissões e gerencie contas.",
    "id-ID": "Cari pengguna, periksa hak akses, dan kelola akun.",
    "en-GLOBAL": "Find people, review access and manage user accounts.",
  },
  landing: {
    summary: { alias: "users-admin-summary", scope: "platform" },
    destinations: [USERS_LIST_ALIAS, USERS_STATS_ALIAS],
    actions: [USERS_CREATE_ALIAS],
    destinationDescriptions: {
      "users-list": {
        "en-US":
          "Every account with what it paid, spends and when it was last active.",
        "en-GLOBAL":
          "Every account with what it paid, spends and when it was last active.",
        "de-DE": "Alle Konten mit Zahlungen, Verbrauch und letzter Aktivität.",
        "pl-PL": "Każde konto z wpłatami, wydatkami i ostatnią aktywnością.",
        "fr-FR":
          "Chaque compte avec ses paiements, sa consommation et sa dernière activité.",
        "it-IT": "Ogni account con pagamenti, consumi e ultima attività.",
        "es-ES":
          "Cada cuenta con lo que pagó, lo que gasta y su última actividad.",
        "sk-SK": "Každý účet s platbami, spotrebou a poslednou aktivitou.",
        "hi-IN": "हर अकाउंट, उसका पेमेंट, खर्च और आखिरी बार एक्टिव होने का समय।",
        "pt-BR":
          "Veja quanto cada conta pagou, quanto gasta e quando esteve ativa pela última vez.",
        "id-ID":
          "Lihat pembayaran, pengeluaran, dan waktu terakhir aktif untuk tiap akun.",
      },
      "users-stats": {
        "en-US": "Who signed up, from where, and who stayed and paid.",
        "en-GLOBAL": "Who signed up, from where, and who stayed and paid.",
        "de-DE":
          "Sieh, wer sich registriert hat, woher die Nutzer kamen, wer aktiv blieb und wer bezahlt hat.",
        "pl-PL": "Kto się zarejestrował, skąd, kto został i kto zapłacił.",
        "fr-FR": "Qui s’est inscrit, d’où, et qui est resté et a payé.",
        "it-IT": "Chi si è iscritto, da dove, e chi è rimasto e ha pagato.",
        "es-ES": "Quién se registró, desde dónde, y quién se quedó y pagó.",
        "sk-SK": "Kto sa zaregistroval, odkiaľ a kto zostal a zaplatil.",
        "hi-IN": "किसने साइन अप किया, कहाँ से, और कौन रुका और पेमेंट किया।",
        "pt-BR":
          "Veja quem se cadastrou e de onde veio. Confira quem continuou usando a plataforma e pagou.",
        "id-ID":
          "Lihat siapa yang mendaftar, dari mana asalnya, dan siapa yang tetap aktif dan membayar.",
      },
    },
  },
  createActions: [USERS_CREATE_ALIAS],
  recordSearch: {
    alias: USERS_LIST_ALIAS,
    field: "search",
  } satisfies RecordSearchDestination<typeof directory.GET>,
  defaultEntry: {
    [UserPermissionRole.ADMIN]: USERS_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuUsers: {
      icon: "users",
      order: 0,
      label: menuLabel({
        en: "Users",
        de: "Nutzer",
        pl: "Użytkownicy",
        fr: "Utilisateurs",
        it: "Utenti",
        es: "Usuarios",
        sk: "Používatelia",
        hi: "यूज़र्स",
        pt: "Usuários",
        id: "Pengguna",
      }),
      items: ["users-list"],
    },
    appMenuReports: {
      icon: "bar-chart-2",
      order: 1,
      label: appMenuWords.reports,
      items: ["users-admin-summary", "users-stats"],
    },
    appMenuApiAccess: {
      icon: "key",
      order: 2,
      label: menuLabel({
        en: "API access",
        de: "Schnittstellenzugang",
        pl: "Dostęp do API",
        fr: "Accès API",
        it: "Accesso API",
        es: "Acceso a la API",
        sk: "Prístup k API",
        hi: "API एक्सेस",
        pt: "Acesso à API",
        id: "Akses API",
      }),
      items: [
        {
          alias: "api-unlock-review",
          label: menuLabel({
            en: "ID checks",
            de: "Ausweisprüfungen",
            pl: "Weryfikacje tożsamości",
            fr: "Vérifications d'identité",
            it: "Verifiche d'identità",
            es: "Verificaciones de identidad",
            sk: "Overenia totožnosti",
            hi: "ID जाँच",
            pt: "Verificações de identidade",
            id: "Pemeriksaan ID",
          }),
        },
      ],
    },
  },
};
