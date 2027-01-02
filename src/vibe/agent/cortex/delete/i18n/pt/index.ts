import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Excluir",
    titleShort: "Excluir arquivo",
    description:
      "Move um arquivo ou uma pasta para a lixeira, de onde dá para recuperar. Skills e arquivos de um computador conectado são excluídos de vez.",
    dynamicTitle: "Excluído: {{path}}",
    plannedTitle: "Excluir {{path}}",
    status: {
      loading: "Excluindo...",
      done: "Excluído",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Caminho exato do Cortex. Com cortex-preview e change=delete, confira antes um caminho, um link do Cortex ou uma URL da mídia.",
      },
      recursive: {
        label: "Incluir conteúdo",
        description: "Exclui também tudo o que estiver dentro",
      },
    },
    submitButton: {
      preview: "Verificar exclusão",
      label: "Excluir",
      loadingText: "Excluindo...",
    },
    response: {
      path: { content: "Caminho" },
      usedIn: { content: "Ainda vinculado em" },
      nodesDeleted: { text: "Excluído" },
    },
    errors: {
      invalidPath:
        "Este caminho é inválido. Use {{listTool}} para encontrar o caminho exato do item que você quer excluir.",
      recursiveRequired:
        "Para excluir uma pasta, é preciso excluir também o conteúdo dela. Defina recursive como true somente se quiser excluir tudo o que há na pasta.",
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      rootFolder:
        "{{path}} é uma pasta principal e permanece. Apague os arquivos e pastas dentro dela: {{listTool}} mostra quais são.",
      readOnly:
        "{{path}} é somente leitura e não pode ser apagado. Só é possível apagar arquivos e pastas das suas memórias e documentos.",
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode excluir este item",
      },
      notFoundAt:
        "Não há nada nesse caminho. Liste a pasta com cortex-list e use um caminho que ele devolver.",
      notFoundSimilar: "Não há nada em {{path}}. Caminhos parecidos: {{paths}}",
      notFound: {
        title: "Não encontrado",
        description: "Nenhum item neste caminho",
      },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Pasta não vazia",
        description: "A pasta ainda tem itens. Marque “Incluir conteúdo”.",
      },
    },
    success: {
      title: "Excluído",
      description: "Está na lixeira",
    },
  },
};
