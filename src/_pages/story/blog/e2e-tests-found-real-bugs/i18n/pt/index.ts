import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Um robô clicou em cada botão e achou 8 falhas de segurança",
    description:
      "Criamos um framework de testes ponta a ponta que usa as páginas reais num navegador real e cobre cada endpoint do cliente. Veja o que ele pegou.",
    category: "Engenharia",
    imageAlt: "Testes ponta a ponta rodando o {{appName}} num navegador real",
    keywords:
      "testes E2E, Playwright, segurança, SSRF, open redirect, next-vibe, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Engenharia",
    readTime: "7 min de leitura",
    title: "Um robô clicou em cada botão. Achou oito falhas de segurança.",
    subtitle:
      "Paramos de testar peças e passamos a testar páginas. Navegador real, servidor real, cliques reais: em cada endpoint que um cliente pode tocar.",
  },
  intro: {
    lead: "Nosso código passava na checagem de tipos, no lint e nos testes unitários. Mesmo assim ia para produção com bugs. Nada exótico: um formulário de redefinição que ignorava a confirmação da senha, links de fatura que não levavam a lugar nenhum, um feed que mostrava conversas apagadas.",
    p1: "Todos eles viviam no espaço entre as peças. A função estava certa. A página em volta, não. Então criamos um framework de testes que só se importa com uma coisa: o que o cliente de fato vê e envia.",
  },
  why: {
    title: "Por que testar a página real?",
    intro:
      "Cada camada de teste pega um tipo diferente de bug. Só a última vê o que seus usuários veem.",
    unit: {
      label: "Teste unitário",
      title: "Confere uma função",
      body: "Rápido e barato. Cego para a ligação entre as partes: URL errada, nome de campo errado, um botão que nunca envia.",
    },
    api: {
      label: "Teste de API",
      title: "Confere uma requisição",
      body: "Prova que o servidor responde. Nunca prova que a página envia essa requisição ou mostra a resposta.",
    },
    e2e: {
      label: "Ponta a ponta",
      title: "Confere o caminho inteiro",
      body: "Abre a página no Chromium, digita como uma pessoa, clica em enviar e lê a resposta direto da rede. Se funciona aqui, funciona para os clientes.",
    },
  },
  how: {
    title: "Como o harness funciona",
    intro:
      "Playwright comandado pelo bun test, construído em cima das definições de endpoint do next-vibe. A definição já conhece cada campo: então o teste não precisa conhecer.",
    step1: {
      title: "Abre a página real",
      body: "O teste abre uma página real do cliente, como /user/login ou /story/framework. O React assume o formulário antes de o teste começar a digitar.",
    },
    step2: {
      title: "Preenche com valores tipados",
      body: "Você passa valores, não seletores. Os drivers de campo leem a definição e operam a interface visível: digitam, escolhem uma opção pelo rótulo, anexam um arquivo.",
    },
    step3: {
      title: "Captura a chamada na rede",
      body: "O envio devolve a verdade: corpo da requisição, status e resposta. O harness confirma que a requisição levou exatamente o que foi digitado.",
    },
    step4: {
      title: "Grava uma vez, repete para sempre",
      body: "Cada teste grava na primeira execução as chamadas a provedores pagos de IA, imagem, música e vídeo, e depois só as reproduz. Sem conta surpresa, execuções determinísticas.",
    },
    step5: {
      title: "Mostra a cobertura",
      body: "Um relatório de cobertura conta cada endpoint público: um sucesso e uma rejeição para cada. As lacunas ficam visíveis, não adivinhadas.",
    },
    codeCaption: "Uma spec completa. Sem seletores, sem mocks.",
  },
  numbers: {
    title: "O placar",
    suites: "suítes de teste",
    covered: "endpoints públicos com cobertura completa",
    security: "falhas de segurança fechadas",
    note: "Os endpoints restantes precisam de chaves pagas de provedores de busca, scraping e voz antes de poderem ser gravados.",
  },
  security: {
    title: "As falhas de segurança que ele achou",
    intro:
      "Nenhuma delas apareceu na checagem de tipos nem nos testes unitários. Todas apareceram no momento em que um navegador real percorreu o fluxo real.",
    openRedirect: {
      title: "Open redirect em /track",
      body: "Qualquer pessoa podia montar um link que passava pelo nosso domínio e ia para qualquer site. Destinos externos agora exigem uma assinatura HMAC.",
    },
    ssrf: {
      title: "SSRF por URLs enviadas pelo usuário",
      body: "URLs entregues à IA podiam apontar para endereços internos. Uma proteção agora resolve o DNS e confere cada salto de redirecionamento.",
    },
    ssrCache: {
      title: "Cache do servidor compartilhado entre requisições",
      body: "O cache de consultas da renderização no servidor podia levar dados de um usuário para a página de outro. Agora ele é isolado por requisição.",
    },
    systemPrompt: {
      title: "Debug do system prompt lia qualquer conversa",
      body: "Um endpoint de debug não conferia de quem era a conversa. Agora confere.",
    },
    publicFeed: {
      title: "Feed público listava conversas ocultas",
      body: "Conversas ocultas e apagadas apareciam no feed público. Agora são filtradas.",
    },
    loginOptions: {
      title: "Opções de login expunham contas",
      body: "A resposta das opções de login revelava se um e-mail tinha conta. Não revela mais.",
    },
    resetPassword: {
      title: "Redefinição ignorava a confirmação",
      body: "A etapa de confirmação da redefinição de senha ignorava o campo de confirmação. Senhas diferentes agora são rejeitadas.",
    },
    privateFiles: {
      title: "Arquivos privados em cache público",
      body: "Arquivos privados eram servidos com Cache-Control: public, então caches compartilhados podiam guardá-los. Agora são privados.",
    },
  },
  broken: {
    title: "E as coisas que estavam simplesmente quebradas",
    intro: "Estes bugs quebravam coisas em silêncio para usuários reais:",
    items: {
      attachments:
        "URLs de anexos do chat e relatórios de erro do cliente retornavam 404.",
      permissions:
        "As permissões raiz nunca eram carregadas: clientes não conseguiam postar em Shared.",
      embed: "A montagem do widget incorporado estava morta.",
      invoices: "Os links de fatura nos e-mails retornavam 404.",
      models: "A página de modelos estava inutilizável.",
      music: "A geração de música no OpenRouter falhava.",
      fixtures: "O escopo das fixtures de teste vazava chamadas pagas ao vivo.",
      pglite:
        "Bancos PGlite locais devolviam as linhas erradas em INSERT…RETURNING.",
      pagination: "A paginação de visitantes em /tools estava quebrada.",
    },
    footer:
      "Além de uma longa lista de textos sem tradução e correções de widgets.",
  },
  closing: {
    title: "O que isso muda para você",
    p1: "Cada página que você usa para criar conta, entrar, pagar, conversar, gerar ou assinar agora tem um teste que a abre num navegador real e faz o que você faz. Quando mudamos algo, o robô percorre tudo de novo antes de você.",
    p2: "O framework vem com o next-vibe. Se você constrói em cima dele, seus endpoints ganham o mesmo harness de graça.",
  },
  cta: {
    title: "Leia o harness. Use no seu próprio código.",
    subtitle:
      "O framework E2E é de código aberto e faz parte do next-vibe. Um arquivo de spec por funcionalidade, ao lado da definição.",
    github: "Ver no GitHub",
    framework: "Conhecer o next-vibe",
  },
};
