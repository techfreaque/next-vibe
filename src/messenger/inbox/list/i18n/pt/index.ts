import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Listar caixa de entrada",
  titleShort: "Caixa de entrada",
  description: "Lista mensagens da caixa de entrada ou de uma pasta específica",
  tag: "Caixa de entrada",

  container: {
    title: "Mensagens da caixa de entrada",
    description: "Mensagens da conta e da pasta selecionadas",
  },

  accountId: {
    label: "Conta",
    description: "Conta de mensageiro de onde ler a caixa de entrada",
    placeholder: "UUID da conta",
  },
  folderPath: {
    label: "Pasta",
    description: "Caminho da pasta a listar (padrão: INBOX)",
    placeholder: "INBOX",
  },

  widget: {
    linkSuggested: "Vincular {{name}}",
    findOtherCustomer: "Buscar outro cliente",
    linkedCustomerName: "Cliente vinculado: {{name}}",
    allMessages: "Todas as mensagens",
    onlyUnread: "Apenas não lidas",
    writeReply: "Escreva uma resposta",
    sendReply: "Enviar resposta",
    shortReply: "Escreva pelo menos dois caracteres.",
    replyStored: "A resposta foi guardada aqui. Nenhum e-mail foi enviado.",
    findAgain: "Encontre a conversa pelo nome do cliente ou pelo assunto.",
    linkNext: "Escolha o cliente para encontrar a conversa com facilidade.",
    linkCustomer: "Vincular cliente",
    customerLinked: "Cliente vinculado",
    customerUnlinked: "Vínculo com o cliente removido",
    readSaved: "Marcada como lida",
    unreadSaved: "Marcada como não lida",
    moved: "Mensagem movida",
    noUnread: "Nenhuma mensagem não lida",
    page: "Página",
    allAccounts: "Todas as contas",
    search: "Buscar nos e-mails",
    back: "Voltar à caixa de entrada",
    previousMessage: "Mensagem anterior",
    nextMessage: "Próxima mensagem",
    previousPage: "Mensagens mais recentes",
    nextPage: "Mensagens mais antigas",
    selectMessage: "Selecione uma mensagem para ler",
    reply: "Responder",
    replyPlaceholder: "Escreva sua resposta",
    replySent: "Resposta enviada",
    download: "Baixar",
    attachments: "Anexos",
    noMatches: "Nenhuma mensagem encontrada",
    allFolders: "Todas as pastas",
    empty: "Esta pasta não tem mensagens",
    noSubject: "Sem assunto",
    unread: "Não lida",
    markRead: "Marcar como lida",
    markUnread: "Marcar como não lida",
    moveTo: "Mover para uma pasta",
  },

  messages: {
    label: "Mensagens",
    uid: { label: "UID" },
    messageId: { label: "ID da mensagem" },
    subject: { label: "Assunto" },
    from: { label: "De" },
    to: { label: "Para" },
    date: { label: "Data" },
    isRead: { label: "Lida" },
    isFlagged: { label: "Marcada" },
    folderPath: { label: "Pasta" },
    bodyText: { label: "Corpo" },
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Confira os dados informados",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "É necessário entrar na conta",
    },
    server: {
      linkCustomer: "Não foi possível vincular o cliente. Tente novamente.",
      title: "Erro no servidor",
      description: "Erro interno no servidor",
      detail: "Não foi possível carregar a caixa de entrada: {{error}}",
    },
    unknown: { title: "Erro desconhecido", description: "Erro inesperado" },
    forbidden: { title: "Acesso negado", description: "Acesso negado" },
    network: { title: "Erro de rede", description: "Erro de rede" },
    notFound: {
      customer: "Este cliente não está disponível. Escolha outro.",
      message:
        "Esta mensagem não está disponível. Abra-a novamente na caixa de entrada.",
      title: "Conta não encontrada",
      description: "Conta de mensageiro não encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação entra em conflito com dados existentes",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
  },

  success: {
    title: "Caixa de entrada carregada",
    description: "Mensagens recuperadas com sucesso",
  },
};
