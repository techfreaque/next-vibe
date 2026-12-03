import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Novidades: seis meses numa página ({{appName}})",
    description:
      "Parar é parar. Voz funciona no iPhone. Sua IA roda nas suas máquinas. Hospedagem própria sem Docker. Oito falhas de segurança fechadas desde maio.",
    category: "Novidades do produto",
    imageAlt: "{{appName}}: novidades do produto de novembro de 2026",
    keywords:
      "{{appName}}, novidades do produto, Hermes, Thea, PGlite, hospedagem própria, fala para texto, testes E2E, segurança",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Novidades do produto",
    readTime: "6 min de leitura",
    title:
      "Seis meses numa página: mais rápido, mais seguro, roda em qualquer lugar.",
    subtitle:
      "Parar é parar. Voz funciona no iPhone. Sua IA acompanha você entre máquinas. Hospedagem própria sem Docker. E um robô de testes fechou oito falhas de segurança.",
  },
  intro: {
    lead: "Nossa última atualização foi em maio. Desde então, desmontamos o código até a estrutura, reconstruímos mais enxuto e passamos meses corrigindo o que pessoas reais encontraram em produção.",
    p1: "Nada de lista com 200 itens para encher linguiça. Aqui está o que você vai sentir de fato, agrupado por onde você sente.",
  },
  chat: {
    title: "Um chat que obedece",
    intro: "As pequenas coisas que deixavam o chat lento ou teimoso.",
    stop: {
      title: "Parar é parar",
      body: "Clique em parar e os tokens deixam de aparecer na hora: sem esperar o servidor encerrar. O parar agora também funciona em chats anônimos e sem login, onde antes não fazia nada.",
    },
    input: {
      title: "Campo de mensagem do tamanho do seu modelo",
      body: "A caixa de mensagem sabe quanto espaço o modelo escolhido ainda tem nesta conversa, em vez de um limite fixo igual para todos os modelos.",
    },
    reasoning: {
      title: "Os modelos mantêm a linha de raciocínio",
      body: "Os blocos de raciocínio voltam para o modelo no turno seguinte em vez de serem descartados: assim, modelos que pensam constroem sobre o que já resolveram.",
    },
    queue: {
      title: "Digite enquanto ela trabalha",
      body: "Envie mensagens enquanto a IA ainda está respondendo. Elas entram numa fila, em ordem. Execuções longas de ferramentas compactam o contexto no meio do caminho em vez de bater no limite.",
    },
  },
  voice: {
    title: "Voz que funciona em todo lugar",
    intro: "A conversão de fala em texto recebeu a atenção que precisava.",
    ios: {
      title: "iPhone e iPad corrigidos",
      body: "O Safari no iOS suspendia o motor de áudio, e o ditado morria em silêncio. Agora ele retoma direito.",
    },
    long: {
      title: "Grave pelo tempo que quiser",
      body: "As gravações são divididas em partes, então o ditado não fica mais limitado a um único envio.",
    },
    windows: {
      title: "Windows corrigido",
      body: "Uma série de correções fez a fala para texto funcionar em desktops Windows.",
    },
  },
  agents: {
    title: "Sua IA, nas suas máquinas",
    intro:
      "A Thea roda na nuvem. O Hermes roda no seu computador. Agora eles trabalham juntos de verdade.",
    twoWay: {
      title: "Conversas remotas nos dois sentidos",
      body: "Passe uma conversa da nuvem para a sua máquina ou de volta, nos dois sentidos. Se o outro lado não tiver chave de API, o seu lado assume e roda localmente.",
      link: "Como o Hermes e a Thea conversam",
    },
    coding: {
      title: "Um agente de código que você pode acompanhar",
      body: "A Thea pode iniciar um agente de código interativo na sua máquina, numa janela de console real. Ela acompanha a sessão como uma tarefa e devolve o resultado.",
      link: "Conheça o agente de código",
    },
    tools: {
      title: "Ferramentas mais afiadas",
      body: "Automação de navegador melhor, com emulação de dispositivos, ferramentas de desktop no Windows e ferramentas SSH para todos os clientes, não só para admins.",
    },
  },
  selfHost: {
    title: "Hospedar por conta própria ficou fácil",
    intro:
      "Rodar sua própria instância exigia Docker e um toolchain de C++. Não mais.",
    pglite: {
      title: "Sem Docker",
      body: "Aponte DATABASE_URL para um arquivo e o servidor roda num Postgres embutido (PGlite). Migrations e seeds simplesmente funcionam.",
    },
    windows: {
      title: "Windows de primeira classe",
      body: "Meses de correções para Windows: caminhos, bloqueio de arquivos, criação de usuários, funções do banco de dados. Clone, instale, rode.",
    },
    native: {
      title: "Sem compilador",
      body: "O hash de senhas passou a usar binários pré-compilados: sem node-gyp, sem ferramentas de build. Mesmo algoritmo, hashes existentes continuam válidos.",
    },
    revive: {
      title: "Volta sozinho",
      body: "O servidor de produção reinicia depois de uma falha, e um reinício do banco de dados não derruba mais o app junto.",
    },
  },
  security: {
    title: "Mais seguro por padrão",
    intro:
      "Trabalho de segurança que você nunca vai ver, e é exatamente essa a ideia.",
    e2e: {
      title: "Um robô testa cada página",
      body: "60 suítes de ponta a ponta agora usam as páginas reais num navegador real. Elas acharam oito falhas de segurança, e nós fechamos todas, de um open redirect a arquivos privados em cache público.",
      link: "Veja o que ele achou",
    },
    patches: {
      title: "Imagem base atualizada",
      body: "Nosso contêiner puxa os patches de segurança mais recentes do Alpine, incluindo a correção do CVE-2026-111497.",
    },
    toolCalls: {
      title: "Menos chamadas de ferramenta quebradas",
      body: "Quando um modelo envia JSON de chamada de ferramenta malformado, ele é consertado em vez de derrubar o turno inteiro.",
    },
  },
  cta: {
    title: "Veja com seus próprios olhos.",
    subtitle:
      "Cada mudança acima já está no ar no {{appName}} hoje e no código aberto, se você roda sua própria instância.",
    chat: "Começar a conversar",
    selfHost: "Hospedar por conta própria",
  },
};
