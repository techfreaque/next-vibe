import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Ce que les bugs signalés par un utilisateur ont changé",
    description:
      "Un utilisateur, plus de 50 tickets en dix jours. Ce que nous avons corrigé, ce qui a demandé plusieurs essais, ce qui reste ouvert et ce que rapporte un ticket.",
    category: "Coulisses",
    imageAlt:
      "Comment les signalements d'un utilisateur ont changé {{appName}}",
    keywords:
      "signalement de bugs, retours utilisateurs, bugs de chat IA, tickets de support, agent IA, {{appName}}",
  },
  hero: {
    backToBlog: "Retour au blog",
    category: "Coulisses",
    readTime: "5 min de lecture",
    title: "Plus de 50 tickets d'un seul utilisateur. Et nous l'en remercions.",
    subtitle:
      "Parfois, le premier correctif a suffi. Pour un problème, nous en sommes au cinquième. Et tout n'est pas réglé. Récit.",
  },
  intro: {
    lead: "Je dirige unbottled.ai. Entre le 17 et le 26 décembre, un seul utilisateur a ouvert plus de 50 tickets : des bugs, des questions, des idées. Il s'appelle Travis G. Dale et nous a autorisés à le nommer.",
    p2: "Plus de 40 modifications du code, en ligne aujourd'hui, viennent de ces tickets. Thea, notre IA d'exploitation, a reçu les signalements et des agents de code ont cherché les causes. Voici les cas qui méritent d'être racontés, y compris ceux où nous nous sommes trompés.",
  },
  quote: {
    title: "Ce qu'il en dit",
    translation:
      "En français : « J'utilise régulièrement unbottled.ai pour pousser à bout des processus, des cas limites et des enchaînements d'outils, quand il me faut des réponses directes et fiables, sans obstacle inutile. [...] plusieurs bugs reproductibles que j'avais signalés par ticket ont été corrigés en quelques jours. Ça fait plaisir de voir une équipe IA qui livre vraiment des correctifs et écoute ses utilisateurs les plus assidus. »",
    disclosure:
      "Ce texte est de Travis, et [...] signale une coupe. Nous ne l'avons pas payé pour cette citation. Il a en revanche gagné des crédits pour ses signalements. Le principe est expliqué plus bas.",
  },
  queue: {
    title: "Le message resté sans réponse",
    p1: "Il a envoyé un message pendant que l'IA répondait encore. L'application l'a mis en file d'attente, l'en a sorti, puis l'a perdu. Le chat affichait toujours que le travail était en cours. En réalité, plus rien ne tournait.",
    p2: "La faute était la nôtre. Le 14 décembre, nous avions ajouté un contrôle pour éviter d'enregistrer deux fois le même message. Il prenait les messages en attente pour des doublons, et la réponse passait à la trappe.",
    p3: "D'autres en ont fait les frais. On comptait 4 à 13 messages sans réponse par jour, puis 23 à 53. Le signalement est arrivé le 19 décembre au matin. Environ 70 minutes plus tard, le correctif était en ligne.",
    p4: "La file d'attente n'avait pas dit son dernier mot. Le 20 décembre, nous avons corrigé les messages en attente qui partaient vers l'ancien modèle alors que vous en aviez changé. Le 25, ceux qui restaient grisés. Ce dernier bug nous a été signalé par quelqu'un d'autre.",
  },
  selection: {
    title: "Le chat qui oubliait votre modèle",
    p1: "Vous choisissiez un modèle pour un nouveau chat, vous reveniez à un ancien, et lui aussi avait changé. Votre message suivant partait vers le mauvais modèle, au tarif de celui-ci.",
    p2: "Notre premier correctif, le 19 décembre, retenait votre choix tant que l'onglet restait ouvert. Sinon, il devinait d'après la dernière réponse. Le lendemain, nous l'avons jeté pour repartir sur de bonnes bases. Votre choix est désormais enregistré avec le chat.",
  },
  rules: {
    title: "Les consignes permanentes : cinq correctifs à ce jour",
    intro:
      "Une consigne permanente se donne une fois et doit tenir pendant tout le chat. Le nom que doit porter le chat, par exemple. C'est là que nous nous y sommes repris le plus souvent.",
    titles: {
      date: "18 déc.",
      title: "Votre titre reste",
      body: "L'application demandait au modèle de renommer le chat dès que le sujet évoluait. Les titres que vous aviez demandés étaient écrasés. Elle n'y touche plus.",
    },
    wording: {
      date: "21 déc.",
      title: "Les règles de nommage comptent",
      body: "Une consigne du type « renomme ce chat à chaque version » se perdait encore. Nous disons maintenant clairement au modèle qu'elle s'applique.",
    },
    pinned: {
      date: "22 déc.",
      title: "Les consignes épinglées passent devant",
      body: "Les consignes épinglées figurent maintenant aussi en tête de chaque requête au modèle. Raccourcir un long chat ne peut plus les faire disparaître.",
    },
    summary: {
      date: "23 déc.",
      title: "Le résumé garde vos consignes",
      body: "Les longs chats sont résumés pour tenir dans le modèle. Le résumé doit désormais reprendre vos consignes. L'alerte venait d'un autre utilisateur.",
    },
    pin: {
      date: "26 déc.",
      title: "L'épingle qui tombait",
      body: "Quand l'IA réécrivait un fichier épinglé, l'épingle sautait et la consigne n'était plus transmise. Maintenant, elle tient.",
    },
    callout:
      "Réglé ? Je ne vais pas le prétendre. Nous pouvons faire en sorte que votre consigne arrive au modèle. Nous ne pouvons pas garantir qu'il la suive. Le ticket reste ouvert.",
  },
  runaway: {
    title: "Quand un modèle déraille en pleine réponse",
    p1: "Le 23 décembre, Travis a signalé une réponse qui s'était défaite en une suite de mots voisins, sans la moindre phrase. Nous avons ajouté un contrôle qui coupait ce genre de réponse et gardait la partie correcte.",
    p2: "Le lendemain matin, un modèle a répété un seul et même caractère environ 12 000 fois. Le nouveau contrôle ne regardait que les mots et serait passé à côté. Nous en avons ajouté un second.",
    p3: "Le 26 décembre, nous avons retiré les deux. Aucun contrôle ne distingue à coup sûr une réponse cassée d'une réponse simplement inhabituelle, et la couper ne soigne rien. Nous travaillons maintenant sur les causes. Nous ne connaissons pas encore toutes les raisons pour lesquelles un modèle déraille ainsi.",
  },
  small: {
    title: "Les petits défauts comptent aussi",
    intro: "Aucun n'empêchait de travailler. Tous agaçaient.",
    balance:
      "Sur téléphone, un solde de crédits un peu long débordait de sa carte.",
    toolCard:
      "Sur les écrans étroits, les indicateurs d'état d'un outil recouvraient le texte.",
    picker:
      "La liste des outils remontait tout en haut à chaque activation ou désactivation.",
    code: "Certains blocs de code avaient couleurs et numéros de ligne, d'autres non.",
  },
  open: {
    title: "Ce qui reste ouvert",
    intro:
      "Situation au 26 décembre. Si cette liste était vide, je n'y croirais pas moi-même.",
    overloaded:
      "Il arrive que le chat annonce un modèle surchargé pour une demande très courte. Le 21 décembre, un fournisseur coupait sans cesse les requêtes au bout d'une minute environ, même les plus courtes. Si le modèle tourne aussi ailleurs, la réponse y continue désormais. Sinon, l'erreur peut encore apparaître.",
    repeats:
      "Certaines réponses arrivent en double. Nous n'avons pas réussi à reproduire le problème.",
    continue:
      "Quand un fournisseur lâche en plein travail, « Continuer » ne reprend pas toujours proprement. Une partie est corrigée, l'autre non.",
  },
  report: {
    title: "Ce qui rend un signalement utile",
    intro:
      "Inutile de connaître notre code. Quatre informations nous mènent plus vite à la cause :",
    steps: "Ce que vous faisiez juste avant.",
    expected: "Ce que vous attendiez et ce que vous avez obtenu.",
    setup: "Le skill et le modèle que vous utilisiez.",
    time: "L'heure approximative, pour retrouver l'erreur dans nos journaux.",
    privacy:
      "Nous ne lisons pas vos chats pour chercher un bug. Si le chat lui-même compte, joignez-le au ticket. C'est vous qui décidez.",
  },
  rewards: {
    title: "Ce que rapporte un signalement",
    intro:
      "Une fois votre signalement confirmé et le correctif en ligne, des crédits arrivent sur votre compte. Leur nombre dépend de la gravité :",
    critical: "crédits pour un bug critique",
    bug: "crédits pour un bug",
    feature: "crédits pour une idée que nous réalisons",
    small: "crédits pour une petite correction",
    p1: "Un ticket, une récompense. Ouvrez donc un ticket par bug.",
  },
  cta: {
    title: "Quelque chose cloche ? Dites-le-nous.",
    subtitle:
      "Chaque signalement est lu, et vous êtes prévenu dès que le correctif est en ligne.",
    report: "Signaler un bug",
    chat: "Ouvrir un chat",
  },
};
