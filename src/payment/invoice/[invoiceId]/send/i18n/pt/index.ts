import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cobrança",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
  },
  post: {
    title: "Emitir fatura",
    titleShort: "Emitir fatura",
    description:
      "A fatura recebe o número definitivo e entra na sua contabilidade. Depois disso só dá para cancelar ou corrigir com uma nota de crédito.",
    form: {
      title: "Emitir fatura",
      description: "Crie um link de visualização para o cliente após emitir.",
    },
    response: {
      success: "Fatura emitida",
      message: "Mensagem de status",
      viewUrl: "URL de visualização do cliente",
    },
    errors: {
      invoiceLines:
        "Adicione linhas com total positivo antes de emitir a fatura.",
      posting:
        "Confira o total da fatura, a moeda da empresa, o período contábil e as contas de lançamento.",
      unauthorized: {
        title: "Login necessário",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de conexão",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "A fatura não está em rascunho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Fatura emitida",
      description:
        "O link de visualização do cliente está pronto para compartilhar.",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "ID da fatura que será enviada",
    placeholder: "Informe o ID da fatura",
  },
  delivery: {
    share: "Compartilhar fatura",
    description:
      "Copie o link de visualização do cliente ou envie para o e-mail salvo na fatura.",
    send: "Enviar por e-mail",
    confirmDescription:
      "Envie o link da fatura para o destinatário confirmado.",
    recipient: "Destinatário da fatura",
    noRecipient:
      "Nenhum destinatário elegível está salvo nesta fatura. Você ainda pode copiar o link.",
    status: "Status do e-mail",
    notIssued: "Apenas faturas emitidas podem ser compartilhadas.",
    recipientChanged:
      "O destinatário da fatura mudou ou ficou indisponível. Abra Compartilhar fatura novamente.",
    emailSubject: "Fatura {{number}}",
    emailText:
      "{{company}} emitiu a fatura {{number}}. Abra a fatura aqui:\n{{url}}",
    states: {
      ready: "Pronto para enviar",
      pending:
        "Há uma tentativa de envio em andamento ou sem confirmação. O envio está pausado.",
      accepted: "Aceito pelo servidor de e-mail.",
      retryable:
        "Não foi possível contatar o servidor de e-mail. Você pode tentar novamente.",
      uncertain:
        "Não foi possível confirmar o resultado do envio. Confirme com o destinatário antes de mandar o link separadamente.",
    },
  },
  widget: {
    customerMissing:
      "Esta fatura não tem cliente, então ninguém pode recebê-la. Crie de novo e escolha um cliente.",
    emailFailed: "A fatura foi emitida, mas o e-mail não saiu: {{reason}}",
    issued: "Fatura {{number}} emitida.",
    sentTo: "Enviada para {{email}}.",
    emailTo: "Enviar para",
    explain:
      "O cliente recebe a fatura em PDF. Depois disso ela não pode mais ser alterada.",
    explainEInvoice:
      "O cliente recebe uma fatura eletrônica (ZUGFeRD): um PDF que o programa dele também lê. Depois disso ela não pode mais ser alterada.",
    issueOnly: "Emitir sem enviar",
    issueAndSend: "Emitir e enviar",
    back: "Voltar",
    submit: "Emitir fatura",
    sent: "Ainda não foi enviada.",
    copy: "Copiar link do cliente",
    copied: "Link copiado",
    copyError: "Não foi possível copiar o link. Selecione e copie a URL acima.",
    viewUrl: "Link de visualização do cliente",
  },
};
