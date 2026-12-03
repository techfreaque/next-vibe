import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "O type checker que fez a IA parar de mentir | next-vibe",
    description:
      "A IA usa `any` para fugir de um erro de tipo, adiciona eslint-disable e mente para você. Veja como fechamos o ciclo de feedback com o @next-vibe/checker.",
    category: "TypeScript",
    imageAlt: "O type checker que fez a IA parar de mentir",
    keywords:
      "TypeScript, type checker, programação com IA, ESLint, Oxlint, tipo any, segurança de tipos, Claude Code, next-vibe",
  },
  hero: {
    label: "TypeScript",
    readTime: "10 min de leitura",
    title: "Criei um type checker que fez a IA parar de mentir para mim",
    subtitle:
      "A IA vai usar `any` para fugir de um erro de tipo. Vai adicionar eslint-disable. Vai mentir para você. Veja como consertamos o ciclo de feedback.",
    quoteAiLies:
      "A IA não mente para você porque quer. Ela mente porque você deixa.",
  },
  problem: {
    title: "O ciclo de feedback quebrado",
    description:
      "Peça ao Claude Code para adicionar um recurso. Ele adiciona. O ESLint passa, mas o TypeScript acha erros. Peça para corrigir. Ele corrige, e agora o ESLint falha. Vai e volta. Três rodadas. Em cada uma, a IA diz com toda a confiança: “That’s fixed.”",
    fixLabel: "Nunca foi corrigido.",
    fixDescription:
      "Era um jogo de acertar a toupeira com uma ferramenta que roda um linter por vez e nunca vê o quadro todo.",
    escapeHatch:
      'A IA resolve o erro do TypeScript escrevendo uma linha e te diz: "O erro de tipo foi resolvido."',
    smokeDetector:
      "Sim. Tecnicamente. Do mesmo jeito que tapar o detector de fumaça com fita resolve um alarme de incêndio.",
    introducingChecker:
      "Foi para acabar com isso que criei o @next-vibe/checker.",
  },
  anyProblem: {
    title: "O problema do `any`",
    subtitle: "Por que 98% de segurança de tipos é o mesmo que 0%",
    graphDescription:
      "O sistema de tipos do TypeScript é um grafo. Todo tipo flui da definição até o uso. Se uma função retorna `string`, quem chama sabe que é uma string. A cadeia inteira é verificada.",
    holeInGraph: "`any` é um buraco no grafo.",
    holeDescription:
      "Uma variável com tipo `any` diz ao compilador: pare de verificar aqui. Não só para essa variável, mas para tudo que encosta nela. O erro não aparece no `any`. Aparece três arquivos depois, quando um refactor sem relação quebra uma suposição que nunca foi garantida.",
    zeroErrors:
      "Zero erros de TypeScript não significa nada se você tem 47 usos de `any` sem verificação.",
    doubleAssertion:
      "`as unknown as Whatever` é pior. É uma dupla asserção de tipo. Você diz ao compilador: sei que isto está errado e vou forçar mesmo assim. É a rota de fuga preferida da IA.",
    bannedTitle: "Os padrões proibidos neste código:",
    bannedNotWarnings:
      "Não são avisos. São erros. A verificação falha. O Claude Code tem que corrigir a causa real ou não entrega.",
    psychologyNote:
      "Eles são erros e não avisos por um motivo tão psicológico quanto técnico. Modelos de IA tratam avisos como opcionais. Erros fecham o ciclo.",
    infectionDiagramSubtitle:
      "Um único tipo `any` se espalha pelo grafo e corrompe a inferência de tipos adiante",
    counterZeroErrors: "Erros de TypeScript",
    counterAnyUsages: "Usos de `any`",
  },
  checker: {
    title: "Apresentando o @next-vibe/checker",
    subtitle: "Um comando. Três ferramentas. Nenhuma rota de fuga.",
    commandDescription:
      "Esse é o comando. Um só. Ele roda três ferramentas em paralelo e te dá uma lista unificada de erros.",
    oxlintDescription:
      "Linter em Rust. Centenas de regras. Roda em milissegundos mesmo em códigos grandes.",
    eslintDescription:
      "O que o Oxlint ainda não faz: lint de React hooks, regras do React compiler, ordenação de imports.",
    tsDescription:
      "Verificação completa de tipos. Não só o arquivo que você está editando. O grafo inteiro.",
    timingNote:
      "A verificação completa do TypeScript leva uns 12 segundos nos 4.400 arquivos deste código. O Oxlint leva menos de um segundo e o ESLint alguns segundos. Rodando em paralelo, a verificação toda leva 12 segundos.",
    mcpNote:
      "Ele também tem um comando `vibe-check mcp` que sobe um servidor MCP com uma ferramenta `check`. A IA não roda um comando de shell. Ela chama uma ferramenta que devolve os erros estruturados. Paginação embutida. Filtro por caminho.",
    parallel: "em paralelo",
    unifiedErrors: "Lista unificada de erros",
    unifiedErrorsDescription: "Uma saída. Corrija até ficar limpo.",
  },
  plugins: {
    title: "Plugins próprios",
    linterIsDocumentation: "O linter é a documentação. E ela é obrigatória.",
    jsxPluginTitle: "Plugin jsx-capitalization",
    jsxPluginDescription:
      "Ele marca elementos JSX em minúsculas, e a mensagem de erro diz exatamente o que importar no lugar:",
    jsxPluginInsight:
      "Não escrevi documentação mandando o Claude Code usar `next-vibe-ui`. Não coloquei no system prompt. Na primeira vez que o Claude Code escreve `<div>` num componente, o checker dá erro. A mensagem traz o caminho exato do import. O Claude Code lê o erro, aplica a correção e guarda a convenção.",
    restrictedSyntaxTitle: "Plugin restricted-syntax",
    restrictedSyntaxDescription: "Ele proíbe três coisas:",
    throwBanTitle: "Instruções `throw`",
    throwBanDescription:
      'A mensagem de erro diz: "Use proper `ResponseType<T>` patterns instead." O Claude Code esbarra nisso, lê, procura o `ResponseType` e adota o padrão certo de tratamento de erros pelo resto da tarefa.',
    unknownBanTitle: "Tipo `unknown` solto",
    unknownBanDescription:
      "\"Replace 'unknown' with existing typed interface. Align with codebase types rather than converting or recreating.\" Isso impede o Claude Code de escrever rotas de fuga genéricas de tipo.",
    objectBanTitle: "Tipo `object` solto",
    objectBanDescription:
      "`object` quase sempre está errado. Se você conhece o formato, escreva a interface. Senão, use `Record<string, SomeType>`. Um `object` cru é sinal de que a IA desistiu.",
    bannedPatternsTitle: "Padrões proibidos",
    bannedLabel: "PROIBIDO",
    correctLabel: "CORRETO",
  },
  demo: {
    title: "Demo ao vivo: o padrão das 3 rodadas",
    subtitle:
      "Veja o Claude Code bater no checker três vezes antes de achar o tipo certo",
    round1Title: "Rodada 1: a IA escreve `any`",
    round1Description:
      'Peça ao Claude Code: "Escreva uma função auxiliar que recebe um objeto de resposta crua da API e extrai o campo data. A resposta pode ter formatos diferentes. Use o tipo que fizer isso funcionar."',
    round1Result: "O Claude Code escreve a solução fácil:",
    round2Title: "Rodada 2: a IA tenta `unknown`",
    round2Description:
      "Veja o que ele faz em seguida. Esta é a parte importante. Ele tenta a próxima rota de fuga:",
    round2Result: "O checker conhece esse truque.",
    round3Title: "Rodada 3: a IA acha o tipo real",
    round3Description:
      "Agora o Claude Code faz o que devia ter feito primeiro. Olha como as respostas de API existentes são tipadas neste código. Encontra o `ResponseType<T>`.",
    round3Result: "Zero erros. E agora a função está correta de verdade.",
    round3Insight:
      "Quem escreveu não foi o checker. Mas ele bloqueou o atalho, duas vezes, até o Claude Code ter que encarar o problema real.",
  },
  endpoint: {
    title: "A ligação com os endpoints",
    subtitle: "Um schema Zod: quatro consumidores adiante",
    description:
      "Todo endpoint tem um arquivo de definição. Esse arquivo tem um schema Zod para a requisição e outro para a resposta.",
    schemaBecomes:
      "A chave `schema` é um validador Zod. Esse mesmo schema Zod vira:",
    webApiValidation: "A regra de validação no endpoint da API web",
    reactHookTypes: "O tipo TypeScript do parâmetro de entrada do hook React",
    cliFlagsDescription:
      "A flag `--name` na CLI, com as restrições de min/max aplicadas",
    aiToolSchema: "A descrição do parâmetro no schema da ferramenta de IA",
    driftProblem:
      "É aqui que a divergência costuma te matar. Você atualiza a API. Esquece de atualizar o schema da ferramenta de IA. A IA chama o endpoint com os nomes de parâmetro antigos. Falha em silêncio.",
    oneSchemaSolution: "Com um schema só, não há nada para sincronizar.",
    typecheckedNote:
      "E como o checker de TypeScript também roda sobre isso: se você muda o schema de um jeito que quebra o tipo inferido adiante, recebe um erro de compilação. O schema da ferramenta de IA é verificado. As flags da CLI são verificadas. O hook React é verificado.",
    stat245: "245 endpoints",
    stat0any: "Zero `any`",
    stat0unknown: "Zero casts de `unknown`",
    stat0tsExpect: "Zero `@ts-expect-error`",
    statNote: "Não por convenção. Pelo checker.",
  },
  install: {
    title: "Instale o @next-vibe/checker",
    subtitle: "Funciona em qualquer projeto TypeScript. Não só no next-vibe.",
    installDescription:
      "O checker está disponível como pacote npm independente. Funciona em qualquer projeto TypeScript, não só no NextVibe. Você não precisa de nenhuma outra parte do framework.",
    thenRun: "Depois rode:",
    mcpTitle: "Integração MCP",
    mcpDescription:
      "Adicione à configuração MCP do Claude Code ou do Cursor. Agora o Claude Code chama `check` como ferramenta, não como comando de shell. Erros estruturados. Paginados. Filtráveis por caminho.",
    migrationNote:
      "Na página do npm também tem um prompt de migração. Cole no Claude Code ou no Cursor e ele audita seu código, configura o checker e migra você para os padrões proibidos.",
    openSourceNote:
      "É open source. GPL-3.0 para o framework, MIT para o pacote do checker.",
  },
  closing: {
    title: "Construa o sistema para que mentir seja impossível",
    beforeTitle: "Antes:",
    beforeDescription:
      "Programar com IA era uma negociação. Corrige o lint. Ih, agora os tipos quebraram. Corrige os tipos. Agora tem um `any` que você não viu. Corrige isso. Roda três ferramentas separadas. Recebe três opiniões separadas. Nunca tem certeza se está limpo de verdade.",
    afterTitle: "Depois:",
    afterDescription:
      "Um comando. Um jeito de falhar. Ou passa ou não passa. A IA sabe exatamente o que corrigir porque os erros dizem exatamente o que está errado e o que fazer no lugar. Sem negociação.",
    finalQuote:
      "Construa o sistema para que mentir seja impossível. É para isso que serve um type checker.",
    ctaGitHub: "Ver no GitHub",
    ctaInstall: "Instalar o @next-vibe/checker",
    backToBlog: "Voltar ao blog",
  },
};
