import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Crie apps de IA open source com next-vibe | {{appName}}",
    category: "Desenvolvedores",
    description:
      "O next-vibe transforma um endpoint em formulário web, comando CLI, ferramenta MCP, tela nativa e skill de IA. Automatize o que alguém faz no computador.",
    imageAlt: "Plataforma para desenvolvedores next-vibe: {{appName}}",
    keywords:
      "next-vibe, automação com IA, plataforma para desenvolvedores, automação empresarial, integração com ERP, automação de produção, {{appName}}",
    ogTitle: "Construa com next-vibe: {{appName}}",
    ogDescription:
      "Um código. Todas as interfaces. Automatize linhas de produção, sistemas ERP, fluxos no desktop: tudo o que uma pessoa faz num computador.",
    twitterTitle: "Construa com next-vibe: {{appName}}",
    twitterDescription:
      "Um código. Todas as interfaces. Automatize linhas de produção, sistemas ERP, fluxos no desktop: tudo o que uma pessoa faz num computador.",
  },

  hero: {
    eyebrow: "Carreiras",
    title: "Sem mural de vagas. O trabalho está aberto.",
    subtitle:
      "Nenhuma vaga listada aqui. O trabalho está aberto: entregue next-vibe para clientes, automatize empresas reais, ganhe com as skills que você publica. Tudo o que você precisa está no GitHub.",
    ctaPrimary: "Começar a construir",
    ctaSecondary: "Ler a documentação",
  },

  audience: {
    title: "Quem constrói com next-vibe",
    items: {
      freelancers: {
        title: "Freelancers e agências",
        description:
          "Entregue ferramentas com IA para clientes sem montar backends, CLIs e interfaces separados. Um código, todas as interfaces.",
      },
      businessDevs: {
        title: "Desenvolvedores de sistemas de negócio",
        description:
          "Conecte seu ERP, CRM ou qualquer sistema interno a fluxos de IA. Dados entram, decisões saem: sem código de cola.",
      },
      industrialDevs: {
        title: "Industrial e embarcados",
        description:
          "Automatize a configuração de dispositivos em linhas de produção. Dispare skills de IA quando sensores acionam. Meça com o Vibe Sense, aja com o Autopilot.",
      },
      enterpriseDevs: {
        title: "Equipes corporativas",
        description:
          "Troque ferramentas fragmentadas por uma plataforma única. Interface web, CLI, MCP, app nativo: o mesmo endpoint, zero duplicação.",
      },
    },
  },

  useCases: {
    title: "O que você pode construir",
    items: {
      erpIntegration: {
        title: "Integração com ERP e sistemas de negócio",
        description:
          "Envie dados de produção para uma skill de IA que classifica defeitos, atualiza o estoque ou dispara fluxos de recompra. Seu endpoint é a ponte.",
      },
      desktopAutomation: {
        title: "Automação completa do desktop",
        description:
          "O next-vibe pode assumir o desktop inteiro, incluindo um navegador. Preencher formulários, extrair dados, navegar, mexer em arquivos: roteirizado uma vez, roda em qualquer lugar.",
      },
      productionLine: {
        title: "Automação de linha de produção",
        description:
          "Configure dispositivos remotamente por endpoint. Dispare controles de qualidade pelo Vibe Sense. Quando uma medição passa de um limite, uma skill de IA responde.",
      },
      autopilotScheduling: {
        title: "Ações de IA agendadas",
        description:
          "O Autopilot roda suas skills num cronograma. Consulte uma fonte de dados a cada hora, resuma os logs da noite, envie alertas quando surgirem anomalias.",
      },
      vibeSenseMonitoring: {
        title: "Fluxos medir → decidir → agir",
        description:
          "O Vibe Sense mede qualquer coisa: produção de máquinas, saúde de APIs, tamanho de filas. Passe a leitura para uma skill. A skill decide. Um endpoint age.",
      },
      skillEconomy: {
        title: "Venda o que você constrói",
        description:
          "Empacote sua automação como skill. Compartilhe o link. Ganhe {{directPct}} de cada pagamento de cada usuário que criar conta por ele: recorrente, enquanto ele pagar.",
      },
    },
  },

  architecture: {
    title: "Uma definição. Todas as interfaces.",
    subtitle:
      "Escreva um definition.ts por funcionalidade. Todo o resto é gerado.",
    surfaces: {
      web: "Formulário web",
      cli: "Comando CLI",
      mcp: "Ferramenta MCP",
      native: "Tela nativa",
      cron: "Tarefa cron",
      ai: "Skill chamável por IA",
    },
    description:
      "A plataforma é detectada em tempo de execução. O mesmo endpoint que mostra uma interface web para uma pessoa vira uma ferramenta chamável por um agente de IA: sem código extra.",
  },

  referral: {
    title: "Construa. Compartilhe. Ganhe com isso.",
    description:
      "Cada skill que você compartilha leva seu link de indicação. {{directPct}} de cada pagamento dos usuários que você traz. E mais {{skillBonusPct}} quando o link de outra pessoa leva um usuário até a sua skill. Recorrente, enquanto eles pagarem.",
    cta: "Como funciona a economia de skills",
  },

  cta: {
    title: "Comece com um endpoint.",
    subtitle:
      "Adicione o next-vibe a um projeto existente em minutos. Ou comece pelo scaffold e publique hoje uma ferramenta completa em várias interfaces.",
    primary: "Começar",
    secondary: "Ver posts do blog",
  },

  // kept for type compatibility
  post: {
    title: "Construa com next-vibe",
    description: "Endpoint da plataforma para desenvolvedores",
    form: {
      title: "Configuração",
      description: "Configure os parâmetros",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da requisição inválidos",
      },
      server: {
        title: "Erro do servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Proibido",
        description: "Acesso proibido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
    },
  },
};
