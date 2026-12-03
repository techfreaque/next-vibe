import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vibe Deps",
  titleShort: "Dependências",
  description:
    "Analise dependências, mapeie o grafo de importações de todo o código e verifique os limites entre pacotes. Use --mode=files / categories / unused para ver o grafo e o código sem uso. --mode=boundaries mostra todas as importações do app feitas por pacotes, que precisam mudar antes da extração. --mode=layers aponta dependências em direções proibidas entre pacotes. --mode=shared-candidates ordena os componentes básicos do app já usados pelos pacotes. --mode=importers --focus=X agrupa por pacote os arquivos que importam X.",
  category: "Ferramentas de desenvolvimento",
  tag: "análise",

  mode: {
    report: "Relatório",
    files: "Arquivos",
    categories: "Categorias",
    unused: "Sem uso",
    boundaries: "Limites",
    layers: "Camadas",
    sharedCandidates: "Candidatos a compartilhamento",
    importers: "Quem importa",
    needsMove: "Arquivos a mover",
    unusedSymbols: "Símbolos sem uso",
    unusedI18n: "Chaves de i18n sem uso",
    crossDomain: "Entre domínios",
    pageViolations: "Violações em páginas",
  },

  container: {
    title: "Análise de dependências",
    description: "Defina o escopo e o modo da análise de dependências",
  },

  fields: {
    focus: {
      label: "Caminho a analisar",
      description:
        "Limite a análise a um arquivo ou diretório (por exemplo, 'agent/ai-stream' ou 'user'). Deixe em branco para analisar todo o código.",
      placeholder: "Ex.: agent/ai-stream ou user",
    },
    mode: {
      label: "Modo",
      description:
        "files mostra o grafo por arquivo. categories agrupa os resultados pelo diretório de primeiro nível. unused lista arquivos que ninguém importa. boundaries mostra importações do app feitas por pacotes. layers indica direções proibidas entre pacotes. shared-candidates mostra componentes básicos do app usados pelos pacotes. importers agrupa por pacote quem importa um arquivo (exige --focus).",
    },
    package: {
      label: "Pacote",
      description:
        "Limite a análise de limites ou camadas a um pacote declarado (por exemplo, vibe-ui ou vibe-unified-ui). Deixe em branco para analisar todos os pacotes.",
      placeholder: "Ex.: vibe-unified-ui",
    },
    depth: {
      label: "Profundidade",
      description:
        "Número de níveis de dependências transitivas a incluir (padrão: 1, apenas diretas). Use 0 para não limitar.",
    },
    limit: {
      label: "Limite",
      description: "Número máximo de registros retornados (padrão: 100).",
    },
  },

  response: {
    success: "Análise de dependências concluída",
    entries: {
      title: "Registros de dependências",
      emptyState: {
        description: "Nenhum arquivo corresponde ao filtro informado.",
      },
      importedBy: "importado por",
    },
    summary: {
      title: "Resumo",
      totalFiles: "Total de arquivos analisados",
      totalEdges: "Total de vínculos de importação",
      unusedCount: "Exportações sem uso",
    },
    boundaries: {
      title: "Limites dos pacotes",
      cleanState:
        "Nenhuma violação de limite. Os pacotes são independentes do código do app.",
      legendTitle: "Legenda",
      legendOut: "fora do pacote (o pacote importa código do app)",
      legendCross: "entre pacotes (dependência proibida)",
      legendReverse:
        "direção inversa (uma camada inferior importa uma superior)",
      legendHot:
        "alvo muito usado (10 ou mais importadores, prioridade para mover ao núcleo)",
      colTarget: "alvo",
      colCount: "usos",
      colKind: "tipo",
      packageHeader: "pacote",
      violationsAcross: "violações em",
      packagesWord: "pacotes",
    },
    layers: {
      title: "Direção das dependências entre camadas",
      cleanState:
        "Todas as dependências entre camadas seguem a direção permitida. Nenhuma importação proibida entre pacotes.",
      edge: "importa",
    },
    sharedCandidates: {
      title: "Candidatos a compartilhamento",
      description:
        "Arquivos do app importados por pacotes, ordenados pelo número de importadores. Quanto maior o número, mais indicado mover para vibe-core.",
      colCount: "usos por pacotes",
      colPath: "caminho",
      emptyState: "Nenhum pacote importa arquivos do app.",
    },
    importers: {
      title: "Quem importa, por pacote",
      colCount: "usos",
      colGroup: "pacote / categoria",
    },
    needsMove: {
      title: "Lista de arquivos a mover",
      description:
        "Arquivos fora do local definitivo, agrupados por área de destino. A lista omite os arquivos que já estão em locais permitidos. Mova na ordem da lista, de cima para baixo.",
      colTarget: "→ área",
      colPath: "arquivo",
      emptyState: "Todos os arquivos do escopo já estão no local certo.",
      relocate: "realocar",
      reorganize: "reorganizar",
    },
    unusedSymbols: {
      title: "Interface pública sem uso",
      description:
        "Exportações e métodos estáticos sem uso, além de arquivos que ninguém importa. Revise os resultados das expressões regulares. A análise pode deixar passar usos dinâmicos.",
      colKind: "tipo",
      colSymbol: "símbolo",
      colPath: "arquivo",
      emptyState: "Nenhum elemento da interface pública sem uso neste escopo.",
      wholeFile: "(arquivo inteiro, ninguém importa)",
    },
    unusedI18n: {
      title: "Chaves de i18n sem uso",
      description:
        "Chaves de traduções en com escopo que nenhum arquivo-fonte referencia. Prefixos de template como t(`a.b.<x>`) protegem suas subárvores. Exclua as chaves de en, de e pl juntas.",
      colKey: "chave",
      colPath: "arquivo",
      emptyState: "Todas as chaves de tradução deste escopo têm referências.",
    },
    pageViolations: {
      title: "Violações da arquitetura de páginas",
      description:
        "Arquivos page.tsx com importações além de repository/definition/i18n/page-client. As páginas devem ter só a estrutura mínima para SSR. Coloque a lógica de negócio, a interface, os enums e o acesso ao banco em repository.ts ou page-client.tsx.",
      colCount: "violações",
      colPath: "página",
      emptyState:
        "Todos os arquivos page.tsx respeitam os limites da arquitetura.",
    },
    crossDomain: {
      title: "Dependências entre domínios a revisar",
      description:
        "Importações que atravessam domínios sem usar um componente básico autorizado do framework. Considere mover cada uma para vibe (engine/core) ou desacoplar os domínios. As mais usadas aparecem primeiro. Os vínculos autorizados entram em uma contagem separada.",
      colCount: "usos",
      colTarget: "alvo importado",
      emptyState:
        "Todas as dependências entre domínios estão revisadas e autorizadas.",
      allowedTally:
        "vínculos autorizados com componentes básicos (fora da lista)",
    },
    violations: {
      title: "Violações",
      outOfPackage: "Fora do pacote",
      crossPackage: "Entre pacotes",
      reverseDirection: "Direção inversa",
      total: "Total",
    },
  },

  errors: {
    validation: {
      title: "Parâmetros inválidos",
      description: "Os parâmetros da análise de dependências são inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro interno durante a análise de dependências",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description:
        "Você não tem permissão para executar a análise de dependências",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado à análise de dependências",
    },
    notFound: {
      title: "Não encontrado",
      description: "O caminho a analisar não foi encontrado",
    },
    focusNotFound: "Nenhum arquivo corresponde ao caminho {{focus}}",
    server: {
      title: "Erro no servidor",
      description:
        "Ocorreu um erro no servidor durante a análise de dependências",
    },
    unknown: {
      title: "Erro desconhecido",
      description:
        "Ocorreu um erro desconhecido durante a análise de dependências",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito durante a análise de dependências",
    },
  },

  success: {
    title: "Análise concluída",
    description: "Análise de dependências concluída",
  },
};
