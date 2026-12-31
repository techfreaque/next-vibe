import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "Habilidades",
  },
  enums: {
    visibility: {
      private: "Privado",
      unlisted: "Não listado",
      public: "Público",
    },
  },
  post: {
    title: "Importar ficha de personagem",
    titleShort: "Importar ficha",
    description:
      "Importe uma ficha de personagem (V1, V2 ou V3) do SillyTavern, Chub, RisuAI ou de qualquer app compatível com o formato Tavern. Use o arquivo .json, uma ficha .png com os dados incorporados ou cole o JSON da ficha. O nome, a descrição, a personalidade, o cenário, a primeira mensagem, o diálogo de exemplo, as instruções e as tags passam para um novo personagem seu. Em fichas PNG, a imagem vira o avatar. A importação não executa nada da ficha. Se você importar a mesma ficha de novo, vai receber o personagem que já existe.",
    intro:
      "Traga seus personagens para cá. Arraste a ficha que você exportou do SillyTavern, Chub ou RisuAI.",
    supported: "Fichas V1, V2 e V3 em JSON ou PNG, até 10 MB.",
    mapping: {
      title: "O que vem na importação",
      fields:
        "Nome, descrição, personalidade, cenário, primeira mensagem, diálogo de exemplo, instruções da ficha, tags e autoria.",
      avatar: "Nas fichas PNG, a imagem vira o avatar.",
      safe: "A importação ignora lorebooks e scripts. Nada da ficha é executado.",
    },
    card: {
      label: "Arquivo da ficha",
      description: "Ficha de personagem em .json ou .png",
      validation: {
        required: "Escolha um arquivo de ficha.",
        tooLarge: "O arquivo da ficha passa de 10 MB.",
      },
    },
    visibility: {
      label: "Visibilidade",
      description:
        "Privado: só você vê. Não listado: fica fora da lista pública. Público: aparece na lista para todo mundo.",
    },
    response: {
      id: { content: "ID do personagem" },
      name: { content: "Nome" },
      platform: { content: "Origem" },
      creatorName: { content: "Autor da ficha" },
      sourceUrl: { content: "Link da origem" },
      avatarUrl: { content: "Avatar" },
      alreadyImported: { content: "Já importado" },
      importedFields: { content: "Importado" },
    },
    fields: {
      name: "nome",
      avatar: "avatar",
      greeting: "primeira mensagem",
      description: "descrição",
      definition: "personalidade e cenário",
      tags: "tags",
    },
    result: {
      imported: "{{name}} já está pronto para conversar.",
      alreadyImported: "Você já importou {{name}}. Abrindo sua cópia.",
      fieldsList: "Importamos: {{fields}}",
      openSkill: "Abrir personagem",
      importAnother: "Importar outra ficha",
    },
    errors: {
      validation: {
        title: "Ficha inválida",
        description:
          "Escolha um arquivo de ficha de personagem (.json ou .png).",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      unauthorized: {
        title: "É preciso entrar",
        description: "Entre para importar personagens.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Sua conta não pode importar personagens.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a ficha.",
      },
      server: {
        title: "Falha na importação",
        description: "Ocorreu um erro na importação. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Importação em andamento",
        description: "Já estamos importando esta ficha.",
      },
      invalidCard:
        "O arquivo não é uma ficha de personagem. Use o .json ou .png exportado do SillyTavern, Chub ou RisuAI.",
      noCardInPng:
        "Este PNG não contém os dados da ficha. Apps de fotos, mensageiros e capturas de tela removem esses dados. Baixe a ficha original e escolha-a nos seus arquivos ou use o arquivo .json.",
      rateLimited:
        "Muitas importações. Aguarde {{seconds}} segundos e tente de novo.",
    },
    success: {
      title: "Personagem importado",
      description: "Já dá para conversar com a sua cópia do personagem.",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Importar ficha",
      loadingText: "Importando...",
    },
  },
};
