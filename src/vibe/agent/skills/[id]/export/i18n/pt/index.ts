import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "habilidades",
  },
  get: {
    title: "Exportar ficha de personagem",
    titleShort: "Exportar ficha",
    description:
      "Exporte uma habilidade no formato Character Card V2 como imagem PNG com metadados chara e como arquivo JSON. Importe no SillyTavern, no RisuAI, no Chub ou em outro app compatível com o formato Tavern. Você também pode guardar uma cópia. Funciona com suas habilidades, as habilidades públicas da comunidade e as habilidades públicas integradas. A ficha dá crédito a quem criou e inclui um link para a página da habilidade.",
    dynamicTitle: "Exportar: {{name}}",
    id: {
      label: "Habilidade",
      description: "Habilidade que você quer exportar",
    },
    widget: {
      intro:
        "Seu personagem em um arquivo que fica com você. Baixe a ficha Character Card V2 em PNG ou JSON e use no SillyTavern, no RisuAI ou no Chub.",
      included:
        "A ficha inclui nome, prompt completo do personagem, frase de apresentação, descrição, criador e link para esta página.",
      pngHint:
        "Importe a ficha PNG direto no SillyTavern, no RisuAI ou no Chub. Os dados V2 do personagem já vêm na imagem.",
      downloadPng: "Baixar ficha em PNG",
      downloadJson: "Baixar JSON",
      copy: "Copiar JSON",
      copied: "Copiado",
    },
    card: {
      skillPage: "Página da habilidade: {{url}}",
    },
    response: {
      name: { content: "Nome" },
      fileName: { content: "Nome do arquivo JSON" },
      card: { content: "JSON da ficha" },
      pngFileName: { content: "Nome do arquivo PNG" },
      pngBase64: { content: "PNG da ficha (base64)" },
    },
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Confira o ID da habilidade.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para exportar esta habilidade.",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Você não pode exportar esta habilidade.",
      },
      notFound: {
        title: "Habilidade não encontrada",
        description: "Esta habilidade não existe ou você não tem acesso a ela.",
      },
      server: {
        title: "Falha na exportação",
        description: "Algo deu errado ao criar a ficha. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes.",
      },
      conflict: {
        title: "Conflito",
        description: "A habilidade mudou durante a exportação. Tente de novo.",
      },
    },
    success: {
      title: "Ficha pronta",
      description: "Baixe a ficha em PNG, salve o JSON ou copie o conteúdo.",
    },
  },
};
