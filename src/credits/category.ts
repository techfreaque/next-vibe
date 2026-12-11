/**
 * Category definition for the Credits module.
 * Covers credit balance, history, purchases, grants, and admin operations.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { CREDIT_USAGE_REPORT_ALIAS } from "./analytics/usage/constants";
import { CREDITS_ALIAS } from "./constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "grant-credits": {
      en: {
        title: "Grant credits",
        description: "Add a credit pack to a user account.",
      },
      de: {
        title: "Guthaben gutschreiben",
        description: "Ein Guthabenpaket auf einem Nutzerkonto gutschreiben.",
      },
      pl: {
        title: "Przyznaj kredyty",
        description: "Dodaj pakiet kredytów do konta użytkownika.",
      },
      es: {
        title: "Otorgar créditos",
        description: "Añade un paquete de créditos a la cuenta de un usuario.",
      },
      fr: {
        title: "Attribuer des crédits",
        description: "Ajoutez un lot de crédits au compte d’un utilisateur.",
      },
      it: {
        title: "Assegna crediti",
        description:
          "Aggiungi un pacchetto di crediti all’account di un utente.",
      },
      sk: {
        title: "Prideliť kredity",
        description: "Pridajte balík kreditov na účet používateľa.",
      },
      hi: {
        title: "क्रेडिट दें",
        description: "यूज़र के खाते में क्रेडिट पैक जोड़ें।",
      },
      pt: {
        title: "Adicionar créditos",
        description: "Adicione um pacote de créditos à conta de um usuário.",
      },
      id: {
        title: "Beri kredit",
        description: "Tambahkan paket kredit ke akun pengguna.",
      },
    },
    "verify-credit-grant": {
      en: {
        title: "Verify credit grant",
        description: "Check the recipient and their recent credit grants.",
      },
      de: {
        title: "Empfänger für Gutschrift prüfen",
        description: "Das Empfängerkonto und bisherige Gutschriften prüfen.",
      },
      pl: {
        title: "Sprawdź odbiorcę kredytów",
        description: "Sprawdź konto odbiorcy i ostatnie przyznane mu kredyty.",
      },
      es: {
        title: "Verificar el destinatario",
        description: "Comprueba la cuenta y los créditos que ha recibido.",
      },
      fr: {
        title: "Vérifier le bénéficiaire",
        description: "Vérifiez le compte et les crédits déjà attribués.",
      },
      it: {
        title: "Verifica il destinatario",
        description: "Controlla l’account e i crediti già assegnati.",
      },
      sk: {
        title: "Overiť príjemcu kreditov",
        description:
          "Skontrolujte účet príjemcu a naposledy pridelené kredity.",
      },
      hi: {
        title: "क्रेडिट पाने वाला खाता जाँचें",
        description: "खाता और हाल में दिए गए क्रेडिट देखें।",
      },
      pt: {
        title: "Verificar quem recebe os créditos",
        description: "Confira a conta e os créditos concedidos recentemente.",
      },
      id: {
        title: "Periksa penerima kredit",
        description: "Cek akun penerima dan kredit yang baru diberikan.",
      },
    },
  },
  searchTerms: {
    "grant-credits": {
      en: [
        "grant credits",
        "add credits",
        "give credits",
        "top up user credits",
      ],
      de: [
        "credits vergeben",
        "guthaben gutschreiben",
        "guthaben hinzufügen",
        "credits hinzufügen",
        "credits gutschreiben",
      ],
      pl: ["przyznaj kredyty", "dodaj kredyty", "doładuj konto użytkownika"],
      es: ["otorgar créditos", "añadir créditos", "asignar créditos"],
      fr: [
        "attribuer des crédits",
        "ajouter des crédits",
        "créditer un compte",
      ],
      it: ["assegna crediti", "aggiungi crediti", "accredita crediti"],
      sk: ["prideliť kredity", "pridať kredity", "pripísať kredity"],
      hi: ["क्रेडिट दें", "क्रेडिट जोड़ें", "यूज़र को क्रेडिट दें"],
      pt: ["adicionar créditos", "atribuir créditos", "creditar uma conta"],
      id: ["beri kredit", "tambah kredit", "isi kredit pengguna"],
    },
  },
  key: "credits",
  job: "help-customer",
  space: "credits",
  label: {
    "en-US": "Credits",
    "en-GLOBAL": "Credits",
    "de-DE": "Guthaben",
    "pl-PL": "Środki",
    "fr-FR": "Crédits",
    "it-IT": "Crediti",
    "es-ES": "Créditos",
    "sk-SK": "Kredity",
    "hi-IN": "क्रेडिट",
    "pt-BR": "Créditos",
    "id-ID": "Kredit",
  },
  description: {
    "en-US": "Review credit purchases, balances and usage.",
    "en-GLOBAL": "Review credit purchases, balances and usage.",
    "de-DE": "Prüfen Sie Guthabenkäufe, Salden und Verbrauch.",
    "pl-PL": "Sprawdź zakupione środki, salda i zużycie.",
    "fr-FR": "Consultez les achats de crédits, les soldes et la consommation.",
    "it-IT": "Consulti gli acquisti di crediti, i saldi e i consumi.",
    "es-ES": "Consulte las compras de créditos, los saldos y el consumo.",
    "sk-SK": "Skontrolujte nákupy kreditov, zostatky a čerpanie.",
    "hi-IN": "क्रेडिट खरीद, बैलेंस और इस्तेमाल देखें।",
    "pt-BR": "Confira compras, saldos e consumo de créditos.",
    "id-ID": "Periksa pembelian, saldo, dan pemakaian kredit.",
  },
  group: "billing",
  icon: "coins",
  order: 8,
  launcher: { group: "customers", order: 7 },
  appHome: ["credit-usage-report"],
  landing: {
    summary: {
      alias: "platform-summary",
      scope: "platform",
      args: { section: "credits" },
      progressive: true,
    },
    destinations: [
      "grant-credits",
      "credit-usage-report",
      "verify-credit-grant",
      "finance-credit-liabilities",
      "anti-farming-report",
      "credits-public-cap",
    ],
    destinationDescriptions: {
      "credit-usage-report": {
        "en-US": "Credit spend by model, feature and provider, with margin.",
        "en-GLOBAL":
          "Credit spend by model, feature and provider, with margin.",
        "de-DE":
          "Credit-Verbrauch nach Modell, Funktion und Anbieter, mit Marge.",
        "pl-PL": "Wydatki kredytów według modelu, funkcji i dostawcy, z marżą.",
        "fr-FR":
          "Dépense de crédits par modèle, fonction et fournisseur, avec la marge.",
        "it-IT":
          "Spesa di crediti per modello, funzione e fornitore, con margine.",
        "es-ES":
          "Gasto de créditos por modelo, función y proveedor, con margen.",
        "sk-SK":
          "Spotreba kreditov podľa modelu, funkcie a poskytovateľa vrátane marže.",
        "hi-IN": "मॉडल, फ़ीचर और प्रोवाइडर के हिसाब से क्रेडिट खर्च, मार्जिन के साथ।",
        "pt-BR":
          "Consumo de créditos por modelo, recurso e provedor, com margem.",
        "id-ID":
          "Lihat pemakaian kredit dan margin per model, fitur, dan penyedia.",
      },
      "verify-credit-grant": {
        "en-US": "Find an account and give it bonus credits.",
        "en-GLOBAL": "Find an account and give it bonus credits.",
        "de-DE": "Konto suchen und Bonus-Credits gutschreiben.",
        "pl-PL": "Znajdź konto i przyznaj mu kredyty bonusowe.",
        "fr-FR": "Trouvez un compte et attribuez-lui des crédits bonus.",
        "it-IT": "Trovi un account e gli assegni crediti bonus.",
        "es-ES": "Busque una cuenta y concédale créditos de bonificación.",
        "sk-SK": "Nájdite účet a prideľte mu bonusové kredity.",
        "hi-IN": "अकाउंट खोजें और उसे बोनस क्रेडिट दें।",
        "pt-BR": "Encontre uma conta e conceda créditos como bônus.",
        "id-ID": "Cari akun dan berikan kredit bonus.",
      },
      "finance-credit-liabilities": {
        "en-US": "Paid credits customers have not used yet.",
        "en-GLOBAL": "Paid credits customers have not used yet.",
        "de-DE": "Bezahlte Credits, die Kunden noch nicht genutzt haben.",
        "pl-PL": "Opłacone kredyty, których klienci jeszcze nie wykorzystali.",
        "fr-FR": "Crédits payés que les clients n’ont pas encore utilisés.",
        "it-IT": "Crediti pagati che i clienti non hanno ancora usato.",
        "es-ES": "Créditos pagados que los clientes aún no han usado.",
        "sk-SK": "Zaplatené kredity, ktoré zákazníci ešte nevyužili.",
        "hi-IN": "खरीदे गए क्रेडिट जो कस्टमर ने अभी इस्तेमाल नहीं किए।",
        "pt-BR": "Créditos comprados que os clientes ainda não usaram.",
        "id-ID": "Kredit yang sudah dibeli pelanggan tetapi belum dipakai.",
      },
      "anti-farming-report": {
        "en-US": "Networks and email domains farming free credits.",
        "en-GLOBAL": "Networks and email domains farming free credits.",
        "de-DE": "Netze und E-Mail-Domains, die Gratis-Credits abgreifen.",
        "pl-PL": "Sieci i domeny e-mail, które wyłudzają darmowe kredyty.",
        "fr-FR":
          "Réseaux et domaines e-mail qui exploitent les crédits gratuits.",
        "it-IT": "Reti e domini email che sfruttano i crediti gratuiti.",
        "es-ES":
          "Redes y dominios de correo que explotan los créditos gratuitos.",
        "sk-SK":
          "Siete a e-mailové domény, ktoré zneužívajú bezplatné kredity.",
        "hi-IN": "फ़्री क्रेडिट की फ़ार्मिंग करने वाले नेटवर्क और ईमेल डोमेन।",
        "pt-BR":
          "Redes e domínios de e-mail que abusam da oferta de créditos grátis.",
        "id-ID":
          "Jaringan dan domain email yang menyalahgunakan pemberian kredit gratis.",
      },
      "credits-public-cap": {
        "en-US": "Today’s free-tier spend against the global cap.",
        "en-GLOBAL": "Today’s free-tier spend against the global cap.",
        "de-DE": "Heutiger Gratis-Verbrauch im Vergleich zum globalen Limit.",
        "pl-PL": "Dzisiejsze zużycie darmowego planu na tle globalnego limitu.",
        "fr-FR": "Dépense gratuite du jour face au plafond global.",
        "it-IT": "Spesa gratuita di oggi rispetto al limite globale.",
        "es-ES": "Gasto gratuito de hoy frente al límite global.",
        "sk-SK": "Dnešná spotreba bezplatnej úrovne oproti globálnemu limitu.",
        "hi-IN": "ग्लोबल लिमिट के मुकाबले आज का फ़्री-टियर खर्च।",
        "pt-BR":
          "Veja quanto do limite global o plano gratuito já consumiu hoje.",
        "id-ID":
          "Bandingkan pengeluaran layanan gratis hari ini dengan batas global.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: CREDIT_USAGE_REPORT_ALIAS,
    [UserPermissionRole.CUSTOMER]: CREDITS_ALIAS,
    [UserPermissionRole.PUBLIC]: CREDITS_ALIAS,
  },
  subcategories: {
    appMenuUsage: {
      icon: "bar-chart-2",
      order: 0,
      label: menuLabel({
        en: "Usage",
        de: "Verbrauch",
        pl: "Zużycie",
        fr: "Consommation",
        it: "Consumo",
        es: "Consumo",
        sk: "Spotreba",
        hi: "इस्तेमाल",
        pt: "Consumo",
        id: "Pemakaian",
      }),
      items: [
        {
          alias: "credit-usage-report",
          label: menuLabel({
            en: "Credit usage",
            de: "Credit-Verbrauch",
            pl: "Zużycie kredytów",
            fr: "Consommation de crédits",
            it: "Consumo crediti",
            es: "Consumo de créditos",
            sk: "Spotreba kreditov",
            hi: "क्रेडिट उपयोग",
            pt: "Uso de créditos",
            id: "Pemakaian kredit",
          }),
        },
      ],
    },
    appMenuGrant: {
      icon: "gift",
      order: 1,
      label: menuLabel({
        en: "Give credits",
        de: "Gutschreiben",
        pl: "Przyznaj kredyty",
        fr: "Attribuer des crédits",
        it: "Assegna crediti",
        es: "Asignar créditos",
        sk: "Pripísať kredity",
        hi: "क्रेडिट दें",
        pt: "Conceder créditos",
        id: "Berikan kredit",
      }),
      items: [
        "grant-credits",
        {
          alias: "verify-credit-grant",
          label: menuLabel({
            en: "Check a grant",
            de: "Gutschrift prüfen",
            pl: "Sprawdź przyznanie",
            fr: "Vérifier un crédit",
            it: "Verifica un accredito",
            es: "Comprobar una concesión",
            sk: "Overiť pridelenie",
            hi: "ग्रांट जाँचें",
            pt: "Verificar concessão",
            id: "Periksa pemberian",
          }),
        },
      ],
    },
    appMenuLimits: {
      icon: "shield",
      order: 2,
      label: menuLabel({
        en: "Limits",
        de: "Limits",
        pl: "Limity",
        fr: "Limites",
        it: "Limiti",
        es: "Límites",
        sk: "Limity",
        hi: "लिमिट",
        pt: "Limites",
        id: "Batas",
      }),
      items: [
        "credits-public-cap",
        {
          alias: "anti-farming-report",
          label: menuLabel({
            en: "Free-credit abuse",
            de: "Missbrauch von Gratis-Credits",
            pl: "Nadużycia darmowych kredytów",
            fr: "Abus de crédits gratuits",
            it: "Abusi dei crediti gratuiti",
            es: "Abuso de créditos gratis",
            sk: "Zneužívanie kreditov zdarma",
            hi: "फ़्री क्रेडिट का दुरुपयोग",
            pt: "Abuso de créditos grátis",
            id: "Penyalahgunaan kredit gratis",
          }),
        },
      ],
    },
    Credits: {
      icon: "coins",
      order: 0,
      label: {
        "en-US": "Credits",
        "en-GLOBAL": "Credits",
        "de-DE": "Guthaben",
        "pl-PL": "Środki",
        "fr-FR": "Crédits",
        "it-IT": "Crediti",
        "es-ES": "Créditos",
        "sk-SK": "Kredity",
        "hi-IN": "क्रेडिट",
        "pt-BR": "Créditos",
        "id-ID": "Kredit",
      },
      // inherits parent defaultEntry (credits-balance)
    },
    Management: {
      icon: "shield",
      order: 1,
      label: {
        "en-US": "Management",
        "en-GLOBAL": "Management",
        "de-DE": "Verwaltung",
        "pl-PL": "Zarządzanie",
        "fr-FR": "Gestion",
        "it-IT": "Gestione",
        "es-ES": "Gestión",
        "sk-SK": "Správa",
        "hi-IN": "मैनेजमेंट",
        "pt-BR": "Gestão",
        "id-ID": "Pengelolaan",
      },
    },
  },
};
