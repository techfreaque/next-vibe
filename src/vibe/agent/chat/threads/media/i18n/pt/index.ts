import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Arquivos da conversa",
  description:
    "Encontre imagens, vídeos, áudios e efeitos sonoros gerados nesta conversa. Os mais recentes aparecem primeiro. Para ver os anteriores, passe nextCursor em cursor.",
  threadId: "ID da conversa",
  threadIdDescription:
    "Deixe vazio para esta conversa. Para ver os arquivos de outra conversa a que você tem acesso, informe o ID dela.",
  type: "Tipo de arquivo",
  cursor: "Cursor da página",
  limit: "Arquivos por página",
  rootFolderId: "Pasta principal",
  url: "URL do arquivo",
  model: "Modelo",
  promptSummary: "Resumo do prompt",
  messageId: "ID da mensagem",
  createdAt: "Criado em",
  credits: "Créditos",
  empty: "Nenhum arquivo gerado corresponde à seleção.",
  older: "Arquivos anteriores",
  open: "Abrir arquivo",
  success: "Arquivos carregados",
  validation: "Confira o ID da conversa e os parâmetros da página.",
  unauthorized: "Entre na sua conta para abrir esta conversa.",
  forbidden: "Você não tem acesso a esta conversa.",
  notFound: "Conversa não encontrada.",
  server: "Não foi possível carregar os arquivos gerados.",
  network: "Confira sua conexão e tente novamente.",
  image: "Imagens",
  video: "Vídeos",
  audio: "Áudios",
  sound: "Efeitos sonoros",
};
