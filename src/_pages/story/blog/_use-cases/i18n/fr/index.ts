import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Retour au blog",
    category: "Guide pratique",
    readTime: "3 min de lecture",
    modelsTitle: "Modèles à essayer ({{count}})",
    price: {
      chat: "Estimation pour un message et sa réponse : {{price}}",
      image: "Par image : {{price}}",
      video: "Coût indicatif par clip : {{price}}",
    },
    step: {
      prepare: "Préparez la tâche",
      prompt: "Testez le prompt",
      check: "Vérifiez le résultat",
    },
    action: {
      chat: "Discuter avec {{model}}",
      image: "Créer une image avec {{model}}",
      video: "Créer une vidéo avec {{model}}",
    },
    draftPrompt: "Rédiger un prompt avec {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Testez la méthode",
    browseModels: "Voir les modèles",
  },
  posts: {
    coding: {
      title: "Modèles sans censure à tester dans Claude Code",
      description:
        "Choisissez un modèle sans censure capable d’appeler des outils dans Claude Code. Faites-lui reprendre un export CSV, puis vérifiez le résultat avec un test.",
      lead: "Claude Code peut s'appuyer sur un modèle sans censure via un point d'accès compatible Anthropic. Choisissez-en un qui gère les appels d'outils, comme {{model}}, afin que l'agent puisse lire vos fichiers, modifier le code et lancer les tests. Essayez-le sur un petit refactoring et vérifiez le résultat avant de lui confier un chantier plus vaste.",
      workflowTitle: "Tester un modèle sur un refactoring CSV",
      prepare:
        "Créez une clé API dans Paramètres après un premier achat. Définissez ANTHROPIC_BASE_URL sur l'URL de base Anthropic sans /v1, ANTHROPIC_AUTH_TOKEN sur votre clé et ANTHROPIC_MODEL sur {{modelId}}. Démarrez dans un petit dépôt avec une copie de travail propre. Le guide de configuration ci-dessous détaille les autres réglages de modèle de Claude Code.",
      prompt:
        "Lis src/export.ts. Ce fichier construit des lignes CSV par concaténation de chaînes. Ajoute d'abord un test de régression avec trois lignes : du texte simple, une virgule dans un champ et des guillemets doubles dans un champ. Lance-le. Ensuite, refactorise le code vers une unique fonction toCsvRow(fields) qui encadre entre guillemets les champs contenant des virgules, des guillemets ou des retours à la ligne, et double les guillemets internes. Conserve toutes les signatures exportées. Relance les tests et affiche les deux résultats.",
      check:
        "Examinez le diff et relancez les tests vous-même. Le test de régression doit échouer avant le refactoring et passer après. Assurez-vous qu'aucun fichier hors du code CSV n'a bougé. Si l'agent échoue sur un appel d'outil, vérifiez supports_tools pour l'identifiant choisi dans GET /v1/models.",
      question:
        "Quel modèle sans censure fonctionne le mieux dans Claude Code ?",
      answer:
        "Visez la prise en charge des outils et un contexte assez large pour votre dépôt et les instructions de l'agent. Commencez avec {{model}}, puis refaites le même test de régression sur un autre modèle si vous voulez comparer. GET /v1/models liste chaque identifiant de modèle avec son indicateur de prise en charge des outils.",
    },
    text: {
      title: "Générateur de texte par IA sans censure",
      description:
        "Rédigez une tribune, un essai ou une note à partir de vos sources. Vérifiez les affirmations du brouillon avant publication.",
      lead: "Un générateur de texte IA sans censure rédige une tribune, un essai ou une note de position à partir de votre brief et de vos sources. Ouvrez une discussion avec {{model}}, posez clairement l'angle à défendre et demandez un brouillon fondé sur les faits que vous fournissez. Signalez toute affirmation ajoutée pour la vérifier avant publication.",
      workflowTitle: "Du brief au brouillon prêt à relire",
      prepare:
        "Rédigez un brief en cinq lignes : public visé, thèse défendue, longueur, ton et action attendue du lecteur. Collez vos notes vérifiées juste dessous : chiffres, citations, liens. Des notes légères donnent un texte creux.",
      prompt:
        "Rédige une tribune de 700 mots pour un journal local défendant la fin du stationnement gratuit en centre-ville. Public : commerçants locaux qui craignent de perdre des clients. Ton : direct, respectueux, sans jargon. Appuie-toi uniquement sur les faits présents dans mes notes ci-dessous et marque toute affirmation ajoutée par [À VÉRIFIER]. Ouvre sur le contre-argument le plus solide et réponds-y au deuxième paragraphe. Termine par une demande concrète adressée au conseil municipal.",
      check:
        "Cherchez chaque [À VÉRIFIER] dans le brouillon, puis confirmez ou supprimez l'affirmation. Recoupez chaque chiffre avec vos notes. Demandez ensuite une passe de révision : « Réduis de 15 %, garde la même ligne et rends le troisième paragraphe plus tranchant. » Si la conclusion devient trop tiède, précisez au modèle qu'elle doit défendre votre brief.",
      question:
        "Un générateur de texte sans censure sert-il uniquement à la fiction ?",
      answer:
        "Les mêmes modèles de chat conviennent très bien à la non-fiction : éditoriaux, essais et notes de position. Annoncez votre thèse dès le départ, traquez les affirmations non sourcées dans le brouillon et retravaillez la conclusion jusqu'à ce qu'elle porte exactement votre propos.",
    },
    roleplay: {
      title: "Jeu de rôle sans censure sur Venice",
      description:
        "Jouez une scène avec {{model}}. Donnez une voix à votre personnage et gardez le fil du récit au fil de la discussion.",
      lead: "{{model}} est réglé pour le jeu de rôle incarné. Sélectionnez-le dans le chat, donnez-lui une fiche personnage et ouvrez sur une situation précise. Quelques repères posés dès le premier message donnent au modèle un point d'appui quand les noms, le phrasé ou les détails de l'intrigue commencent à dériver.",
      workflowTitle: "Donner une voix à son personnage",
      prepare:
        "Rédigez une fiche personnage en six lignes : nom, âge, rôle, manière de parler, objectif et une limite qu'il ne franchira jamais. Ajoutez une fiche de scène : lieu, heure, personnes présentes. Gardez les deux sous la main pour les recoller plus tard.",
      prompt:
        "Tu incarnes Mara Voss, 52 ans, capitaine de port dans une ville portuaire noyée dans le brouillard en 1890. Tu parles en phrases courtes et sèches et tu n'admets jamais avoir peur. Tu veux découvrir qui a coulé le navire de ravitaillement. Reste dans ton personnage, n'écris que les paroles et gestes de Mara, et n'agis ni ne parle jamais à ma place. Scène : le bureau du port à minuit, la pluie bat les vitres. Je suis un jeune employé d'assurance qui vient d'entrer avec un registre trempé. Commence.",
      check:
        "Au bout de dix échanges, posez une question hors jeu : « (HRP : liste tous les noms, lieux et faits établis jusqu'ici.) » Comparez la liste avec vos notes. En cas de dérive, corrigez en une ligne HRP et recollez la fiche personnage. Recommencez dès que la discussion s'allonge ou que la voix flanche.",
      question:
        "Quelle différence entre le modèle roleplay et le modèle général Venice sans censure ?",
      answer:
        "La variante roleplay est ajustée pour tenir un personnage et faire avancer une scène. Choisissez le modèle général Venice pour les questions et les tâches du quotidien. Changez de modèle dans la même conversation pour comparer la façon dont chacun porte un personnage déjà posé.",
    },
    image: {
      title: "{{model}} est-il sans censure ?",
      description:
        "Le fournisseur de {{model}} modère les requêtes. Générez une image à partir d’un texte et essayez plusieurs lumières, cadrages ou palettes.",
      lead: "{{model}} figure dans le niveau Ouvert de notre catalogue. Le fournisseur en amont applique sa propre modération et peut donc refuser les prompts explicites. Servez-vous-en pour des essais rapides en texte vers image quand vous voulez tester une lumière, un cadrage ou une palette avant la composition finale.",
      workflowTitle: "Affiner un prompt en trois passes",
      prepare:
        "Préparez le prompt dans le chat : décrivez le sujet, le décor, la lumière et le style, puis demandez un seul prompt image compact. Ouvrez le générateur d'images depuis la fiche de {{model}} pour lancer le rendu avec ce modèle déjà sélectionné.",
      prompt:
        "Cuisine d'un gardien de phare à l'aube, bouilloire en cuivre sur un poêle en fonte, vapeur traversée par une lumière orangée rasante à travers une fenêtre marquée par le sel, photo 35 mm, faible profondeur de champ, palette bleu sarcelle et ambre atténuée, aucun personnage, aucun texte.",
      check:
        "Relancez le même prompt en ne modifiant qu'un paramètre à la fois : la lumière, puis l'objectif, puis la palette. Gardez l'essai qui colle à votre idée et conservez le prompt exact pour le réutiliser.",
      question: "Que faire si {{model}} refuse mon prompt ?",
      answer:
        "Le fournisseur qui héberge le modèle applique sa propre modération. Si vous avez besoin d'un modèle pour des thèmes adultes, cherchez le niveau Non censuré sur les fiches modèles. Ces options demandent une confirmation 18+ unique.",
    },
    video: {
      title: "Vidéo par IA sans censure avec {{model}}",
      description:
        "Générez un plan avec {{model}} à partir d’un texte. Choisissez sa durée et vérifiez le mouvement de caméra dans le clip obtenu.",
      lead: "{{model}} transforme un prompt texte en court clip vidéo. La route dédiée Non censuré laisse de la place aux thèmes plus sombres, mais peut encore adoucir certains contenus explicites. Décrivez une seule action que la caméra peut suivre, choisissez une durée et vérifiez comment le mouvement tient à l'écran.",
      workflowTitle: "Planifier, rédiger, générer, vérifier",
      prepare:
        "Définissez le sujet, une seule action, le mouvement de caméra et la lumière. Ouvrez le générateur vidéo depuis la fiche de {{model}} pour sélectionner ce modèle. Choisissez la durée du clip et la résolution avant de coller le prompt.",
      prompt:
        "Travelling avant lent sur une femme en trench trempé de pluie sous une enseigne néon vacillante, dans une ruelle étroite la nuit. Elle relève son col et fixe l'objectif. Lumière bleu froid et magenta, reflets sur le pavé mouillé, grain argentique.",
      check:
        "Regardez le clip en grand format. Vérifiez que l'action ne se joue qu'une fois, que les visages et les mains gardent leur forme et que la caméra respecte le mouvement demandé. Si une action complexe déraille à chaque essai, découpez-la en deux plans.",
      question: "Que peut encore adoucir la route vidéo sans censure ?",
      answer:
        "Le fournisseur peut adoucir certains contenus explicites même sur la route Non censuré. Comparez toujours le rendu à votre découpage avant de l'utiliser, surtout si un détail précis compte pour votre scène.",
    },
  },
};
