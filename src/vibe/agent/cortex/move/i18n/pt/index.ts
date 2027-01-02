import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Mover",
    titleShort: "Mover arquivo",
    description: "Mova ou renomeie um arquivo ou uma pasta.",
    dynamicTitle: "{{from}} → {{to}}",
    plannedTitle: "Mover {{from}} → {{to}}",
    status: {
      loading: "Movendo...",
      done: "Movido",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      from: {
        label: "Origem",
        description: "Caminho atual",
      },
      to: {
        label: "Destino",
        description: "Novo caminho",
      },
    },
    submitButton: {
      label: "Mover",
      loadingText: "Movendo...",
    },
    response: {
      from: { content: "Origem" },
      to: { content: "Destino" },
      nodesAffected: { text: "Movido" },
    },
    errors: {
      destinationExists:
        "{{to}} já existe, por isso nada foi movido. Escolhe outro nome ou apaga primeiro esse ficheiro se for para o substituir.",
      sourceNotFound:
        "Não há nada em {{from}}. Copia o caminho exato do cortex-list.",
      samePath: "A origem e o destino são o mesmo caminho: {{from}}.",
      invalidPath:
        "{{from}} ou {{to}} não é um caminho válido. Envia dois caminhos completos sem pontos repetidos nem caracteres de controlo.",
      notAllowed:
        "Não é possível mover {{from}} para {{to}}. Só se movem ficheiros em pastas com permissão de escrita e dentro da mesma área.",
      validation: {
        title: "Dados inválidos",
        description: "Confira os dois caminhos",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode mover este item",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum item no caminho de origem",
      },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Operação bloqueada",
        description: "Já existe um item no destino",
      },
    },
    success: {
      title: "Movido",
      description: "Concluído",
    },
  },
};
