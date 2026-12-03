import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vibe Stage",
  titleShort: "Vibe Stage",
  description:
    "Adicione automaticamente ao índice do Git os arquivos padronizados (route.ts, i18n/*/index.ts) que passam nas verificações. Também adicione alterações que só mexem em imports ou, quando o arquivo tiver outros tipos de alteração, adicione apenas os trechos de imports.",

  fields: {
    dryRun: {
      label: "Simulação",
      description:
        "Veja quais arquivos entrariam no índice, sem executar git add",
    },
    paths: {
      label: "Limitar aos caminhos",
      description:
        "Considere apenas os arquivos nestes caminhos. Deixe em branco para analisar todas as alterações fora do índice.",
      placeholder: "Ex.: src",
    },
  },

  response: {
    staged: "No índice",
    partiallyStaged: "Parcialmente no índice (só imports)",
    skipped: "Ignorados (violações)",
    renamed: "Renomeados (movidos)",
    deleted: "Excluídos (generated/fixtures)",
    noChanges: "Nenhum arquivo elegível para o índice no diretório de trabalho",
    dryRunNote: "Simulação concluída, sem alterações no índice",
  },

  errors: {
    validation: {
      title: "Parâmetros inválidos",
      description: "Os parâmetros de vibe stage são inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro ao executar vibe stage",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Entre na sua conta para executar vibe stage",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso a vibe stage negado",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nenhum repositório Git encontrado",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro no servidor durante vibe stage",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido durante vibe stage",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Há alterações pendentes",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito durante vibe stage",
    },
  },

  success: {
    title: "Índice atualizado",
    description: "Arquivos padronizados adicionados ao índice",
  },

  widget: {
    title: "Vibe Stage",
    subtitle:
      "Adicione automaticamente ao índice os arquivos padronizados que passam nas verificações",
    submit: "Adicionar ao índice",
    dryRun: "Simulação",
    staged: "No índice",
    partiallyStaged: "Parcialmente no índice",
    skipped: "Ignorados",
    renamed: "Renomeados",
    deleted: "Excluídos",
    stagedCount: "arquivos adicionados ao índice",
    partiallyStaged_count: "arquivos parcialmente no índice (só imports)",
    skippedCount: "arquivos ignorados (violações)",
    renamedCount: "movimentações adicionadas ao índice",
    deletedCount: "exclusões adicionadas ao índice",
    renameFile: "movido",
    deleteFile: "removido",
    noChanges: "Nenhum arquivo elegível para o índice",
    noChangesHint:
      "Aqui aparecem arquivos padronizados e alterações que incluem trechos de imports.",
    dryRunBadge: "Simulação",
    dryRunNote: "Simulação concluída, sem alterações no índice.",
    cleanFile: "sem violações",
    partialFile: "só imports",
    violationsFile: "violações",
    loading: "Analisando o diretório de trabalho…",
  },
};
