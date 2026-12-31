import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Sua IA passa o trabalho ao Claude Code: {{appName}}",
    description:
      "A ferramenta coding-agent deixa sua IA passar mudanças reais de código ao Claude Code ou ao OpenCode: headless ou num terminal ao vivo. Agora entre instâncias.",
    imageAlt: "Coding agent interativo: Claude Code numa janela de terminal",
    keywords:
      "coding agent, agente de programação, Claude Code, OpenCode, terminal de IA, MCP complete-task, IA auto-hospedada, next-vibe, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    readTime: "5 min de leitura",
    title: "Sua IA abre um terminal e passa o trabalho para o Claude Code.",
    subtitle:
      "IAs de chat falam sobre código. Coding agents mudam o código. A ferramenta coding-agent liga os dois e, no modo interativo, você vê o trabalho acontecer numa janela de terminal de verdade.",
  },
  intro: {
    p1: "Você pede para sua IA corrigir um teste que está falhando. Ela sabe explicar a correção. Não consegue editar seu repositório, rodar a suíte e repetir até ficar verde. O Claude Code e o OpenCode conseguem.",
    p2: "A ferramenta coding-agent entrega a tarefa a um deles, na máquina onde o código está, e traz o resultado de volta para a sua conversa.",
  },
  modes: {
    title: "Dois modos",
    intro: "Mande e receba o resultado, ou acompanhe e dirija.",
    batch: {
      label: "Padrão",
      title: "Batch",
      body: "Roda headless. Junta tudo o que o agente imprime e devolve na conversa. Sem limite de tempo. Dê um nome a ele e você pode mandar mensagens, parar ou continuar depois.",
    },
    interactive: {
      label: "Acompanhe e dirija",
      title: "Interativo",
      body: "Abre uma janela de terminal de verdade com uma sessão ao vivo. Acompanhe, responda às perguntas dele, mude a direção. Sem limite de tempo. O resultado chega na sua conversa quando a sessão reporta de volta.",
    },
  },
  handBack: {
    title: "Como o resultado encontra o caminho de volta",
    intro:
      "A sessão de terminal é um processo separado. Veja como a resposta dela ainda chega na conversa certa.",
    step1Title: "Sua IA chama a ferramenta",
    step1Body: "Com o seu prompt e o modo interativo ligado.",
    step2Title: "Uma tarefa rastreada é criada",
    step2Body: "A conversa espera por essa tarefa, não pelo terminal.",
    step3Title: "Uma janela de terminal abre",
    step3Body:
      "Terminal no macOS, seu $TERMINAL ou o primeiro emulador encontrado no Linux, um console PowerShell novo no Windows.",
    step4Title: "O agente recebe as ordens",
    step4Body:
      "O prompt leva uma linha extra: ao terminar, chame complete-task no servidor MCP desta instância com este ID de tarefa.",
    step5Title: "O resultado chega na sua conversa",
    step5Body: "O complete-task entrega a saída e a conversa continua.",
    codeCaption: "A linha adicionada a todo prompt interativo do Claude Code:",
  },
  whatsNew: {
    title: "Novidade: funciona entre instâncias",
    intro:
      "A Thea na nuvem agora pode pedir ao Hermes na sua máquina para rodar uma sessão de programação.",
    item1:
      "Na instância remota, a sessão roda como tarefa rastreada em segundo plano, então nada trava enquanto você trabalha no terminal.",
    item2:
      "Quando a sessão reporta via complete-task, o resultado real é repassado para a instância que pediu.",
    item3:
      "No Windows, abre uma janela de console de verdade. O comando é gravado antes num script PowerShell, então prompts com aspas, chaves ou quebras de linha chegam intactos.",
    item4:
      "Uma sessão iniciada pela máquina local pode reportar qualquer tarefa que pertença à própria instância.",
    item5:
      "Sem tarefa para reportar? Quem chamou fica sabendo que a janela abriu, e o resultado fica no terminal.",
  },
  tryIt: {
    title: "Experimente",
    p1: "A ferramenta é só para admins e fica em instâncias auto-hospedadas: ela roda uma CLI de programação com permissões totais dentro da pasta do seu projeto. Você precisa do Claude Code ou do OpenCode instalado e com login feito nessa máquina.",
    p2: "Depois é só pedir no chat ou chamar direto do terminal:",
  },
  cta: {
    title: "Deixe sua IA pôr a mão na massa.",
    subtitle:
      "Hospede o next-vibe você mesmo, entre no Claude Code uma vez e deixe sua IA entregar mudanças de código na própria máquina.",
    selfHost: "Guia de auto-hospedagem",
    framework: "Conhecer o next-vibe",
  },
};
