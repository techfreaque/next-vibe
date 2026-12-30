import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documentos",
  tags: {
    documents: "Documentos",
    attachments: "Anexos",
  },
  enums: {
    recordType: {
      company: "Arquivo geral da empresa",
      privateCompany: "Arquivo privado da empresa",
      invoice: "Fatura",
      estimate: "Orçamento",
      bill: "Fatura de fornecedor",
      salesOrder: "Pedido de venda",
      purchaseOrder: "Pedido de compra",
      journalEntry: "Lançamento contábil",
      product: "Produto",
      contact: "Contato",
      bankStatementLine: "Linha do extrato bancário",
      expenseReport: "Relatório de despesas",
      vendorCredit: "Nota de crédito do fornecedor",
    },
  },
  linkCustomer: {
    pick: "Escolhe um cliente",
    search: "Procura o cliente pelo nome",
    title: "Associar ao cliente",
    description: "Escolhe o cliente a quem pertence este ficheiro.",
    done: "{{filename}} está agora associado a {{customerName}}.",
    conflict: "O ficheiro já está associado ou o cliente já tem uma cópia.",
    customerMissing: "Escolhe um cliente desta empresa.",
  },
  filing: {
    copyAddress: "Copiar endereço do arquivo",
    duplicateNext:
      "Escolha outro arquivo ou volte aos documentos e procure pelo nome indicado.",
    fileFormat: "Formato do arquivo",
    technicalDetails: "Informações técnicas",
    formatCode: "Código do formato",
    checkValue: "Valor de verificação do arquivo (SHA-256)",
    folder: "Pasta",
    folderHelp: "Digite o nome de uma pasta existente ou de uma nova.",
    withoutFolder: "Sem pasta",
    inFolder: "Na pasta “{{folder}}”",
    save: "Salvar arquivo",
    saved: "O arquivo “{{filename}}” foi salvo.",
    back: "Voltar aos documentos",
    linkRecord: "Vincular a um cliente ou outro registro",
    extras: "Nota e palavras-chave",
    share: "Copiar link para um colega",
    copied: "Link copiado",
    shareAccess: "Quem já tem acesso ao ficheiro pode abrir este endereço.",
    afterCopy:
      "Cole o link em uma mensagem para um colega que já tem acesso ao arquivo.",
    copyError: "Tente copiar o link novamente.",
    keepExtension: "Mantenha a extensão original do arquivo.",
    open: "Ver arquivo",
  },
  errors: {
    recordRequired: "Escolha o registro ao qual deseja anexar o arquivo.",
    validation: {
      title: "Confira os dados do arquivo",
      description: "Alguns campos estão faltando ou com formato errado.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description:
        "Entre na sua conta para trabalhar com os arquivos da empresa.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este arquivo ou registro não existe na empresa.",
    },
    conflict: {
      title: "Já anexado",
      description: "Este mesmo arquivo já está anexado ao registro.",
    },
    server: {
      title: "Não foi possível salvar",
      description: "Erro no servidor. Tente de novo em instantes.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Ocorreu um erro inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Envie ou descarte o arquivo selecionado primeiro.",
    },
    tooLarge: "O arquivo tem mais de {{size}}.",
    badType:
      "Formatos aceitos: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT e ODS. O conteúdo precisa corresponder à extensão do arquivo.",
    invalidContent: "Não foi possível ler o conteúdo do arquivo.",
    duplicate: "Este mesmo arquivo já está anexado como {{filename}}.",
    evidence:
      "Este arquivo fica guardado como comprovante contábil e não pode ser excluído. Envie uma versão mais nova.",
    recordClosed:
      "Este relatório de despesas já foi lançado, pago ou cancelado e não aceita novos arquivos.",
    deleteRole:
      "Só quem enviou o arquivo, um proprietário ou um administrador pode excluí-lo.",
    includeDeleted:
      "Só proprietários e administradores veem os arquivos excluídos.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa dona do arquivo.",
    },
    recordType: {
      label: "Tipo de registro",
      description: "A que tipo de registro o arquivo pertence.",
    },
    recordId: {
      label: "Registro",
      description: "ID da fatura, pedido, lançamento, produto ou contato.",
    },
    filename: {
      label: "Nome do arquivo",
      description: "Nome com extensão, por exemplo pedido-assinado.pdf.",
    },
    mimeType: {
      label: "Tipo de arquivo",
      description: "Tipo MIME do arquivo, por exemplo application/pdf.",
    },
    contentBase64: {
      label: "Arquivo",
      description: "Conteúdo do arquivo em base64. No máximo 10 MB.",
    },
    note: {
      label: "Observação",
      description:
        "Opcional: o que é o arquivo, por exemplo assinado pelo cliente.",
    },
    tags: {
      label: "Etiquetas",
      description: "Opcional: etiquetas para encontrar o arquivo depois.",
    },
    tag: {
      label: "Etiqueta",
      description: "Mostrar só arquivos com esta etiqueta.",
    },
    search: {
      label: "Buscar",
      description:
        "Encontre um arquivo pelo nome, pela observação ou pelo nome ou número do registro vinculado.",
      placeholder: "Buscar arquivos",
    },
    includeDeleted: {
      label: "Mostrar excluídos",
      description:
        "Incluir arquivos excluídos (proprietários e administradores).",
    },
    page: { label: "Página", description: "Número da página." },
    pageSize: { label: "Por página", description: "Arquivos por página." },
    attachmentId: {
      label: "Arquivo",
      description: "ID do arquivo anexado.",
    },
    reason: {
      label: "Motivo",
      description:
        "Por que o arquivo está sendo removido. Fica na trilha de auditoria.",
    },
  },
  response: {
    id: "ID do arquivo",
    filename: "Nome do arquivo",
    mimeType: "Tipo",
    length: "Tamanho",
    recordType: "Tipo de registro",
    recordId: "ID do registro",
    recordLabel: "Registro",
    note: "Observação",
    tags: "Etiquetas",
    uploadedBy: "Enviado por",
    createdAt: "Enviado em",
    deletedAt: "Excluído em",
    sha256: "SHA-256",
    total: "Arquivos",
    canWrite: "Pode enviar",
    contentBase64: "Conteúdo",
    bytesNote: "Download",
    isEvidence: "Comprovante contábil",
  },
  upload: {
    title: "Enviar arquivo",
    description: "Envie um arquivo da empresa ou anexe-o a um registro.",
    success: {
      title: "Arquivo anexado",
      description: "O arquivo foi salvo no registro.",
    },
    widget: {
      destination: "Anexar a",
      privateFileHint:
        "Somente proprietários e administradores da empresa podem abrir este arquivo.",
      chooseTypeHint:
        "Envie um arquivo geral da empresa ou escolha o registro ao qual ele pertence.",
      pick: "Escolher arquivo",
      reading: "Lendo arquivo...",
      submit: "Anexar",
      attached: "{{filename}} anexado",
      another: "Anexar outro",
      hint: "PDF, imagens, arquivos de escritório, XML, TXT ou CSV. Tamanho máximo: {{size}}.",
    },
  },
  list: {
    title: "Documentos",
    titleShort: "Documentos",
    description:
      "Documentos da empresa e arquivos anexados aos seus registros.",
    success: {
      title: "Arquivos carregados",
      description: "A lista de arquivos está atualizada.",
    },
    widget: {
      upload: "Enviar arquivo",
      empty: "Nenhum arquivo ainda.",
      emptyHint:
        "Envie um arquivo geral da empresa ou escolha o registro ao qual ele pertence.",
      emptyRecord: "Este registro ainda não tem arquivos.",
      count: "{{count}} arquivos",
      countOne: "1 arquivo",
      presetRecent: "Envios recentes",
      presetInvoices: "Faturas",
      presetBills: "Faturas de fornecedor",
      presetOrders: "Pedidos de venda",
      presetEntries: "Lançamentos contábeis",
      download: "Baixar",
      openRecord: "Abrir registro",
      delete: "Excluir",
      deleted: "Excluído",
      evidence: "Comprovante",
      by: "por {{name}}",
      noCompany: "Entre em uma empresa ou crie uma para guardar arquivos.",
      panelTitle: "Arquivos",
      attach: "Anexar arquivo",
      allTypes: "Todos os tipos",
      back: "Voltar",
      retry: "Tentar de novo",
      loading: "Carregando arquivos...",
      emptyFiltered: "Nenhum arquivo corresponde a esses filtros.",
      clearFilters: "Limpar filtros",
      colFile: "Arquivo",
      colRecord: "Registro",
      colSize: "Tamanho",
      colUploaded: "Enviado em",
    },
  },
  download: {
    title: "Baixar arquivo",
    description: "Obtenha um arquivo anexado com nome e tipo.",
    success: {
      title: "Arquivo pronto",
      description: "O arquivo está pronto para baixar.",
    },
    agentNote:
      "O conteúdo do arquivo não é enviado para chamadas de IA ou MCP. Abra o registro no app web para baixar ou visualizar.",
    widget: {
      download: "Baixar",
      noPreview:
        "Sem pré-visualização para este tipo de arquivo. Baixe para abrir.",
      webOnly: "Abra o app web para baixar este arquivo.",
      back: "Voltar",
      openPdf: "Abrir PDF",
      details: "Detalhes do arquivo",
      previewExcerpt:
        "A prévia mostra o início. Baixe o arquivo para ler o restante.",
      previewAlt: "Pré-visualização de {{filename}}",
    },
  },
  delete: {
    title: "Excluir arquivo",
    description:
      "Remova um arquivo de um registro. Arquivos de registros contábeis já lançados ficam guardados como comprovantes.",
    success: {
      title: "Arquivo excluído",
      description:
        "O arquivo sai do registro e continua na trilha de auditoria.",
    },
    widget: {
      confirm: "Excluir arquivo",
      done: "{{filename}} excluído",
      warning:
        "O arquivo some do registro. Proprietários e administradores ainda podem vê-lo nos arquivos excluídos.",
    },
  },
};
