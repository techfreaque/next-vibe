import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Les applis qui vont avec",
  open: "Essayer vous-même",
  know: "Bon à savoir",
  duties: "Votre comptable et vos données",
  enquiry:
    "Nous aimerions voir ce que {{name}} peut faire pour nous. Notre métier : {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Vous sous-traitez pour d’autres entreprises du bâtiment ?",
          text: "Si c’est votre client qui doit la TVA (§ 13b), vous le choisissez sur la facture. Le logiciel ajoute la mention exigée par la loi. Les acomptes sont déduits de la facture finale.",
        },
        second: {
          title: "La facture électronique devient obligatoire",
          text: "Depuis le 1er janvier 2027, les entreprises allemandes dont le chiffre d’affaires de l’année précédente dépasse 800 000 € doivent envoyer des factures électroniques à leurs clients professionnels. Les autres suivent en 2028. {{name}} crée des fichiers ZUGFeRD et XRechnung.",
        },
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il importe les catalogues DATANORM 4 et 5, mais pas les fichiers GAEB. Il ne fait pas encore non plus les métrés. S’il vous en faut un, dites-le dans votre demande.",
        },
      },
      townHall: {
        first: {
          title: "Les factures électroniques de vos fournisseurs",
          text: "Importez les fichiers XRechnung, ou reprenez-les directement d’un e-mail. Le montant est déjà rempli.",
        },
      },
      office: {
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il ne calcule pas les honoraires réglementés des avocats ou architectes allemands (RVG, HOAI) et ne se connecte pas à la messagerie des avocats beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Des factures qu’un logiciel sait lire",
          text: "Chaque facture PDF embarque ses données : le logiciel de votre client la lit et personne n’a rien à ressaisir. En Autriche, la facture électronique n’est obligatoire que si vous travaillez pour l’État fédéral.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "La facture électronique devient obligatoire",
          text: "Les assujettis à la TVA en Slovaquie doivent s’envoyer des factures électroniques à partir du {{from}}. {{name}} crée le fichier. Il vous faut encore un service certifié pour le transmettre.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Artisans",
      /** Leads from the example on the start page to this page. */
      more: "Plus pour les artisans",
      pageTitle: "{{name}} pour les artisans",
      hook: "Le papier était resté dans le fourgon.",
      text: "Devis, commande, heures, fournitures, facture : un seul dossier au même endroit, du bureau au chantier.",
      things: {
        first: {
          title: "D’abord le devis",
          text: "Le Garage Lindret le reçoit par e-mail et l’accepte directement. Le devis devient commande, sans rien ressaisir.",
        },
        second: {
          title: "Puis les heures",
          text: "Mehmet et Théo les saisissent sur leur téléphone, chez le Garage Lindret. Les heures non facturées restent sur la liste jusqu’à la facture.",
        },
        third: {
          title: "Et enfin la facture",
          text: "La commande ou les heures deviennent la facture du Garage Lindret. Quand l’argent arrive, vous le rapprochez ici.",
        },
      },
      know: {
        first: {
          title: "Vous sous-traitez pour d’autres entreprises du bâtiment ?",
          text: "Si c’est votre client qui doit la TVA (autoliquidation), vous le choisissez sur la facture. Le logiciel ajoute la mention exigée par la loi. Les acomptes sont déduits de la facture finale.",
        },
        second: {
          title: "Des factures qu’un logiciel sait lire",
          text: "Chaque facture PDF embarque ses données : le logiciel de votre client la lit et personne n’a rien à ressaisir. L’obligation d’envoyer des factures électroniques dépend de votre pays.",
        },
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il n’importe pas les fichiers d’appels d’offres. Il ne fait pas encore non plus les métrés. S’il vous en faut un, dites-le dans votre demande.",
        },
      },
    },
    townHall: {
      name: "Mairie",
      /** Leads from the example on the start page to this page. */
      more: "Plus pour les mairies",
      pageTitle: "{{name}} pour les mairies",
      hook: "Mais qui a la clé, au juste ?",
      text: "Délibérations, contrats, clés : dans chaque mairie, une seule personne sait. Et elle est en congés.",
      things: {
        first: {
          title: "Le conseil vote un nouveau lampadaire",
          text: "L’aire de jeux est trop sombre. La délibération devient une tâche avec un nom et une date. Au prochain conseil, vous savez dire si le lampadaire est posé.",
        },
        second: {
          title: "Sabine Collet veut des congés",
          text: "Elle demande, vous validez, c’est fait. Le lampadaire doit être posé avant son départ, et la même liste montre qui d’autre est absent.",
        },
        third: {
          title: "Le lampadaire est posé, voici la facture",
          text: "Clarté & Courant est payé dès que vous validez. D’ici là, la facture attend ici, avec le montant et l’échéance.",
        },
      },
      know: {
        first: {
          title: "Les factures électroniques de vos fournisseurs",
          text: "Importez le fichier, ou reprenez-le directement d’un e-mail. Le montant est déjà rempli.",
        },
        second: {
          title: "Où sont vos données",
          text: "Sur un système rien qu’à vous, chez nous en Allemagne, ou sur votre propre serveur dans vos murs. Nous signons un contrat de sous-traitance au sens du RGPD avant de recevoir la moindre donnée.",
        },
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il ne se connecte pas aux logiciels de budget et de trésorerie communaux, et il n’y a pas de module pour les marchés publics.",
        },
      },
    },
    office: {
      name: "Bureaux",
      /** Leads from the example on the start page to this page. */
      more: "Plus pour les bureaux",
      pageTitle: "{{name}} pour les bureaux",
      hook: "C’est dans le contrat. Mais lequel ?",
      text: "Pour les bureaux d’études, les agences, les cabinets et tous ceux qui ont plus de dossiers que d’étagères.",
      things: {
        first: {
          title: "C’est dans le contrat. Et il est ici.",
          text: "Téléphone, photocopieur, base de données : une seule liste avec le prestataire, le coût et l’échéance. Pas de classeur, et personne à aller demander.",
        },
        second: {
          title: "Quand peut-on en sortir ?",
          text: "Vous demandez quand vous pouvez résilier le téléphone. L’IA vérifie la liste et vous montre où elle a trouvé la réponse.",
        },
        third: {
          title: "L’échéance vient à vous",
          text: "Vous êtes prévenu avant que le contrat de téléphone soit reconduit. Même quand personne n’y pense.",
        },
      },
      know: {
        first: {
          title: "Ce que l’IA peut voir",
          text: "Le fournisseur du modèle voit votre question et ce que l’IA consulte pour y répondre. Vous décidez quels modèles sont autorisés. Tout le reste fonctionne sans l’IA.",
        },
        second: {
          title: "Facturer à l’heure",
          text: "Fixez le taux horaire par projet, ou pour certaines heures si vous voulez. Les heures non facturées deviennent un brouillon de facture.",
        },
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il ne calcule pas les honoraires réglementés des avocats ou des architectes et ne se connecte pas aux messageries des tribunaux.",
        },
      },
    },
    security: {
      name: "Sécurité informatique",
      /** Leads from the example on the start page to this page. */
      more: "Plus pour la sécurité informatique",
      pageTitle: "{{name}} pour la sécurité informatique",
      hook: "Le rapport d’audit dort dans un tiroir.",
      text: "Ici, chaque constat devient une tâche avec un nom et une échéance. Rien n’attend le prochain audit.",
      things: {
        first: {
          title: "Chaque constat a son responsable",
          text: "Le rapport d’audit dit : vieux comptes administrateur. Emre Kaya doit les désactiver. La date est là, et chacun voit où on en est.",
        },
        second: {
          title: "À sept heures, l’IA vérifie",
          text: "Chaque matin, elle passe en revue ce qui reste ouvert. Si les comptes ne sont toujours pas désactivés, ils sont sur la liste.",
        },
        third: {
          title: "Puis elle relance Emre Kaya",
          text: "L’e-mail est rédigé et attend votre accord. Vous décidez pour quoi l’IA doit d’abord demander. Essayez.",
        },
      },
      know: {
        first: {
          title: "Dans vos locaux, si vous voulez",
          text: "Il tourne sur votre propre serveur, ou sur un serveur que nous exploitons rien que pour vous. Le code source est ouvert : votre équipe peut le lire avant de s’en servir.",
        },
        second: {
          title: "Quelqu’un quitte l’équipe",
          text: "Supprimez son compte, et son accès à toutes vos données s’arrête avec.",
        },
        missing: {
          title: "Ce qu’il ne fait pas encore",
          text: "Il n’importe pas tout seul les résultats de scanners. Dites-nous lequel vous utilisez, et nous construisons l’import.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Une journée sur le chantier.",
      text: "Qui va où, c’est décidé le vendredi. Combien de temps ça a pris, c’est noté le soir même.",
      office: "Au bureau",
      plan: {
        when: "Le vendredi",
        title: "La semaine est prête.",
        text: "Quelqu’un est prévu à deux endroits ou en congé ? C’est écrit en rouge, avant que quelqu’un n’attende pour rien.",
      },
      start: {
        title: "{{name}} sait où aller.",
        text: "Sa semaine est sur son téléphone. Aujourd’hui : {{customer}}, jusqu’à {{until}}.",
      },
      end: {
        title: "La journée est finie.",
        text: "Début, fin, pause. Le programme calcule : {{hours}} heures.",
      },
      pause: {
        title: "Et la pause ?",
        text: "Dès {{hours}} heures de travail, {{minutes}} minutes de pause sont obligatoires. Si elles manquent, le programme le dit.",
      },
      open: {
        title: "Aucune heure ne se perd.",
        text: "Ce qui n’est pas encore facturé reste sur la liste.",
      },
    },
    office: {
      title: "Chaque contrat a\nson dernier jour.",
      text: "Si vous le ratez, vous continuez à payer. Le programme le calcule et vous prévient avant.",
      by: "À résilier avant le {{date}}",
    },
    security: {
      title: "Qui a fait quoi,\net quand ?",
      text: "Au prochain audit, quelqu’un posera la question. Chaque étape est notée avec le nom, le jour et l’heure. Celles de l’IA aussi.",
      progress:
        "Trois comptes sur cinq sont bloqués. La comptabilité a encore besoin des deux autres jusqu’à la fin de la semaine.",
      check:
        "Deux comptes sont encore ouverts. Le rappel est rédigé et attend un oui.",
    },
    townHall: {
      title: "Du vote\nau lampadaire.",
      text: "L’aire de jeux est dans le noir. Le conseil vote. Et après ?",
      order: {
        title: "Le lampadaire est commandé",
        text: "Prix, quantité et date de livraison sont dans la commande. Pour savoir quand il arrive, il suffit de regarder.",
      },
      after: "Et à la prochaine séance, vous direz juste : il est allumé.",
    },
  },
};
