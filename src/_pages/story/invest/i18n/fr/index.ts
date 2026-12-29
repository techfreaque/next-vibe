import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Investir dans {{appName}}",
  meta: {
    title: "Investir dans {{appName}} : l'IA non censurée",
    description:
      "Avec {{appName}}, c'est l'utilisateur qui décide à quoi l'IA répond. Qui paie, ce que nous gagnons, ce qui peut mal tourner. Dès {{ticket}}.",
    category: "Investir",
    imageAlt: "Investir dans {{appName}}",
    keywords:
      "investir dans {{appName}}, startup IA, IA non censurée, business angel, IA open source",
  },
  hero: {
    eyebrow: "Investir dans {{appName}}",
    title: "Investissez dans une IA qui répond.",
    subtitle:
      "{{appName}} réunit {{catalogChatCount}} modèles de chat dans un seul compte, du plus strict au non censuré, et d'autres pour les images, la vidéo et la musique. L'utilisateur choisit celui qui lui répond. Nous ne nous en mêlons pas.",
    cta: "Écrivez-nous",
    ticket: "Tickets à partir de {{ticket}}",
  },
  choice: {
    title: "Une question. Qui doit y répondre ?",
    tiers: {
      mainstream: "Les filtres de leurs éditeurs restent actifs.",
      open: "Publiés par leurs créateurs pour tout le monde.",
      uncensored:
        "Ils ne se dérobent pas. L'utilisateur confirme une fois qu'il est majeur.",
    },
    link: "Voir tous les modèles",
  },
  who: {
    title: "Qui l'utilise, et qui paie ?",
    intro:
      "Des gens que d'autres IA ont éconduits. L'essai est gratuit. Au-delà de {{freeCredits}} crédits gratuits par mois, il faut une formule payante.",
    items: {
      blunt: {
        title: "Ceux qui posent des questions directes",
        body: "Sur la santé, le droit, la politique ou le sexe. Ils veulent une réponse, pas une leçon de morale.",
      },
      writers: {
        title: "Les auteurs",
        body: "Un méchant doit pouvoir être méchant. Une IA qui se défile au milieu d'une scène ne leur sert à rien.",
      },
      builders: {
        title: "Les développeurs et les entreprises",
        body: "Ils branchent nos modèles sur leurs logiciels ou font tourner toute la plateforme sur leur propre serveur.",
      },
    },
  },
  why: {
    title: "Pourquoi maintenant, et pourquoi nous ?",
    items: {
      models: {
        title: "Les bons modèles sont à la portée de tous",
        body: "Chacun peut aujourd'hui télécharger un modèle d'IA performant, parfois déjà débarrassé de ses refus. Plus besoin de l'accord d'un grand laboratoire.",
      },
      live: {
        title: "Le produit existe déjà",
        body: "{{appName}} est en ligne depuis {{foundedYear}}. Essayez-le et lisez le code avant de nous écrire.",
      },
      team: {
        title: "Un fondateur, beaucoup d'agents IA",
        body: "Nos agents écrivent le code, répondent au support et corrigent les erreurs. Le fondateur tranche sur l'argent, le juridique et le design. Nous construisons donc beaucoup avec très peu de salaires.",
      },
    },
    teamLink: "Comment nous travaillons avec des agents",
  },
  moat: {
    title: "Pourquoi les géants ne le font-ils pas ?",
    items: {
      rules: {
        title: "Ils doivent plaire à tout le monde",
        body: "Écoles, banques et administrations utilisent la même IA. Les règles sont donc écrites pour le client le plus prudent.",
      },
      labs: {
        title: "Ils vendent leurs propres modèles",
        body: "Chez nous, les modèles de {{catalogLabCount}} laboratoires se côtoient. Aucun n'aime envoyer ses clients chez un concurrent.",
      },
      open: {
        title: "Ils gardent leur code pour eux",
        body: "Le nôtre est ouvert. Chacun peut vérifier ce que devient une question, ou faire tourner la plateforme sans nous.",
      },
    },
  },
  income: {
    title: "Comment gagnons-nous de l'argent ?",
    intro:
      "Chaque réponse coûte des crédits. Un crédit vaut {{creditValue}}. On les achète avec une formule mensuelle.",
    items: {
      free: {
        title: "Gratuit",
        body: "{{guestCredits}} crédits par mois sans compte, {{freeCredits}} avec un compte, {{maxCredits}} avec notre newsletter. Sans carte bancaire.",
      },
      plans: {
        title: "Formules",
        body: "{{planList}} par mois. Plus la formule est grande, plus elle contient de crédits.",
      },
      packs: {
        title: "Recharges",
        body: "{{packCredits}} crédits de plus pour {{packPrice}}, pour ceux qui ont déjà une formule.",
      },
      margin: {
        title: "Ce qui nous reste",
        body: "Le prix d'une réponse couvre le modèle, les frais de paiement, les serveurs et les crédits gratuits. Et il nous en reste une part.",
      },
      referrals: {
        title: "Ce que nous partageons",
        body: "Jusqu'à {{totalPct}} d'un paiement revient aux personnes qui ont amené le client.",
      },
    },
  },
  money: {
    title: "Que devient votre argent ?",
    items: {
      reach: {
        title: "Plus de gens nous trouvent",
        body: "Par les moteurs de recherche, les créateurs et les communautés, dans toutes les langues que nous proposons.",
      },
      product: {
        title: "Plus de gens restent",
        body: "Grâce aux compétences IA que les utilisateurs partagent, aux chats publics et à des outils qui leur épargnent du travail.",
      },
      terms: {
        title: "Le contrat d'abord, l'argent ensuite",
        body: "Ce que vous apportez, ce que vous recevez en échange et ce que nous en faisons : tout est fixé par écrit avant le moindre versement.",
      },
    },
  },
  risks: {
    title: "Qu'est-ce qui peut mal tourner ?",
    intro: "Pas mal de choses. Lisez ceci avant de nous écrire.",
    items: {
      loss: {
        title: "Vous pouvez tout perdre",
        body: "Nous sommes une jeune entreprise. N'investissez que l'argent dont vous pouvez vous passer.",
      },
      founder: {
        title: "Beaucoup dépend d'une seule personne",
        body: "Si le fondateur n'est plus là, nos agents ne peuvent pas prendre sa place.",
      },
      providers: {
        title: "Nous achetons à d'autres",
        body: "Les fournisseurs peuvent augmenter leurs prix ou retirer un modèle. Nous en avons plusieurs, mais nous le sentirions passer.",
      },
      law: {
        title: "Les lois changent",
        body: "De plus en plus d'États écrivent leurs propres règles sur l'IA. Celle qui n'est pas censurée sera regardée de plus près.",
      },
      rivals: {
        title: "D'autres peuvent le faire aussi",
        body: "Notre code est ouvert et les petits concurrents vont vite. À nous de rester meilleurs.",
      },
    },
  },
  start: {
    title: "Par où commencer ?",
    steps: {
      write: {
        title: "Vous nous écrivez",
        body: "Qui vous êtes, à quel montant vous pensez à peu près et ce que vous voulez savoir.",
      },
      talk: {
        title: "Nous en parlons",
        body: "Vous posez vos questions. Nous vous montrons aussi des chiffres qui ne figurent pas sur cette page.",
      },
      decide: {
        title: "Vous décidez",
        body: "Prenez votre temps et demandez un avis indépendant. Rien n'est conclu tant que les deux parties n'ont pas signé.",
      },
    },
    notice:
      "Cette page est une invitation à discuter. Ce n'est pas une offre de vente de parts ou d'autres titres financiers, et nous ne promettons aucun rendement.",
  },
};
