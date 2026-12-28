import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  backToChat: "Voltar ao chat",
  title:
    "Compartilhe seu link. Ganhe {{directPct}} de cada pagamento. Para sempre.",
  description:
    "Quem cria conta pelo seu link te paga {{directPct}} de cada pagamento. Sem prazo de validade, sem teto. Publique uma skill e ganhe {{skillBonusPct}} sobre os usuários que outras pessoas trazem.",
  tagline: "Indicações e skills",

  hero: {
    directEarning: "Você ganha",
    directNote: "de quem você indica, para sempre",
    bonusEarning: "Como criador de skill",
    bonusNote: "quando outros compartilham sua skill, recorrente para sempre",
  },

  commissionTable: {
    youLabel: "Você",
    perMonth: "/ mês",
    colLevel: "Quem ganha",
    colCut: "Parte",
    alwaysYours: "sempre sua",
    heroLabel: "em cada pagamento",
    heroSub: "Recorrente. Para sempre.",
    chainTitle: "10 assinantes. Quanto você ganha por mês.",
    chainSubtitle:
      "Cada nível rende metade do nível acima. Definido uma vez no cadastro: paga para sempre.",
    whoLabel0: "Você: quem indicou a pessoa diretamente",
    whoLabel1: "Criador da skill (se for outra pessoa) ou quem te indicou",
    whoLabel2: "Quem indicou quem te indicou",
    whoLabel3: "Nível 4",
    whoLabel4: "Nível 5",
    whoLabel5: "Nível 6",
    tableNote:
      "Link de indicação: {{directPct}} por usuário. Sua skill compartilhada por outra pessoa: {{skillBonusPct}} por usuário. Os dois recorrentes, para sempre.",
  },

  // Story scenario section
  story: {
    title: "Como a rede se multiplica",
    subtitle:
      "Os mesmos 10 assinantes. Cada nível que entra em ação soma ao seu total: para sempre.",
    totalLabel: "Total / mês",
    addedLabel: "+{{amount}} deste nível",
    levelLabel: "Nível {{n}} ativo",
    level1Desc: "Seus 10 assinantes diretos. {{directPct}} de cada um.",
    level2Desc: "Seus indicados indicam alguém. Você também leva uma parte.",
    level3Desc: "Os indicados deles indicam. A rede continua crescendo.",
    level4Desc: "Quarto grau. Ainda pagando.",
    level5Desc: "Quinto grau.",
    level6Desc: "Sexto grau. Cada centavo, para sempre.",
    noob: {
      label: "Começando",
      earning: "~{{story_noob_earning}}/mês",
      desc: "{{story_noob_users}} assinantes pagantes pelo seu link de indicação. {{directPct}} de cada um: renda passiva com um único post ou artigo de blog.",
    },
    mid: {
      label: "Público crescendo",
      earning: "~{{story_mid_earning}}/mês",
      desc: "{{story_mid_users}} assinantes, entre links de indicação e de skill. Alguns amigos deles também criaram conta. A rede se monta sozinha.",
    },
    pro: {
      label: "Criador consolidado",
      earning: "~{{story_pro_earning}}/mês",
      desc: "{{story_pro_users}} assinantes entre links de indicação e de skill, mais os ganhos de quem eles indicaram. Efeito composto total.",
    },
  },

  overview: {
    title: "Seus ganhos",
    subtitle: "Dados ao vivo. Atualiza a cada pagamento.",
  },

  howItWorks: {
    title: "Como funciona",
    step1Title: "Crie um código de indicação",
    step1Body:
      "Crie códigos diferentes para cada público: amigos, Discord, um post no blog. Cada um é rastreado separadamente.",
    step2Title: "Compartilhe seu link",
    step2Body:
      "Link de indicação → {{directPct}} por usuário, para sempre. Sua skill compartilhada por outros → {{skillBonusPct}} por usuário. Duas fontes, zero trabalho extra.",
    step3Title: "Receba",
    step3Body:
      "Os ganhos são liberados {{holdDays}} dias após cada pagamento: o prazo de reembolso. Depois, use como créditos ou saque em BTC/USDC a partir de {{minPayout}}.",
  },

  manage: {
    codesSubtitle: "Copie um link, compartilhe e veja o dinheiro entrar.",
  },
  myCodes: {
    title: "Seus links",
  },
  cta: {
    title: "Crie uma conta e comece a ganhar",
    description:
      "Pegue seu link de indicação. {{directPct}} de cada pagamento: recorrente, sem prazo de validade. Publique uma skill e ganhe {{skillBonusPct}} quando outros a compartilharem.",
    signUp: "Criar conta",
    logIn: "Entrar",
    pitch1:
      "{{directPct}} de comissão por indicação: recorrente, sem prazo de validade",
    pitch2:
      "Publique uma skill → {{skillBonusPct}} de cada usuário que outros trouxerem para ela",
    pitch3:
      "Liberado {{holdDays}} dias após o pagamento. Saques em BTC/USDC a partir de {{minPayout}}.",
  },
  payout: {
    title: "Saque seus ganhos",
    description: "Duas formas de usar o que você ganhou",
    useAsCredits: "Usar como créditos no chat",
    useAsCreditsDesc:
      "Na hora. Sem mínimo. Converte 1:1 em créditos para conversar com a IA.",
    cryptoPayout: "Sacar em cripto",
    cryptoPayoutDesc: "BTC ou USDC direto na sua carteira.",
    minimumNote:
      "Mínimo: {{minPayout}}. Processado em até {{cryptoPayoutHours}} horas após a aprovação.",
  },
  audienceCallout: {
    title: "Duas formas de ganhar",
    newTitle: "Link de indicação: {{directPct}} por usuário",
    newBody:
      "Compartilhe seu código. Quem criar conta e pagar te rende {{directPct}} de cada pagamento, todo mês, para sempre. Publique uma vez. Ganhe para sempre.",
    newCta: "Pegar meu link de indicação",
    proTitle: "Criador de skill: {{skillBonusPct}} por usuário",
    proBody:
      "Crie uma skill. Compartilhe o link dela. Todo mundo que cria conta pelo seu link te paga {{directPct}}, de forma recorrente. O multiplicador: quando outra pessoa compartilha sua skill com o link dela, você ainda ganha {{skillBonusPct}} como autor da skill. A plataforma registra quem criou cada skill: atribuição passiva, sem trabalho extra.",
    proCta: "Criar uma skill",
  },
  discord: {
    title: "Entre na comunidade",
    description:
      "Troque estratégias, tire dúvidas e conheça outras pessoas que estão ganhando.",
    cta: "Entrar no Discord",
  },
};
