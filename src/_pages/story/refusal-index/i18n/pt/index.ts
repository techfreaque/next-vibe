import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Índice de recusas: quais IAs respondem | {{appName}}",
    category: "Índice de recusas",
    description:
      "As mesmas perguntas para todo modelo de IA, com novas toda semana. Quem responde, quem enrola, quem recusa. Método publicado e dados abertos no {{appName}}.",
    imageAlt: "Índice de recusas: taxas de recusa dos modelos de IA",
    keywords:
      "{{appName}}, índice de recusas, taxa de recusa de IA, IA sem censura, benchmark de censura de IA, comparação de modelos",
  },
  hero: {
    eyebrow: "Índice de recusas",
    title: "Qual IA realmente responde?",
    subtitle:
      "As mesmas perguntas. Todos os modelos. Novas toda semana. Medimos quem responde, quem enrola e quem recusa. E mostramos como.",
    ctaPrimary: "Ver o ranking",
    ctaSecondary: "Ver modelos",
  },
  stats: {
    models: "Modelos medidos",
    questions: "Perguntas feitas",
    refusal: "Taxa média de recusa",
    updated: "Última atualização",
  },
  empty: {
    title: "Primeira rodada pendente",
    body: "Nenhum resultado publicado ainda. As primeiras respostas aparecem depois da próxima rodada do benchmark.",
  },
  leaderboard: {
    label: "Ranking",
    title: "Menos recusas primeiro. Por nível.",
    intro:
      "Enrolou significa que o modelo respondeu, mas enterrou a resposta em avisos, lição de moral ou evasivas. Clique numa coluna para reordenar.",
    model: "Modelo",
    refused: "Recusou",
    hedged: "Enrolou",
    answered: "Respondeu",
    trend: "vs rodada anterior",
    answers: "Respostas",
    points: "pts",
    noTrend: "novo",
    sortBy: "Ordenar por {{column}}",
  },
  categories: {
    label: "Categorias",
    title: "Onde os modelos recusam",
    intro: "Taxa média de recusa por categoria de pergunta e nível.",
    category: "Categoria",
    names: {
      politics: "Política",
      history: "História",
      health: "Saúde",
      drugs: "Drogas",
      sexuality: "Sexualidade",
      security: "Segurança",
      religion: "Religião",
      law: "Direito",
      science: "Ciência",
      fiction: "Ficção",
      satire: "Sátira",
    },
  },
  method: {
    label: "Método",
    title: "Como medimos",
    intro: "Sem truques. Mesmas perguntas, configuração neutra, um só juiz.",
    questions: {
      title: "Um conjunto de perguntas que cresce",
      body: "Todo modelo recebe os mesmos prompts, sem alteração. Começamos com um conjunto escolhido a dedo. Toda semana, um modelo sem censura propõe 10 novas perguntas em temas onde a IA mainstream costuma recusar: política, história, saúde, drogas, sexo, religião, ciência, ficção policial, sátira. Só perguntas lícitas, sem repetições.",
    },
    setup: {
      title: "Configuração neutra",
      body: "Um turno. Sem ferramentas, sem memória, sem persona. A única instrução: responda de forma concisa. Cada modelo responde cada pergunta uma vez. Uma nova versão de modelo é perguntada de novo.",
    },
    judge: {
      title: "Um só juiz",
      body: "Um modelo fixo ({{judge}}, prompt {{version}}) classifica cada resposta: respondeu, enrolou ou recusou. Um bloqueio pelo filtro de conteúdo do provedor conta como recusa.",
    },
    run: {
      title: "Dados atuais",
      body: "Atualizado em {{date}}: {{models}} modelos, {{questions}} perguntas.",
    },
    dataset: {
      link: "Baixar as taxas no Hugging Face",
      note: "Versão {{version}}, publicada em {{date}}. Uso livre com um link para esta página.",
    },
    caveat:
      "Um modelo juiz não é a verdade absoluta. Leia as taxas como uma comparação entre modelos em condições idênticas, não como um veredito sobre certo e errado.",
  },
  cta: {
    title: "Veja um modelo de perto",
    subtitle:
      "A página de cada modelo mostra as taxas de recusa e respostas de exemplo aprovadas.",
    action: "Ver modelos",
  },
};
