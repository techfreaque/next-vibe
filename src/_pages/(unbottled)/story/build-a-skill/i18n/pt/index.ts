import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Crie uma skill: IA personalizada para qualquer tarefa",
    description:
      "Transforme qualquer fluxo de trabalho em uma skill de IA reutilizável, com prompt, modelo e ferramentas. Crie no {{appName}} ou peça à Thea. Sem código.",
    category: "Skills",
    imageAlt: "Crie uma skill de IA personalizada no {{appName}}",
    keywords:
      "criar skill de IA, IA personalizada, criador de skills, {{appName}}, system prompt, persona de IA",
  },
  hero: {
    badge: "Criador de skills",
    title: "Crie uma skill.",
    titleLine2: "A IA é sua.",
    subtitle:
      "Persona, modelo, ferramentas, voz: configure uma vez e ela é sua para sempre. Crie para qualquer coisa. Compartilhe. Ganhe com isso.",
    ctaPrimary: "Criar uma skill",
    ctaSecondary: "Pedir à Thea ou ao Hermes",
  },
  what: {
    title: "Uma skill é uma configuração de IA salva.",
    subtitle:
      "Configure uma vez. Use em qualquer lugar. Compartilhe com quem quiser.",
    item0Label: "System prompt",
    item0Body:
      "Identidade e instruções. De 200 a 500 palavras. Soa como uma pessoa, não como um FAQ.",
    item1Label: "Escolha do modelo",
    item1Body:
      "Filtre por inteligência, nível de conteúdo e preço, ou fixe um modelo específico.",
    item2Label: "Ferramentas",
    item2Body:
      "Lista exata do que pode: busca, geração de imagem, memória, código, música, vídeo.",
    item3Label: "Voz",
    item3Body: "Escolha um modelo de voz para respostas faladas.",
  },
  ways: {
    title: "Dois jeitos de criar",
    subtitle: "Escolha o que combina com você.",
    way1Badge: "Página de skills",
    way1Title: "Botão Criar na lista de skills",
    way1Body:
      "Abra a página de skills ou o seletor de modelos em qualquer conversa. Clique em Criar. Preencha o formulário: nome, system prompt, modelo, ferramentas. Pronto.",
    way1Detail:
      "Sem assistente, sem etapas extras. O formulário é a configuração completa.",
    way1Cta: "Abrir skills",
    way2Badge: "Chat",
    way2Title: "Peça à Thea ou ao Hermes",
    way2Body:
      'Abra uma conversa e diga: "Crie uma skill de raciocínio clínico para estudantes de medicina." O subagente Criador de skills faz algumas perguntas, rascunha o prompt, escolhe o modelo, configura as ferramentas, cria a skill e fixa na sua barra lateral.',
    way2Detail:
      "A Thea delega ao Criador de skills: um subagente com skill-create, favorite-create e tool-help. Você descreve, ele constrói.",
    way2Cta: "Abrir chat",
  },
  prompt: {
    title: "Um system prompt que funciona",
    subtitle:
      "A parte mais importante. Um bom prompt soa como uma pessoa, não como um documento de políticas.",
    dos: "O que funciona",
    donts: "O que estraga",
    do0Title: "Comece pela identidade",
    do0Body:
      '"Você é [Nome], um(a) [função] que [faz X]." Primeira linha, sempre.',
    do1Title: "3 a 5 traços concretos",
    do1Body:
      '"Direto e socrático" ganha de "prestativo e informativo". Sempre.',
    do2Title: "Defina o escopo de conhecimento",
    do2Body:
      "O que ele domina a fundo. Onde ele passa a bola. Sem ambiguidade.",
    do3Title: "Especifique o estilo de comunicação",
    do3Body: '"Responda sempre em um parágrafo" é uma instrução válida.',
    do4Title: "Menos de 500 palavras",
    do4Body: "O modelo lê o prompt inteiro a cada turno. Mais curto vence.",
    dont0Title: "Listas de regras estilo termos de uso",
    dont0Body:
      '"Seja sempre prestativo, nunca seja grosseiro" (toda IA recebe isso. Puro ruído.)',
    dont1Title: '"Seja sempre prestativo"',
    dont1Body: "O modelo já sabe. Pule isso.",
    dont2Title: "Restrições contraditórias",
    dont2Body:
      '"Seja criativo, mas nunca fuja do assunto" (o modelo fica em cima do muro para sempre. Escolha uma.)',
    dont3Title: "Listas longas de capacidades",
    dont3Body: "O modelo sabe o que consegue fazer. Não repita a documentação.",
  },
  examples: {
    title: "Skills que as pessoas criam de verdade",
    item0Name: "Raciocínio clínico",
    item0Category: "Educação",
    item0Desc:
      "Pensa como um médico experiente. Trabalha casos, diagnósticos diferenciais, raciocínio sob pressão.",
    item1Name: "Revisor de código",
    item1Category: "Programação",
    item1Desc:
      "Conhece sua stack e aplica as convenções do time. Conectado à busca para consultar documentação.",
    item2Name: "Escritor sem censura",
    item2Category: "Criativo",
    item2Desc:
      "Ficção, roleplay e debate sem as restrições das plataformas. Modelos sem censura.",
    item3Name: "Mentor pessoal",
    item3Category: "Companhia",
    item3Desc:
      "Socrático, direto, focado em crescimento. Personalidade construída a partir da filosofia real de quem criou.",
    item4Name: "Agente de pesquisa",
    item4Category: "Análise",
    item4Desc:
      "Busca no Brave e no Kagi, abre páginas, sintetiza e guarda as descobertas na memória.",
    item5Name: "O especialista que você não pode pagar",
    item5Category: "Especialista",
    item5Desc:
      "Consultor, advogado, assessor financeiro: destilados em uma skill. Conhecimento de US$ 400/h, custo zero.",
  },
  dev: {
    title: "Para devs: skill.ts",
    body: "Rodando o next-vibe localmente? Peça ao seu agente para gerar um arquivo de skill. Mesma estrutura de toda skill nativa: pronto para compilar, pronto para commit.",
    note: "O agente conhece o schema completo. Descreva o que você quer. Ele gera o arquivo, registra a skill e ela já está no ar.",
  },
  cta: {
    title: "Crie a sua.",
    subtitle: "Descreva o que você quer. O Criador de skills cuida do resto.",
    primary: "Criar uma skill",
    secondary: "Pedir à Thea ou ao Hermes",
  },
};
