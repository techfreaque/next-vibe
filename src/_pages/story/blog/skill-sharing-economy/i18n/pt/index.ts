import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Crie uma habilidade. Compartilhe o link. Ganhe todo mês.",
    description:
      "Habilidades do {{appName}} são IAs prontas que você cria uma vez. Seu link rende {{directPct}} de cada pagamento do usuário e {{skillBonusPct}} quando outros o compartilham.",
    category: "Economia de habilidades",
    imageAlt:
      "Uma pessoa criando habilidades de IA e ganhando renda recorrente ao compartilhá-las",
    keywords:
      "habilidades de IA, renda passiva, programa de indicação, {{appName}}, IA personalizada, compartilhar habilidades, economia de habilidades",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Economia de habilidades",
    readTime: "7 min de leitura",
    title: "Crie uma habilidade. Compartilhe o link. Ganhe todo mês.",
    subtitle:
      "Monte uma IA pré-configurada uma vez. Compartilhe onde quiser. Ganhe {{directPct}} recorrentes de cada pagamento que as pessoas que criarem conta por ela fizerem.",
    quote:
      '"Criei uma habilidade de raciocínio clínico para estudantes de medicina. Três meses depois, ela paga a minha assinatura e ainda sobra."',
  },
  whatAreSkills: {
    title: "O que são habilidades no {{appName}}?",
    p1: "Uma habilidade junta o prompt de sistema, a persona, a escolha de modelo para cada modalidade, a voz e as configurações de imagem numa IA reutilizável. Pense numa receita: você acerta os ingredientes uma vez e qualquer pessoa pode usar.",
    p2: "A plataforma tem {{modelCount}} modelos: populares, open source, sem censura. Cada habilidade define qual modelo usar para conversa, qual para visão, qual para gerar imagens, com qual voz falar. A maioria dos usuários nunca vai mexer nisso. Eles só usam a habilidade. Você, que cria, resolve isso uma vez.",
    p3: "Criar habilidades é grátis. Não precisa de assinatura paga. Nem de código. Se você consegue descrever o que quer que uma IA faça, consegue criar uma habilidade.",
    buildTitle: "Três jeitos de criar uma habilidade",
    build1Title: "Manualmente na página da habilidade",
    build1Body:
      "Controle total. Configure cada opção direto. Bom se você sabe exatamente o que quer.",
    build2Title: "Peça à Thea ou ao Hermes numa conversa",
    build2Body:
      "Descreva o que você quer criar. Faça um brainstorm: deixe que escrevam o prompt de sistema, questionem suas ideias, iterem. O melhor jeito de criar algo com nuance. Eles conhecem a plataforma.",
    build3Title: "Para desenvolvedores: gere um skill.ts",
    build3Body:
      "Peça ao seu agente para criar um arquivo de habilidade. Ele gera um skill.ts com a mesma estrutura das habilidades de persona nativas: pronto para commitar e usar na hora.",
  },
  shareLink: {
    title: "Como o link de compartilhamento faz você ganhar",
    p1: "Quando você clica em Compartilhe e ganhe em qualquer habilidade, recebe uma URL que faz duas coisas ao mesmo tempo:",
    bullet1:
      "Mostra a habilidade aos visitantes: o que ela faz, como está configurada, que tipo de IA ela é",
    bullet2:
      "Coloca você na cadeia de indicação: quem criar conta por esse link fica atribuído a você",
    p2: "Na prática, essa atribuição significa: quando alguém cria conta pelo link da sua habilidade, você é quem indicou diretamente. Você ganha {{directPct}} de cada pagamento que essa pessoa fizer, para sempre. E quando outro membro compartilha sua habilidade com o próprio link, você ainda ganha {{skillBonusPct}} como criador: sobre usuários que você nunca abordou.",
    p3: "Não é uma recompensa única. Não é bônus de cadastro. Cada renovação de assinatura, cada recarga, cada compra. Você ganha {{directPct}} disso. Você fez o trabalho uma vez.",
    p4: "A URL fica assim: {{appName}}/track?ref=YOUR_CODE&url=/en/skill/SKILL_ID",
  },
  examples: {
    title: "Habilidades que as pessoas compartilham e que rendem",
    p1: "As habilidades de maior sucesso resolvem um problema específico e recorrente, difícil de explicar sem mostrar. Estes padrões funcionam:",
    example1Title: "A persona especialista",
    example1Body:
      "Um estudante de medicina cria uma habilidade que conversa como um colega clínico sênior: casos, diagnósticos diferenciais, raciocínio sob pressão. Compartilhada em fóruns de medicina. Cada cadastro dessa comunidade paga todo mês.",
    example2Title: "O produto de verdade de quem vende conhecimento",
    example2Body:
      "Coaches, consultores, criadores de cursos. Vendem PDFs e chamadas de Zoom. Uma habilidade bem feita com a experiência real deles gera renda recorrente sem o custo operacional. Isso é melhor que um curso.",
    example3Title: "A opção sem censura",
    example3Body:
      "Habilidades com modelos sem censura para escrita criativa, roleplay ou debate. Compartilhadas em comunidades onde a censura das IAs populares é uma frustração diária. Alta intenção de cadastro.",
    example4Title: "O revisor de código do desenvolvedor",
    example4Body:
      "Conhece sua stack e aplica as convenções do seu time. Compartilhado em comunidades de engenharia cheias de gente que gasta $100–200/mês com IA. Cadastros de alto valor que ficam.",
  },
  theMath: {
    title: "A conta: {{directPct}} por usuário por mês, para sempre",
    p1: "Quando alguém cria conta pelo link da sua habilidade e assina, você ganha {{directPct}} de cada pagamento. Outras pessoas compartilham sua habilidade? Você ganha {{skillBonusPct}} sobre os cadastros delas também. Não só no primeiro mês. Todo mês, enquanto a assinatura durar.",
    tableHeaderProfile: "Perfil do usuário",
    tableHeaderSpend: "Gasto mensal",
    tableHeaderEarn: "Você ganha/mês (pelo link)",
    row1Profile: "Assinante Starter",
    row1Spend: "{{planPrice}}/mês",
    row1Earn: "{{planEarn}}/mês",
    row2Profile: "Starter + 1 pacote de créditos",
    row2Spend: "{{plusPackSpend}}/mês",
    row2Earn: "{{plusPackEarn}}/mês",
    row3Profile: "Uso intenso: Starter + {{heavyPacks}} pacotes",
    row3Spend: "{{heavySpend}}/mês",
    row3Earn: "{{heavyEarn}}/mês",
    row4Profile: "Uso pesado: Starter + {{powerPacks}} pacotes",
    row4Spend: "{{powerSpend}}/mês",
    row4Earn: "{{powerEarn}}/mês",
    p2: "A habilidade é a isca. O link é a receita. Você ganha se a pessoa usar sua habilidade todo dia ou trocar por outra: a atribuição da indicação fica com você de qualquer jeito.",
    p3: "Compartilhe uma habilidade em cinco lugares. Uma parte clica. Uma parte cria conta. Esses cadastros pagam {{directPct}} para você todo mês. Compartilhe outra habilidade no mês seguinte. Seus ganhos crescem sem trabalho proporcionalmente maior.",
  },
  chain: {
    title: "Você também ganha quando seus usuários indicam outros",
    p1: "Quando quem você indicou indica outras pessoas, você também recebe uma parte desses pagamentos: até 5 níveis de profundidade, cada nível pela metade:",
    level1:
      "Nível 2 (indicados dos seus indicados): ~{{skillBonusPct}} de cada pagamento",
    level2: "Nível 3: ~{{level3Pct}} de cada pagamento",
    level3: "Nível 4: ~{{level4Pct}} de cada pagamento",
    level4: "Nível 5: ~{{level5Pct}} de cada pagamento",
    p2: "Sendo honesto: os bônus da cadeia encolhem rápido. Os {{directPct}} das indicações diretas pela habilidade são de onde vem quase toda a sua renda. Trate os ganhos da cadeia como bônus: não otimize por profundidade, otimize por compartilhamentos de qualidade.",
  },
  howTo: {
    title: "5 minutos até o seu primeiro link",
    step1Title: "Crie ou encontre uma habilidade",
    step1Body:
      "Crie do zero na página da habilidade, peça ajuda à Thea ou ao Hermes para rascunhar, ou encontre uma habilidade nativa que valha compartilhar.",
    step2Title: "Abra a habilidade",
    step2Body:
      "Clique na habilidade para ver a página de detalhes. É lá que fica o botão Compartilhe e ganhe.",
    step3Title: "Gere seu link",
    step3Body:
      "Clique em Compartilhe e ganhe. Se você tem um código de indicação, selecione. Se não, crie um em três segundos. Seu link leva seu código de indicação e o ID da habilidade: a atribuição é rastreada automaticamente.",
    step4Title: "Compartilhe onde faz diferença",
    step4Body:
      "Publique em comunidades onde as pessoas usariam a habilidade de verdade: servidores do Discord, subreddits, tópicos de fórum, posts de blog, canais do Slack. Específico vence genérico.",
    step5Title: "Acompanhe o painel",
    step5Body:
      "Seu painel de indicações mostra visitantes, cadastros e ganhos em tempo real. Cada novo cadastro pelo seu link são {{directPct}} de receita recorrente.",
  },
  close: {
    title: "A habilidade é o produto. O link é a receita.",
    p1: 'A maioria das pessoas vê programas de indicação como compartilhar um link genérico de cadastro. Funciona, mas é difícil de vender. "Olha o link de uma plataforma de IA" não leva a lugar nenhum. "Olha uma IA que pensa como um clínico sênior" é algo que as pessoas realmente mandam adiante.',
    p2: "Crie o que você mesmo gostaria de usar. Seja específico. Depois compartilhe o link. Os {{directPct}} vêm sozinhos.",
    createSkill: "Criar sua primeira habilidade",
    referralPage: "Configurar seu código de indicação",
  },
};
