import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Ganhe com o {{appName}}: renda recorrente por indicação",
    category: "Ganhe",
    description:
      "Indique o {{appName}} e ganhe {{directPct}} de cada pagamento dos seus indicados enquanto eles pagarem. Publique uma skill e ganhe {{skillBonusPct}} sobre quem outros trazem.",
    imageAlt: "Ganhe com o {{appName}}",
    keywords:
      "{{appName}}, programa de indicação, afiliados, comissão recorrente, skills de IA, renda passiva",
  },
  hero: {
    eyebrow: "Ganhe",
    title: "Indique o que você usa. Receba todo mês.",
    subtitle:
      "{{directPct}} de cada pagamento de quem você trouxer. Não uma vez só: todo mês que a pessoa pagar. Publique uma skill e ganhe {{skillBonusPct}} sempre que outra pessoa compartilhar.",
    ctaPrimary: "Pegar meu link",
    ctaSecondary: "Criar uma skill",
  },
  start: {
    label: "Do zero",
    title: "Três passos. Sem precisar de público.",
    intro:
      "Você não precisa ser influenciador. Um amigo que fica já te paga todo mês que continuar.",
    step1: {
      title: "Pegue seu link",
      body: "Crie uma conta grátis e abra a página de indicação. Seu link pessoal fica pronto em segundos.",
    },
    step2: {
      title: "Compartilhe o link ou uma skill",
      body: "Mande o link num chat, num README, num vídeo. Ou publique uma skill: o link dela já leva sua indicação automaticamente.",
    },
    step3: {
      title: "Ganhe em cada pagamento",
      body: "{{directPct}} de tudo que a pessoa pagar, todo mês. Quando outro membro traz alguém pela sua skill, você também ganha {{skillBonusPct}} desse usuário.",
    },
  },
  split: {
    label: "A divisão",
    title: "Para onde vai cada pagamento",
    perUser: "Por usuário no plano de {{examplePrice}}/mês",
  },
  facts: {
    direct: "por indicação, recorrente",
    skill: "como criador da skill, quando outros compartilham",
    payout: "saque mínimo em cripto",
    hours: "processamento do saque em cripto",
    hoursValue: "{{cryptoPayoutHours}} h",
  },
  cta: {
    title: "Seu link está a um clique.",
    subtitle:
      "Conta grátis. Sem gasto mínimo. Os ganhos viram créditos depois do prazo de reembolso de {{holdDays}} dias. Saque em BTC ou USDC a partir de {{minPayout}}.",
    primary: "Pegar meu link",
    secondary: "Ler o guia para iniciantes",
    partners: "Para criadores e newsletters",
  },
};
