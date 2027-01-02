import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} applis.\nEt de la place pour les vôtres.",
  text: "Elles sont toutes là dès le premier jour, sans supplément. Désactivez celles qui ne vous servent pas.",
  metaTitle: "Toutes les applis {{name}}",
  metaDescription:
    "{{count}} applis pour les factures, la comptabilité, les achats, le stock, les projets et le personnel. Toutes comprises, quel que soit votre effectif.",
  pageTitle: "{{app}} : {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Essayer vous-même",
  all: "Toutes les applis",
  worksWith: "Fonctionne avec",
  duties: "Bon à savoir",
  enquiry: "L’appli {{app}} nous intéresse.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Tout pour votre expert-comptable",
        text: "Un seul téléchargement au format DATEV, écritures et pièces comprises. Il vous dit d’abord ce qui manque encore.",
      },
    },
    tax: {
      DE_USTVA: {
        answer:
          "La TVA tirée de votre propre comptabilité, avec ses échéances.",
        title: "Préparer la déclaration de TVA",
        text: "TVA encaissée, TVA payée et la différence. Plus le fichier à déposer sur le portail fiscal allemand.",
      },
      AT_UVA: {
        answer:
          "La TVA tirée de votre propre comptabilité, avec ses échéances.",
        title: "Préparer la déclaration UVA",
        text: "TVA encaissée, TVA payée et la différence, chacune avec son numéro de case pour FinanzOnline.",
      },
      SK_DPH: {
        answer:
          "La TVA tirée de votre propre comptabilité, avec ses échéances.",
        title: "Préparer la déclaration de TVA",
        text: "TVA encaissée, TVA payée et la différence, ligne par ligne comme sur le formulaire. Plus l’état de contrôle en fichier.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Le contrat de téléphone, il faut l’arrêter.",
      done: "Résiliation notée. Le courrier reste à envoyer.",
    },
    cash: {
      text: "La Boulangerie Soleillant a payé en espèces.",
      done: "Paiement enregistré.",
    },
    delivery: {
      text: "Le câble est arrivé. Mais tout y est ?",
      done: "Ce qui est arrivé est en stock.",
    },
    expense: {
      text: "Julien a payé le gazole de sa poche.",
      done: "Gazole validé.",
    },
    handover: {
      text: "Le comptable attend la compta.",
      done: "Le fichier pour le comptable est prêt.",
    },
    logHours: {
      text: "Julien a passé 3 h chez Mme Bernier. Rien de noté.",
      done: "3 heures enregistrées.",
    },
    newNumber: {
      text: "Câbles du Nordet change de numéro : {{phone}}.",
      done: "Nouveau numéro enregistré.",
    },
    nextCall: {
      text: "La Ferme du Creux-Joli a appelé. Avant d’oublier …",
      done: "Appel noté.",
    },
    payBill: {
      text: "Câbles du Nordet est payé. Seule la banque le sait.",
      done: "Marquée comme payée.",
    },
    price: {
      text: "La prise blanche augmente.",
      done: "Le nouveau prix est en place.",
    },
    vatReturn: {
      text: "Le fisc attend la déclaration de TVA.",
      done: "Le fichier pour ELSTER est prêt.",
    },
  },
  items: {
    businessDocuments: {
      question: "Qui vous doit encore de l’argent ?",
      answer:
        "Faites vos factures, voyez qui n’a pas payé et relancez poliment.",
      things: {
        first: {
          title: "Voir ce qui reste dû",
          text: "Chaque facture avec son montant, son échéance et le reste à payer. Les retards sautent aux yeux.",
        },
        second: {
          title: "Relancer aimablement",
          text: "L’IA rédige. Vous relisez et vous dites oui.",
        },
        third: {
          title: "Savoir ce qui est réglé",
          text: "Quand l’argent arrive, vous le rapprochez de la facture. Paiement partiel ? Le solde reste dû.",
        },
      },
    },
    bills: {
      question: "Qu’avez-vous à payer cette semaine ?",
      answer:
        "Toutes les factures de vos fournisseurs, de leur arrivée à leur paiement.",
      things: {
        first: {
          title: "Aucune facture oubliée",
          text: "Chaque fournisseur, chaque montant, chaque date. La prochaine échéance est sous vos yeux.",
        },
        second: {
          title: "Partir de la commande",
          text: "Transformez une commande en facture sans la ressaisir. Si les deux ne collent pas, vous le voyez.",
        },
        third: {
          title: "Rapprocher vos paiements",
          text: "Chaque paiement correspond à une facture. Ici, vous voyez laquelle.",
        },
      },
    },
    bank: {
      question: "C’était quoi, ce prélèvement ?",
      answer:
        "Les opérations bancaires d’un côté, les factures de l’autre. Ici, elles se retrouvent.",
      things: {
        first: {
          title: "Importer le relevé",
          text: "Importez le fichier de votre banque et parcourez-le ligne par ligne. Ce qui n’a pas de justificatif ressort.",
        },
        second: {
          title: "Rapprocher les encaissements",
          text: "Un client n’a payé qu’une partie ? Sa facture affiche le reste dû.",
        },
        third: {
          title: "Expliquer les sorties",
          text: "La facture du grossiste, et son paiement. Ici, vous voyez les deux.",
        },
      },
    },
    accounting: {
      question: "Il reste quoi, à la fin ?",
      answer:
        "Chiffre d’affaires, charges et résultat, à partir de vos écritures.",
      things: {
        first: {
          title: "Voir le compte de résultat",
          text: "Sur la période de votre choix. Les centres de coûts montrent où part l’argent.",
        },
        second: {
          title: "Rapprocher les opérations bancaires",
          text: "Passez les opérations en revue et rapprochez-les. Votre comptabilité est faite.",
        },
        third: {
          title: "Tout pour votre expert-comptable",
          text: "Le journal sort en CSV. Chaque justificatif est joint à sa facture : personne n’a à vous le réclamer.",
        },
      },
    },
    tax: {
      question: "Que veut encore le fisc ?",
      answer: "La TVA tirée de votre propre comptabilité, totalisée par taux.",
      things: {
        first: {
          title: "Totaliser la TVA",
          text: "TVA encaissée, TVA payée et la différence. Vous reportez les chiffres sur votre déclaration.",
        },
        second: {
          title: "La TVA de vos factures",
          text: "Ce que vous facturez à vos clients est déjà compté.",
        },
        third: {
          title: "La TVA de vos fournisseurs",
          text: "Ce que vos fournisseurs vous facturent aussi.",
        },
      },
    },
    expenses: {
      question: "Qui a payé le gazole ?",
      answer:
        "Notes de frais, déplacements et carnet de route au même endroit.",
      things: {
        first: {
          title: "Se faire rembourser",
          text: "Gazole, forets, parking : on remet le ticket, on le fait valider, on est remboursé.",
        },
        second: {
          title: "Retrouver les paiements par carte",
          text: "La station-service est sur le relevé, mais où est le ticket ? Ici, vous voyez ce qui manque.",
        },
        third: {
          title: "Voir ce qui coûte quoi",
          text: "Fourgons, fournitures, salaires : la comptabilité les sépare.",
        },
      },
    },
    sales: {
      question: "Qui n’a pas répondu à votre devis ?",
      answer: "Devis, commande, livraison, facture : l’un mène à l’autre.",
      things: {
        first: {
          title: "Suivre les devis",
          text: "Voyez qui a dit oui et quel devis va expirer. Votre client peut accepter directement depuis l’e-mail.",
        },
        second: {
          title: "Facturer ce que vous avez livré",
          text: "La commande devient la facture. Les acomptes sont déduits de la dernière.",
        },
        third: {
          title: "Vérifier le stock avant de promettre",
          text: "Voyez ce qui est disponible et ce qui est déjà réservé pour d’autres commandes.",
        },
      },
    },
    crm: {
      question: "Qui devez-vous appeler aujourd’hui ?",
      answer:
        "Chaque demande avec son étape, son montant et la prochaine date.",
      things: {
        first: {
          title: "Aucune demande perdue",
          text: "Du premier appel à la commande. Vous voyez aussi le travail qui arrive.",
        },
        second: {
          title: "Connaître déjà le client",
          text: "Adresse et conditions de paiement sont enregistrées avec le contact : rien à retaper pour le devis.",
        },
        third: {
          title: "Noter la prochaine étape",
          text: "Qui recontacte, et avant quand ? Cela devient une tâche avec un nom et une date.",
        },
      },
    },
    contacts: {
      question: "Comment s’appelait ce fournisseur, déjà ?",
      answer: "Clients et fournisseurs. Saisis une fois, utilisés partout.",
      things: {
        first: {
          title: "Saisir une seule fois",
          text: "Adresse, numéro fiscal et coordonnées bancaires au même endroit. Clients et fournisseurs ont chacun leur liste.",
        },
        second: {
          title: "Le choisir dans la commande",
          text: "Devis et commandes reprennent le même contact : jamais deux saisies.",
        },
        third: {
          title: "Le retrouver sur la facture",
          text: "Le nom et l’adresse y sont aussi remplis.",
        },
      },
    },
    messenger: {
      question: "Quoi de neuf aujourd’hui ?",
      answer: "Les nouvelles de toutes vos applis, dans une liste.",
      things: {
        first: {
          title: "Être prévenu à temps",
          text: "Quand un contrat va être reconduit, vous le lisez ici avant la date limite.",
        },
        second: {
          title: "Aller droit au contrat",
          text: "Un geste et vous êtes sur ce dont il s’agit.",
        },
        third: {
          title: "Valider les paiements",
          text: "Si une série de virements attend votre accord, vous recevez un message.",
        },
      },
    },
    purchasing: {
      question: "Quelqu’un a commandé les fournitures ?",
      answer:
        "Demander les prix, commander, réceptionner, contrôler la facture.",
      things: {
        first: {
          title: "Suivre les commandes",
          text: "Chaque commande avec son fournisseur, son montant et sa date de livraison.",
        },
        second: {
          title: "Commander avant la rupture",
          text: "Quand le stock passe sous votre minimum, l’article apparaît ici avec la quantité, le fournisseur et le prix.",
        },
        third: {
          title: "En faire la facture",
          text: "La commande devient la facture du fournisseur. Personne ne la ressaisit.",
        },
      },
    },
    contracts: {
      question: "Jusqu’à quand peut-on résilier ?",
      answer:
        "Chaque contrat avec sa durée, sa date limite et son coût mensuel.",
      things: {
        first: {
          title: "Voir les échéances",
          text: "La date limite de résiliation est affichée avec le contrat. Ce qu’il vous coûte par mois aussi.",
        },
        second: {
          title: "Être rappelé",
          text: "Vous recevez un message avant la date limite.",
        },
        third: {
          title: "Facturer la maintenance",
          text: "Si c’est la même chose chaque mois, saisissez-la une fois. Elle part ensuite en facture récurrente.",
        },
      },
    },
    inventory: {
      question: "Il reste assez de câble ?",
      answer: "Ce qui est là, ce qui est réservé et ce qui arrive.",
      things: {
        first: {
          title: "Savoir ce que vous avez",
          text: "Au dépôt et dans le fourgon. Ce qui est réservé pour un chantier n’est plus compté comme libre.",
        },
        second: {
          title: "Recommander à temps",
          text: "Quand un article baisse, il apparaît ici avec la quantité, le fournisseur et le prix. Il ne reste qu’à commander.",
        },
        third: {
          title: "Savoir ce qui est en route",
          text: "La commande indique la date de livraison. À l’arrivée, vous faites entrer la marchandise en stock.",
        },
      },
    },
    products: {
      question: "C’est combien, déjà ?",
      answer: "Articles, prestations et prix, les mêmes pour tout le monde.",
      things: {
        first: {
          title: "Fixer les prix une fois",
          text: "Votre taux horaire est juste à côté de la prise. Les clients réguliers peuvent avoir leur propre tarif.",
        },
        second: {
          title: "Les reprendre dans une commande",
          text: "Choisissez l’article, indiquez la quantité. Le prix se remplit tout seul.",
        },
        third: {
          title: "Voir aussi le stock",
          text: "Pour les marchandises, vous voyez aussi combien il en reste au dépôt.",
        },
      },
    },
    projects: {
      question: "Qui fait quoi, et pour quand ?",
      answer: "Des tâches avec un nom, une date et les heures passées.",
      things: {
        first: {
          title: "Répartir le travail",
          text: "Chaque tâche a un nom et une date. Heures prévues et heures passées sont côte à côte.",
        },
        second: {
          title: "Saisir les heures",
          text: "Votre équipe les saisit, sur le téléphone si elle veut. Personne au bureau ne recopie des bouts de papier.",
        },
        third: {
          title: "Facturer les heures",
          text: "Les heures non facturées deviennent un brouillon de facture. Vous vérifiez, puis elle part.",
        },
      },
    },
    documents: {
      question: "Où est le bon de livraison ?",
      answer: "À sa place : avec sa commande ou sa facture.",
      things: {
        first: {
          title: "Retrouver un fichier",
          text: "Tapez le nom, le voilà, avec le dossier auquel il appartient.",
        },
        second: {
          title: "Ranger les justificatifs avec la facture",
          text: "Le bon de livraison est joint à sa facture.",
        },
        third: {
          title: "Classer ce qui est signé",
          text: "La confirmation de commande signée est jointe à la commande, pas punaisée au mur.",
        },
      },
    },
    hr: {
      question: "Qui est là lundi ?",
      answer:
        "Congés, jours au CFA, nouvelles demandes : vous voyez qui est absent.",
      things: {
        first: {
          title: "Valider les congés",
          text: "On demande, vous validez. Vous voyez qui est absent avant de faire le planning.",
        },
        second: {
          title: "Connaître votre équipe",
          text: "Poste, service et date d’arrivée dans une liste. C’est vous qui décidez qui peut se connecter.",
        },
        third: {
          title: "Voir aussi la paie",
          text: "Importez la paie préparée par votre cabinet. Brut, net et reste à payer, mois par mois.",
        },
      },
    },
    payroll: {
      question: "Combien coûte votre équipe par mois ?",
      answer:
        "La paie envoyée par votre cabinet, et ce qu’il vous reste à verser.",
      things: {
        first: {
          title: "Importer la paie",
          text: "Importez le fichier de votre cabinet de paie au lieu de le ressaisir. Le calcul des salaires reste son travail.",
        },
        second: {
          title: "Les salaires à côté des autres charges",
          text: "Dans le compte de résultat, ils sont juste sous les fournitures.",
        },
        third: {
          title: "Savoir qui est dans l’équipe",
          text: "Qui arrive et qui part : c’est dans la liste du personnel.",
        },
      },
    },
    aiChat: {
      question: "C’était où, déjà ?",
      answer:
        "Demandez. L’IA cherche dans vos applis, répond et fait ce que vous validez.",
      things: {
        first: {
          title: "Demandez, tout simplement",
          text: "Écrivez comme vous parlez. L’IA cherche et vous montre où elle a trouvé la réponse.",
        },
        second: {
          title: "Le dernier mot est à vous",
          text: "Vous décidez quand l’IA doit d’abord demander. Ici, elle attend votre oui. Essayez.",
        },
        third: {
          title: "Chaque matin, ce qui est à faire",
          text: "Ce qui revient suit un calendrier, même quand personne n’y pense.",
        },
      },
    },
  },
};
