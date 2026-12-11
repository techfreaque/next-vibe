/**
 * Category definition for the Subscription admin module.
 * Covers subscription statistics, credit purchases, and referral administration.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { SUBSCRIPTION_DASHBOARD_ALIAS } from "@/subscription/dashboard/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "./admin/list/constants";
import { SubscriptionFocus } from "./admin/list/enum";

export const category: CategoryDefinition = {
  searchTerms: {
    [SUBSCRIPTION_ADMIN_LIST_ALIAS]: {
      en: [
        "cancellations",
        "who cancelled",
        "cancelled subscriptions",
        "churn",
      ],
      de: [
        "kündigungen",
        "wer hat gekündigt",
        "gekündigte abos",
        "abo kündigungen",
      ],
      pl: ["anulowania", "anulowane subskrypcje", "rezygnacje"],
      es: ["cancelaciones", "suscripciones canceladas", "bajas"],
      fr: ["résiliations", "abonnements résiliés", "désabonnements"],
      it: ["disdette", "abbonamenti disdetti", "cancellazioni"],
      sk: ["zrušenia", "zrušené predplatné", "odhlásenia"],
      hi: ["कैंसिलेशन", "कैंसिल सब्सक्रिप्शन", "किसने कैंसिल किया"],
      pt: ["cancelamentos", "assinaturas canceladas", "quem cancelou"],
      id: ["pembatalan", "langganan dibatalkan", "siapa yang membatalkan"],
    },
  },
  key: "subscriptions",
  job: "get-paid",
  space: "subscriptions",
  label: menuLabel({
    en: "Subscriptions",
    de: "Abos",
    pl: "Subskrypcje",
    fr: "Abonnements",
    it: "Abbonamenti",
    es: "Suscripciones",
    sk: "Predplatné",
    hi: "सब्सक्रिप्शन",
    pt: "Assinaturas",
    id: "Langganan",
  }),
  description: {
    "en-US": "Find active plans, renewals and cancellations.",
    "en-GLOBAL": "Find active plans, renewals and cancellations.",
    "de-DE": "Sehen Sie aktive Abos, Verlängerungen und Kündigungen ein.",
    "pl-PL": "Sprawdź aktywne plany, odnowienia i rezygnacje.",
    "fr-FR":
      "Consultez les abonnements actifs, les renouvellements et les résiliations.",
    "it-IT": "Consulti i piani attivi, i rinnovi e le disdette.",
    "es-ES":
      "Consulte los planes activos, las renovaciones y las cancelaciones.",
    "sk-SK": "Skontrolujte aktívne predplatné, obnovenia a zrušenia.",
    "hi-IN": "एक्टिव प्लान, रिन्यूअल और कैंसलेशन खोजें।",
    "pt-BR": "Consulte planos ativos, renovações e cancelamentos.",
    "id-ID": "Lihat paket aktif, perpanjangan, dan pembatalan.",
  },
  group: "billing",
  icon: "refresh-cw",
  order: 1,
  launcher: { group: "customers", order: 6 },
  appHome: ["subscription-dashboard", "subscription-admin-list"],
  landing: {
    summary: {
      alias: "platform-summary",
      scope: "platform",
      args: { section: "subscriptions" },
      progressive: true,
    },
    destinations: [
      "subscription-admin-list",
      "subscription-admin-stats",
      "subscription-admin-purchases",
      "products-catalog-list",
    ],
    destinationDescriptions: {
      "subscription-admin-list": {
        "en-US": "Find a customer’s plan, status and next payment date.",
        "en-GLOBAL": "Find a customer’s plan, status and next payment date.",
        "de-DE":
          "Tarif, Status und nächsten Zahlungstermin eines Kunden finden.",
        "pl-PL": "Znajdź plan klienta, stan subskrypcji i termin płatności.",
        "fr-FR":
          "Retrouvez la formule d’un client, son statut et son prochain paiement.",
        "it-IT":
          "Trova il piano del cliente, lo stato e la data del prossimo pagamento.",
        "es-ES":
          "Encuentra el plan del cliente, su estado y la fecha del próximo cobro.",
        "sk-SK": "Nájdite program zákazníka, jeho stav a dátum ďalšej platby.",
        "hi-IN": "ग्राहक का प्लान, उसकी स्थिति और अगले भुगतान की तारीख खोजें।",
        "pt-BR":
          "Consulte o plano, o status e a data do próximo pagamento do cliente.",
        "id-ID":
          "Lihat paket pelanggan, statusnya, dan tanggal pembayaran berikutnya.",
      },
      "subscription-admin-stats": {
        "en-US": "How many subscriptions are active, in trial or past due?",
        "en-GLOBAL": "How many subscriptions are active, in trial or past due?",
        "de-DE":
          "Wie viele Abos sind aktiv, in der Testphase oder im Rückstand?",
        "pl-PL":
          "Ile subskrypcji jest aktywnych, próbnych lub z zaległą płatnością?",
        "fr-FR":
          "Combien d’abonnements sont actifs, à l’essai ou en retard de paiement ?",
        "it-IT":
          "Quanti abbonamenti sono attivi, in prova o con pagamenti in ritardo?",
        "es-ES":
          "¿Cuántas suscripciones están activas, en prueba o con pagos atrasados?",
        "sk-SK":
          "Koľko predplatných je aktívnych, v skúšobnej dobe alebo po splatnosti?",
        "hi-IN":
          "कितने सब्सक्रिप्शन चालू हैं, कितने आज़माइश पर हैं और कितनों का भुगतान बाकी है?",
        "pt-BR":
          "Quantas assinaturas estão ativas, em teste ou com pagamento atrasado?",
        "id-ID":
          "Berapa langganan yang aktif, dalam masa uji coba, atau menunggak?",
      },
      "subscription-admin-purchases": {
        "en-US": "Every credit pack bought, by whom and when.",
        "en-GLOBAL": "Every credit pack bought, by whom and when.",
        "de-DE": "Jedes gekaufte Credit-Paket, mit Käufer und Datum.",
        "pl-PL": "Każdy kupiony pakiet kredytów: kto i kiedy.",
        "fr-FR": "Chaque pack de crédits acheté, par qui et quand.",
        "it-IT": "Ogni pacchetto di crediti acquistato, da chi e quando.",
        "es-ES": "Cada paquete de créditos comprado, por quién y cuándo.",
        "sk-SK": "Každý kúpený balík kreditov, kto a kedy.",
        "hi-IN": "हर खरीदा गया क्रेडिट पैक, किसने और कब।",
        "pt-BR": "Veja quem comprou cada pacote de créditos e quando.",
        "id-ID": "Lihat pembeli dan tanggal pembelian setiap paket kredit.",
      },
      "products-catalog-list": {
        "en-US": "The plans and credit packs customers can buy.",
        "en-GLOBAL": "The plans and credit packs customers can buy.",
        "de-DE": "Die Tarife und Credit-Pakete, die Kunden kaufen können.",
        "pl-PL": "Plany i pakiety kredytów dostępne dla klientów.",
        "fr-FR": "Les offres et packs de crédits proposés aux clients.",
        "it-IT": "I piani e i pacchetti di crediti acquistabili dai clienti.",
        "es-ES":
          "Los planes y paquetes de créditos que pueden comprar los clientes.",
        "sk-SK": "Plány a balíky kreditov, ktoré si zákazníci môžu kúpiť.",
        "hi-IN": "वे प्लान और क्रेडिट पैक जो कस्टमर खरीद सकते हैं।",
        "pt-BR": "Planos e pacotes de créditos disponíveis para compra.",
        "id-ID": "Paket langganan dan paket kredit yang bisa dibeli pelanggan.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: SUBSCRIPTION_ADMIN_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: SUBSCRIPTION_DASHBOARD_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: 0,
      label: appMenuWords.overview,
      items: ["subscription-dashboard"],
    },
    appMenuSubscriptions: {
      icon: "refresh-cw",
      order: 2,
      label: menuLabel({
        en: "Subscriptions",
        de: "Abos",
        pl: "Subskrypcje",
        fr: "Abonnements",
        it: "Abbonamenti",
        es: "Suscripciones",
        sk: "Predplatné",
        hi: "सब्सक्रिप्शन",
        pt: "Assinaturas",
        id: "Langganan",
      }),
      items: [
        "subscription-admin-list",
        "subscription-admin-stats",
        "subscription-admin-purchases",
        "subscription_company_companyId_list_GET",
      ],
    },
    appMenuCancellations: {
      icon: "x-circle",
      order: 3,
      label: menuLabel({
        en: "Cancellations",
        de: "Kündigungen",
        pl: "Anulowania",
        fr: "Résiliations",
        it: "Disdette",
        es: "Cancelaciones",
        sk: "Zrušenia",
        hi: "कैंसिलेशन",
        pt: "Cancelamentos",
        id: "Pembatalan",
      }),
      items: [
        {
          alias: SUBSCRIPTION_ADMIN_LIST_ALIAS,
          args: { "searchFilters.focus": SubscriptionFocus.CANCELED_RECENTLY },
          label: menuLabel({
            en: "Canceled in the last 7 days",
            de: "In den letzten 7 Tagen gekündigt",
            pl: "Anulowane w ostatnich 7 dniach",
            fr: "Résiliés ces 7 derniers jours",
            it: "Disdetti negli ultimi 7 giorni",
            es: "Canceladas en los últimos 7 días",
            sk: "Zrušené za posledných 7 dní",
            hi: "पिछले 7 दिन में कैंसिल",
            pt: "Canceladas nos últimos 7 dias",
            id: "Dibatalkan dalam 7 hari terakhir",
          }),
        },
      ],
    },
    Subscriptions: {
      icon: "refresh-cw",
      order: 0,
      label: {
        "en-US": "Subscriptions",
        "en-GLOBAL": "Subscriptions",
        "de-DE": "Abonnements",
        "pl-PL": "Subskrypcje",
        "fr-FR": "Abonnements",
        "it-IT": "Abbonamenti",
        "es-ES": "Suscripciones",
        "sk-SK": "Predplatné",
        "hi-IN": "सब्सक्रिप्शन",
        "pt-BR": "Assinaturas",
        "id-ID": "Langganan",
      },
    },
    Management: {
      icon: "settings-2",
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
    subscriptionAnalytics: {
      icon: "bar-chart-2",
      order: 2,
      label: {
        "en-US": "Analytics",
        "en-GLOBAL": "Analytics",
        "de-DE": "Analytik",
        "pl-PL": "Analityka",
        "fr-FR": "Analytique",
        "it-IT": "Analisi",
        "es-ES": "Analítica",
        "sk-SK": "Analytika",
        "hi-IN": "एनालिटिक्स",
        "pt-BR": "Análises",
        "id-ID": "Analitik",
      },
    },
  },
};
