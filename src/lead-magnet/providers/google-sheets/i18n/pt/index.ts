import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Google Sheets",
  titleShort: "Google Sheets",
  description:
    "Adicione automaticamente cada novo lead como uma linha no seu Google Sheets. Conecte sua conta Google sem precisar de chaves de API.",
  connect: {
    label: "Conectar conta Google",
    description: "Entre com o Google para autorizar o acesso às suas planilhas",
  },
  connected: {
    label: "Conectado",
    description: "Sua conta Google está conectada",
  },
  spreadsheetId: {
    label: "Planilha",
    description: "Selecione a planilha onde os leads serão adicionados",
    placeholder: "Selecione uma planilha…",
  },
  sheetTab: {
    label: "Aba da planilha (opcional)",
    description:
      "Nome da aba dentro da planilha. Deixe em branco para usar a primeira aba.",
    placeholder: "Ex.: Leads",
  },
  saveTag: "lead-magnet-google-sheets",
  saveTitle: "Salvar configuração do Google Sheets",
  saveDescription: "Conecte sua planilha do Google Sheets para capturar leads",
  saveSuccess: {
    title: "Conectado",
    description: "Os novos leads aparecerão como linhas na sua planilha.",
  },
  oauthStart: {
    title: "Conectar Google Sheets",
    description:
      "Inicia o fluxo OAuth do Google para autorizar o acesso às planilhas",
  },
  oauthCallback: {
    title: "Callback OAuth do Google Sheets",
    description:
      "Processa a troca do código OAuth após o redirecionamento do Google",
  },
  sheetsList: {
    title: "Listar planilhas",
    titleShort: "Planilhas",
    description:
      "Retorna a lista de planilhas acessíveis pela conta Google conectada",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Confira os dados informados",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para continuar",
    },
    forbidden: { title: "Acesso negado", description: "Permissão negada" },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: { title: "Conflito", description: "Ocorreu um conflito" },
    network: {
      title: "Erro de conexão",
      description: "Ocorreu um erro de rede",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas",
    },
    internal: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    oauthFailed: "A autorização com o Google falhou. Tente novamente.",
    noRefreshToken:
      "O Google não retornou um token de atualização. Desconecte e reconecte sua conta.",
    sheetsApiFailed:
      "Não foi possível carregar as planilhas. Verifique sua conexão com o Google.",
    appendFailed:
      "Não foi possível gravar no Google Sheets. O token pode ter expirado.",
  },
  response: {
    provider: "Provedor",
    isActive: "Ativo",
    spreadsheetId: "ID da planilha",
    sheetTab: "Aba da planilha",
    sheets: "Planilhas",
    connected: "Conectado",
  },
  widget: {
    connectTitle: "Conectar Google Sheets",
    connectDescription:
      "Entre com o Google para adicionar automaticamente cada novo lead como uma linha na sua planilha.",
    redirectNote:
      "Você será redirecionado ao Google para conceder acesso às planilhas.",
    reconnect: "Reconectar",
    loading: "Carregando planilhas…",
    noSheets: "Nenhuma planilha encontrada",
    refresh: "Atualizar lista",
    selectRequired: "Selecione uma planilha",
    saveFailed: "Não foi possível salvar. Tente novamente.",
    saving: "Salvando…",
  },
};
