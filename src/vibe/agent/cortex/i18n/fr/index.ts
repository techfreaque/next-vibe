/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Cette exécution travaille dans {{folder}} et ne modifie des fichiers que là, sauf le dossier .git. Indiquez un chemin à l'intérieur.",
    readOnly:
      "Cette exécution peut seulement lire {{folder}}. Pour modifier des fichiers, lancez-la avec un accès en écriture.",
  },
  pin: {
    loaded: "Règle : ce fichier est chargé dans chaque conversation.",
    notLoaded:
      "Enregistré, mais ce n’est pas une règle : une conversation ne voit ce fichier que s’il correspond au sujet ou s’il est ouvert. Épingle-le pour le charger dans chaque conversation.",
    archived:
      "Ce fichier est archivé, il n’est donc pas chargé dans les conversations. Épingle-le pour qu’il redevienne une règle.",
    unread:
      "Pas encore une règle : le texte dit « pinned: true », mais le fichier n’est pas épinglé et aucune conversation ne le charge. Épingle-le ou supprime cette ligne.",
    wrongFolder:
      "« pinned: true » n’a aucun effet ici : seuls les fichiers de /memories sont chargés dans chaque conversation. Si c’est une règle, déplace le fichier là-bas.",
    others:
      "{{note}} Les fichiers épinglés se partagent {{totalLimit}} caractères, les plus récents d’abord. Pas entièrement chargés : {{paths}}.",
    on: "Règle dans chaque chat",
    saveFirst: "Enregistrez d’abord vos modifications",
    badge: "Valable dans chaque chat",
    badgeCut: "Trop long : seul le début compte",
    cutByFile:
      "Ce fichier est épinglé, mais trop long : {{chars}} caractères, alors que chaque fichier épinglé est chargé jusqu’à {{fileLimit}}. Les lignes {{from}}-{{to}} n’arrivent pas dans les conversations. Raccourcissez le fichier ou déplacez ces lignes dans un second fichier épinglé.",
    cutByTotal:
      "Ce fichier est épinglé, mais l’ensemble des fichiers épinglés est limité à {{totalLimit}} caractères, les plus récents d’abord. Les lignes {{from}}-{{to}} n’arrivent pas dans les conversations. Raccourcissez ou désépinglez d’autres fichiers.",
  },
  dream: {
    receipt: {
      numbers: "Ce qui a été lu et ce que cela a coûté",
      doubts: "Est-ce toujours vrai ?",
      doubtsWhy: "Conservé, car vous n'avez rien écrit vous-même à ce sujet.",
      documents: "Documents que vous avez demandé de modifier",
      documentCredits: "{{credits}} crédits",
      lines: "Vient d'autres, pas de vous",
      linesWhy:
        "Noté avec sa source, pas encore dans vos notes. Si vous confirmez, l'information y est ajoutée.",
      lastRun: "Noté par votre IA",
      messages: "Nouveaux messages lus",
      files: "Fichiers modifiés lus",
      changed: "Fichiers mis à jour",
      credits: "Crédits",
      unchanged: "Aucune note n'avait besoin d'être modifiée.",
      more: "Il reste des choses à lire. La prochaine exécution reprendra ici.",
    },
    names: {
      night: "Nuit du {{date}}",
      week: "Bilan de la semaine, {{date}}",
    },
    others: {
      own: "D'après tes chats, {{date}}",
      title: "Noté d'après d'autres",
      file: "Selon {{path}}, {{date}}",
      agreed:
        "Selon une réponse que tu as acceptée dans le chat « {{chat}} », {{date}}",
    },
    noRoom:
      "Il ne reste pas assez de crédits pour le passage de mémoire : la partie suivante en demande jusqu'à {{credits}}. Rien n'a été débité et rien n'est perdu, le prochain passage reprendra là.",
    unreadable: "La réponse du modèle n'était pas une liste de modifications.",
    stopped:
      "Le passage de mémoire a été arrêté. Ce qui était terminé reste, la suite attend le prochain passage.",
    chatTitle: "Passage de mémoire {{day}}",
    conflict:
      "{{path}} a été modifié après sa lecture par le passage de mémoire. Le texte le plus récent est conservé et rien de cette partie n'a été enregistré.",
    notStored:
      "Cette partie du passage de mémoire n'a pas pu être enregistrée. Aucun fichier n'a changé. Le prochain passage la reprendra.",
  },
  refused: {
    needsProposal:
      'L\'utilisateur n\'a pas nommé {{path}}. Supprimer ou déplacer un tel fichier, ou en modifier plus de {{limit}}, demande son accord. Rien n\'a été modifié. Appelez {{tool}} avec {"changes":[{"path":"...","action":"change","what":"..."}]} et indiquez chaque fichier que vous voulez modifier, déplacer ou supprimer : l\'utilisateur voit la liste et la confirme. Les nouveaux fichiers n\'en ont pas besoin.',
    locked:
      "{{path}} est verrouillé. Seul l'utilisateur peut le modifier, le déplacer, le supprimer ou le déverrouiller dans Cortex. Dis à l'utilisateur ce que tu voulais changer.",
    needsApproval:
      "Pour {{path}}, l'utilisateur veut être consulté avant chaque modification. Rien n'a été modifié, car personne ne peut répondre pendant cette exécution. Dis à l'utilisateur ce que tu veux modifier. Il peut le demander dans un chat, où une carte lui pose la question, ou autoriser les modifications du fichier dans Cortex.",
    askWithCard:
      "Pour {{path}}, l'utilisateur veut être consulté avant chaque modification. Rien n'a été modifié et la question ne lui a pas encore été posée. Appelle l'outil Cortex pour cette seule modification, sans callbackMode : une carte lui posera alors la question.",
    lockedBecause:
      "{{path}} est verrouillé : {{reason}} Seul l'utilisateur peut le modifier, le déplacer, le supprimer ou le déverrouiller. Dis à l'utilisateur ce que tu voulais changer.",
    loosen:
      "Seul l'utilisateur peut alléger la protection de {{path}}. Tu peux en ajouter, pas en retirer.",
    isTaken:
      "Un autre fichier se trouve maintenant à {{path}}. Déplacez-le ou renommez-le d'abord.",
    onlyUserErases:
      "Vous seul pouvez supprimer des fichiers définitivement, depuis la corbeille sur la page de vos fichiers.",
    isFolder:
      "{{path}} est un dossier. Choisis un nom de fichier à l'intérieur.",
    skillRules:
      "Ce skill contient des règles pour l'assistant que seul l'utilisateur peut retirer. Laisse-les telles quelles ou demande à l'utilisateur de les changer dans le skill.",
  },
  scaffold: {
    roots: {
      memories: "memoires",
      documents: "documents",
    },
    memories: {
      identity: {
        purpose: "Qui vous êtes : nom, rôle, objectifs, style de communication",
      },
      expertise: {
        purpose: "Ce que vous savez : compétences, outils, parcours",
      },
      context: {
        purpose:
          "Situation actuelle : projets en cours, préférences, contraintes",
      },
      life: {
        purpose:
          "Objectifs de vie et situation actuelle : carrière, santé, relations, finances, développement, sens",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Captures brutes : déposez ici en vitesse, traitez et classez quand le contexte est clair",
        icon: "inbox",
      },
      projects: {
        purpose: "Travail en cours : un sous-dossier par projet",
        icon: "folder-open",
      },
      knowledge: {
        purpose:
          "Référence permanente : ce qui mérite d'être gardé pour toujours",
        icon: "book-open",
      },
      journal: {
        purpose: "Entrées datées : idées, réflexions, observations",
        icon: "pen-line",
      },
      templates: {
        purpose: "Structures réutilisables pour les tâches récurrentes",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Nom",
          content: `---\npriority: 100\ntags: [identite]\n---\n\n<!-- Votre nom et la façon dont vous préférez être appelé. L'IA le complètera lors de votre première conversation. -->\n`,
        },
        role: {
          name: "Rôle",
          content: `---\npriority: 100\ntags: [identite, travail]\n---\n\n<!-- Votre rôle professionnel, ce que vous faites et le contexte dans lequel vous travaillez. -->\n`,
        },
        goals: {
          name: "Objectifs",
          content: `---\npriority: 90\ntags: [identite, objectifs]\n---\n\n<!-- Vos objectifs principaux : ce que vous voulez construire, atteindre ou améliorer. À court et à long terme. -->\n`,
        },
        communication: {
          name: "Communication",
          content: `---\npriority: 85\ntags: [identite, style]\n---\n\n<!-- Votre façon préférée de communiquer : ton, profondeur, format, ce qui vous agace, ce que vous appréciez. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Compétences",
          content: `---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Vos compétences techniques et professionnelles. Ce que vous maîtrisez, ce que vous apprenez. -->\n`,
        },
        tools: {
          name: "Outils",
          content: `---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Outils, langages, frameworks et plateformes que vous utilisez régulièrement. Votre stack préférée. -->\n`,
        },
        background: {
          name: "Parcours",
          content: `---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Votre parcours, votre expérience et comment vous en êtes arrivé là. Cela donne le contexte de chaque échange. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Projets",
          content: `---\npriority: 80\ntags: [contexte, projets]\n---\n\n<!-- Projets en cours : ce sur quoi vous travaillez, ce qui compte le plus en ce moment. -->\n`,
        },
        preferences: {
          name: "Préférences",
          content: `---\npriority: 70\ntags: [contexte]\n---\n\n<!-- Préférences de travail : comment vous aimez travailler, ce qui vous ralentit, ce qui vous aide à vous concentrer. -->\n`,
        },
        constraints: {
          name: "Contraintes",
          content: `---\npriority: 65\ntags: [contexte]\n---\n\n<!-- Contraintes, règles strictes et points non négociables sur la façon dont l'IA doit se comporter avec vous. -->\n`,
        },
      },
      life: {
        career: {
          name: "Carrière",
          content: `---\npriority: 90\ntags: [vie, carriere, objectifs]\n---\n\n## Situation actuelle\n\n<!-- Que faites-vous vraiment comme travail en ce moment ? Rôle, entreprise/projet, niveau de revenu, satisfaction de 1 à 10. -->\n\n## Objectifs\n\n<!-- Court terme (ce mois-ci) : -->\n<!-- Moyen terme (cette année) : -->\n<!-- Long terme (3 à 5 ans) : -->\n\n## Projets en cours\n\n<!-- Quels projets de /documents/projets/ servent votre carrière en ce moment ? Quel est le lien ? -->\n\n## Obstacles\n\n<!-- Qu'est-ce qui changerait tout une fois résolu ? Quel est le plus gros obstacle ? -->\n\n## Tendances\n\n<!-- Thèmes récurrents de votre carrière : ce vers quoi vous revenez toujours, ce qui vous épuise, ce qui vous dynamise. -->\n`,
        },
        health: {
          name: "Santé",
          content: `---\npriority: 90\ntags: [vie, sante, objectifs]\n---\n\n## Situation actuelle\n\n<!-- Un état des lieux honnête : forme physique, état mental, qualité du sommeil, pathologies ou inquiétudes éventuelles. -->\n\n## Routines\n\n<!-- Ce que vous faites vraiment (pas ce que vous prévoyez de faire). Sport, horaires de sommeil, habitudes alimentaires. -->\n\n## Énergie\n\n<!-- Qu'est-ce qui vous recharge ? Qu'est-ce qui vous vide ? À quel moment de la journée ou de la semaine êtes-vous le plus vif ? -->\n\n## Objectifs\n\n<!-- Court terme (ce mois-ci) : -->\n<!-- Long terme (cette année) : -->\n\n## Obstacles\n\n<!-- Qu'est-ce qui empêche une meilleure santé ? Temps, motivation, connaissances, environnement ? -->\n`,
        },
        relationships: {
          name: "Relations",
          content: `---\npriority: 85\ntags: [vie, relations, objectifs]\n---\n\n## Cercle proche\n\n<!-- Les 3 à 5 personnes qui comptent le plus. Partenaire, famille, amis les plus proches. Où en êtes-vous avec chacun ? -->\n\n## Situation actuelle\n\n<!-- État général de vos relations. De qui êtes-vous proche ? De qui vous êtes-vous éloigné ? -->\n\n## Investissement\n\n<!-- Qui a besoin de plus de vous en ce moment ? Où investissez-vous trop, où pas assez ? -->\n\n## Objectifs\n\n<!-- Que voulez-vous construire ou réparer dans vos relations cette année ? -->\n\n## Obstacles\n\n<!-- Qu'est-ce qui bloque ? Temps, distance, conflit non résolu, évitement ? -->\n`,
        },
        finances: {
          name: "Finances",
          content: `---\npriority: 85\ntags: [vie, finances, objectifs]\n---\n\n## Situation actuelle\n\n<!-- Revenus mensuels face aux dépenses. Épargne. Dettes. Stabilité de 1 à 10. -->\n\n## Filet de sécurité\n\n<!-- Combien de mois pourriez-vous tenir sans revenu ? Quelle est votre marge ? -->\n\n## Objectifs\n\n<!-- Court terme (ce mois-ci) : -->\n<!-- Long terme (cette année) : -->\n\n## Croissance\n\n<!-- Comment construisez-vous votre patrimoine ou votre sécurité financière ? Placements, revenus annexes, compétences qui rapportent. -->\n\n## Obstacles\n\n<!-- Quel est le plus gros risque ou obstacle financier en ce moment ? -->\n`,
        },
        growth: {
          name: "Développement",
          content: `---\npriority: 85\ntags: [vie, developpement, apprentissage, objectifs]\n---\n\n## Priorité actuelle\n\n<!-- Qu'apprenez-vous ou que développez-vous activement en ce moment ? Qu'est-ce qui fait tilt ? -->\n\n## Compétences manquantes\n\n<!-- Quelle compétence ou connaissance, une fois acquise, vous ferait passer au niveau supérieur ? -->\n\n## Objectifs\n\n<!-- Que voulez-vous apprendre ou maîtriser cette année ? Soyez précis. -->\n\n## Ressources\n\n<!-- Livres, cours, mentors, communautés qui vous aident. Qu'est-ce qui fonctionne ? -->\n\n## Obstacles\n\n<!-- Qu'est-ce qui freine votre progression ? Temps, concentration, accès, peur ? -->\n`,
        },
        purpose: {
          name: "Sens",
          content: `---\npriority: 95\ntags: [vie, sens, valeurs, objectifs]\n---\n\n## Cap\n\n<!-- Une ou deux phrases : quel est le fond de votre vie ? Qu'êtes-vous venu faire ou construire ? -->\n\n## Valeurs fondamentales\n\n<!-- 3 à 5 valeurs qui guident vos décisions. Pas des aspirations : des principes que vous appliquez vraiment. -->\n\n## À quoi ressemble la réussite\n\n<!-- Dans 5 ans, à quoi ressemble une vie bien vécue, pour vous précisément ? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Notes de réunion",
        content: `---\ntype: template\ntags: [reunions, modele]\n---\n\n# Notes de réunion - [Date]\n\n**Participants :**\n**Objet :**\n\n## Contexte\n\nRappel rapide des raisons de cette réunion.\n\n## Ordre du jour\n\n1.\n2.\n3.\n\n## Décisions clés\n\n-\n\n## Actions\n\n- [ ] @personne - tâche - échéance [date]\n\n## Notes\n\n---\n*Classé depuis : /documents/boite-de-reception*\n`,
      },
      projectBrief: {
        name: "Fiche projet",
        content: `---\ntype: template\ntags: [projets, modele]\nstatus: draft\n---\n\n# Fiche projet : [Nom]\n\n**Responsable :**\n**Début :**\n**Échéance :**\n\n## Problème\n\nQu'est-ce qui casse ou fait mal sans ce projet ? Un paragraphe, sans remplissage.\n\n## Objectif\n\nUne phrase. Un résultat précis. Mesurable si possible.\n\n## Périmètre\n\n**Inclus :**\n-\n\n**Exclu :**\n-\n\n## Critères de réussite\n\n- [ ]\n- [ ]\n\n## Risques\n\n| Risque | Probabilité | Impact | Parade |\n|--------|-------------|--------|--------|\n|        |             |        |        |\n\n## Ressources\n\nLiens, références, travaux existants.\n`,
      },
      weeklyReview: {
        name: "Bilan de la semaine",
        content: `---\ntype: template\ntags: [bilan, hebdo, modele]\n---\n\n# Semaine du [Date]\n\n## Ce qui est sorti\n\n-\n\n## Ce qui n'est pas sorti\n\n-\n\n## Obstacles rencontrés\n\n-\n\n## Ce que j'ai appris\n\n-\n\n## Priorités de la semaine prochaine\n\n1.\n2.\n3.\n\n## Niveau d'énergie (1-10)\n\nTravail :\nPerso :\n\n---\n*Moins de 200 mots. La vitesse compte plus que l'exhaustivité.*\n`,
      },
      decisionLog: {
        name: "Journal des décisions",
        content: `---\ntype: template\ntags: [decisions, architecture, modele]\n---\n\n# Décision : [Titre]\n\n**Date :**\n**Statut :** proposée | acceptée | remplacée | obsolète\n**Décideurs :**\n\n## Contexte\n\nQuelle situation a imposé cette décision ? Quelles contraintes existent ?\n\n## Options envisagées\n\n### Option A - [Nom]\n\n**Pour :**\n**Contre :**\n\n### Option B - [Nom]\n\n**Pour :**\n**Contre :**\n\n## Décision\n\nNous avons choisi **l'option [X]** parce que :\n\n## Conséquences\n\n**Positives :**\n**Négatives :**\n**Neutres :**\n\n---\n*Liez ce fichier depuis la fiche projet ou le commentaire de code concerné.*\n`,
      },
      knowledgeArticle: {
        name: "Fiche de connaissance",
        content: `---\ntype: template\ntags: [connaissances, reference, modele]\n---\n\n# [Sujet]\n\n**Dernière vérification :**\n**Source :**\n\n## Résumé\n\nUn paragraphe. De quoi s'agit-il, pourquoi c'est important, quand cela s'applique-t-il ?\n\n## Fonctionnement\n\nLe mécanisme de base. Sans remplissage : juste ce qu'il faut pour comprendre ou appliquer.\n\n## Quand l'utiliser\n\n-\n-\n\n## Quand NE PAS l'utiliser\n\n-\n\n## Exemples\n\n\`\`\`\ncollez un exemple ici\n\`\`\`\n\n## Références\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "Fichier",
      dir: "Dossier",
    },
    viewType: {
      list: "Liste",
      kanban: "Kanban",
      calendar: "Calendrier",
      grid: "Grille",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Synchroniser",
      local: "Local uniquement",
    },
    protectionMode: {
      none: "L'IA peut modifier",
      confirm: "L'IA vous demande avant",
      block: "Modifiable uniquement par vous",
    },
    creditFeature: {
      write: "Écriture",
      edit: "Modification",
      search: "Recherche",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Mémoires",
    documents: "Documents",
    threads: "Chats",
    uploads: "Fichiers envoyés",
    gens: "Médias créés",
    searches: "Recherches web",
    skills: "Compétences",
    favorites: "Favoris",
    tasks: "Tâches",
    ssh: "Machines",
    identity: "Vous",
    expertise: "Vos connaissances et compétences",
    context: "Préférences et projets",
    life: "Votre vie",
    inbox: "À trier",
    projects: "Projets",
    knowledge: "Connaissances",
    journal: "Journal",
    templates: "Modèles",
    media: "Médias conservés",
    dreamLog: "Bilans de nuit",
    private: "Privés",
    shared: "Partagés",
    public: "Publics",
    background: "Automatiques",
    images: "Images",
    audio: "Audio",
    video: "Vidéos",
    other: "Autres",
  },
  folderPurposes: {
    memories:
      "Ce que votre IA sait de vous. Elle s’en sert quand le chat s’y prête.",
    documents:
      "Vos notes et vos fichiers. Votre IA les consulte quand vous en avez besoin.",
    threads: "Tous vos chats. Chacun s'ouvre comme chat.",
    uploads:
      "Les fichiers joints à vos chats. Ils disparaissent avec leur chat : enregistrez ce que vous voulez garder.",
    gens: "Images, sons et vidéos créés par votre IA. Ils disparaissent avec leur chat : enregistrez ce que vous voulez garder.",
    searches: "Ce que votre IA a cherché sur le web.",
    skills:
      "Les rôles que votre IA peut prendre. Chacun s'ouvre comme compétence.",
    favorites: "Les compétences que vous gardez sous la main.",
    tasks: "Ce que votre IA fait à heures fixes.",
    ssh: "Les machines sur lesquelles votre IA peut travailler.",
  },
  mounts: {
    memory: "Mémoire",
    document: "Document",
    thread: "Fil",
    skill: "Skill",
    task: "Tâche",
    favorite: "Favori",
  },
  memoryBudget: {
    title: "Mémoire par réponse",
    start:
      "Avant chaque réponse, l’IA lit les premières lignes de vos notes, {{notes}} au maximum. Ce qui n’entre pas reste enregistré, et l’IA peut le consulter.",
    full: "Avant chaque réponse, l’IA lit les premières lignes de vos notes et jusqu’à {{words}} mots en entier, en commençant par les plus pertinentes.",
    cost: "Avec ce modèle, cela ajoute jusqu’à {{credits}} crédits par réponse, moins si vous avez peu de notes.",
    free: "Avec ce modèle, cela ne coûte rien de plus.",
    limited:
      "Vous avez choisi {{chosen}} tokens, mais seuls {{used}} tiennent : le reste sert à vos messages et à la réponse. Augmentez la longueur de la conversation ou prenez un modèle plus grand pour profiter de tout votre réglage.",
    off: "La mémoire est désactivée, l’IA n’y lit rien. Votre réglage reste enregistré.",
    infoTitle: "Ce qui compte",
    infoBody:
      "Vos notes enregistrées et, dans la même proportion, des passages de vos documents. Les notes épinglées sont toujours lues. Si l’IA travaille en plusieurs étapes, le coût compte à chaque étape.",
    infoMax:
      "{{max}} tokens au maximum tiennent ici. Le reste est réservé aux instructions, aux outils, à vos messages et à la réponse.",
    max: "max. à cette longueur",
  },
  button: {
    label: "Cortex",
    title: "Cortex : la mémoire de l'IA",
    memoryOffTitle: "La mémoire est désactivée",
    memoryOffDescription:
      "Ce favori n’utilise et n’enregistre ni mémoires ni fichiers Cortex. Tout ce qui est enregistré reste. Pour vous en servir, activez Mémoire dans le favori.",
    unavailableTitle: "Cortex indisponible",
    unavailableDescription:
      "Le Cortex n'est disponible que dans les fils privés et partagés. Lancez un fil privé pour utiliser la mémoire de votre IA.",
  },
  protection: {
    title: "Qui peut le modifier",
  },
  nav: {
    back: "Retour",
    actions: {
      list: "Parcourir",
      read: "Afficher",
      write: "Écrire",
      edit: "Modifier",
      delete: "Supprimer",
      move: "Déplacer",
      search: "Rechercher",
      tree: "Arborescence",
      saveMedia: "Garder dans Cortex",
      history: "Historique",
    },
    automaticMedia:
      "Collection automatique : ces fichiers appartiennent à leurs chats et sont supprimés avec eux. Utilise « Garder dans Cortex » sur un fichier pour en conserver une copie.",
  },
};
