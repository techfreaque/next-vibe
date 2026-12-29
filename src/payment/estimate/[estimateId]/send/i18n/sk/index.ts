import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cenové ponuky",
  tags: { payment: "platba", estimate: "cenová ponuka" },
  post: {
    title: "Poslať ponuku alebo zaznamenať odoslanie",
    titleShort: "Poslať ponuku",
    description:
      "Pošlite ponuku zákazníkovi e-mailom alebo zaznačte, že ste ju poslali sami.",
    form: {
      title: "Poslať ponuku",
      description:
        "Pošlite ponuku zákazníkovi e-mailom alebo zaznačte, že ste ju poslali sami.",
    },
    response: { success: "Úspech", message: "Stavová správa" },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Požadované overenie",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre",
      },
      server: { title: "Chyba servera", description: "Interná chyba servera" },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zamietnutý",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Cenová ponuka sa nenašla",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie je možné vykonať akciu v aktuálnom stave",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Ponuka odoslaná",
      description: "Ponuka odoslaná",
    },
  },
  estimateId: {
    label: "ID cenovej ponuky",
    description: "Cenová ponuka, ktorej sa úkon týka",
  },
  widget: {
    markOnly: "Označiť ako odoslané, bez e-mailu",
    back: "Späť",
    submit: "Poslať e-mailom",
    sent: "Ponuka odoslaná",
    sendNote:
      "Zákazník dostane odkaz, cez ktorý si ponuku prečíta a online ju prijme alebo odmietne. Potom sa už nedá zmeniť.",
  },
  share: {
    emailFailed:
      "Ponuka je označená ako odoslaná, ale e-mail neodišiel. Skopírujte odkaz a pošlite ho sami.",
    emailTo: "Poslať na",
    viewUrl: "Odkaz pre zákazníka",
    emailedTo: "Odoslané na",
    emailed:
      "Ponuka odoslaná na {{email}} s odkazom na prijatie alebo odmietnutie online.",
    noEmail:
      "Neodišiel žiadny e-mail. Skopírujte odkaz, ak má zákazník odpovedať online.",
    copyLink: "Kopírovať odkaz pre zákazníka",
    linkCopied: "Odkaz skopírovaný",
  },
  email: {
    subject: "Cenová ponuka {{number}} od {{company}}",
    text: "{{company}} vám posiela cenovú ponuku {{number}}.\n\nPrečítajte si ju a prijmite alebo odmietnite online:\n{{url}}",
  },
};
