import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  get: {
    title: "Exportar meus dados",
    titleShort: "Exportar dados",
    description:
      "Baixe todos os dados que temos sobre você, incluindo perfil, conversas, memórias, habilidades, créditos, indicações, newsletter e endereços. Você recebe um JSON e um resumo para leitura.",
    tags: { export: "Exportação de dados" },
    response: {
      json: { title: "Dados completos (JSON)" },
      jsonFilename: { title: "Nome do arquivo JSON" },
      jsonUrl: { title: "Link do arquivo JSON" },
      markdown: { title: "Resumo (Markdown)" },
      markdownFilename: { title: "Nome do arquivo de resumo" },
      markdownUrl: { title: "Link do resumo" },
    },
    success: {
      title: "Exportação pronta",
      description: "Seu arquivo de dados está pronto",
    },
    md: {
      heading: "Exportação dos seus dados",
      generated: "Data de geração",
      account: "Conta",
      email: "E-mail",
      name: "Nome",
      memberSince: "Na plataforma desde",
      contents: "Conteúdo",
      records: "registros",
      note: "O arquivo JSON contém todos os detalhes. Esta exportação inclui apenas dados vinculados à sua conta.",
      files: "Arquivos",
      filesNone: "Nenhum arquivo armazenado.",
      filesCount: "{{count}} arquivos (envios e mídias geradas).",
      filesLinks:
        "Os links de download funcionam enquanto você estiver nesta conta. Eles não expiram e são de uso pessoal. O servidor verifica sua sessão a cada download.",
      filesTruncated:
        "A lista mostra apenas os {{max}} arquivos mais recentes. Fale com o suporte para pedir o arquivo completo.",
      filesIncomplete:
        "Algumas consultas ao armazenamento falharam e pode haver arquivos faltando na lista. Tente exportar de novo mais tarde.",
      filesMore: "O JSON lista mais {{count}} arquivos.",
    },
    widget: {
      intro:
        "Baixe uma cópia dos seus dados em um arquivo JSON completo e em um resumo Markdown para leitura. A exportação só inclui seus próprios dados.",
      downloadJson: "Baixar JSON",
      downloadMarkdown: "Baixar resumo",
      generate: "Preparar exportação",
      preparing: "Preparando…",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para exportar seus dados",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode exportar estes dados",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conta não encontrada",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Falha na exportação",
        description:
          "Não foi possível gerar sua exportação. Tente de novo mais tarde.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
  },
};
