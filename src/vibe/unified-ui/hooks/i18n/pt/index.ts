import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widgets: {
    errorBoundary: {
      notLoaded: "Esta parte não carregou",
      notLoadedOffline:
        "Você está offline. Ela carrega assim que a conexão voltar.",
      notLoadedOnline:
        "Tente de novo. Se continuar assim, recarregue a página.",
      retry: "Tentar de novo",
      title: "Algo deu errado",
      defaultMessage: "Ocorreu um erro inesperado",
      errorDetails: "Detalhes do erro",
    },
    error: {
      title: "Erro",
    },
    chart: {
      noDataAvailable: "Nenhum dado disponível",
      noDataToDisplay: "Nenhum dado para exibir",
    },
    codeQualityFiles: {
      affectedFiles: "Arquivos afetados",
      andMoreFiles: "... e mais {{count}} arquivo(s)",
    },
    codeQualityList: {
      noIssues: "Nenhum problema encontrado",
    },
    codeQualitySummary: {
      errors: "Erros",
      files: "Arquivos",
      issues: "Problemas",
      of: "de",
      summary: "Resumo",
    },
    container: {
      noContent: "Sem conteúdo",
    },
    adminForm: {
      advanced: "Mais opções",
      confirmDescription: "Essa alteração pode ser permanente.",
    },
    endpointRenderer: {
      cancel: "Cancelar",
      submit: "Enviar",
      submitting: "Enviando...",
      showResults: "Mostrar resultados",
      saveChanges: "Salvar alterações",
      saving: "Salvando...",
      result: "Resultado",
      fixFields: "Confira os campos destacados e tente de novo.",
      hiddenInvalid: "Confira o campo “{{field}}”. {{reason}}",
      showMeFirst: "Ver primeiro",
    },
    toolUnavailable: {
      permissionTitle: "Você não tem acesso a isto",
      permissionMessage:
        "Pertence a outra empresa ou sua função não pode abrir. Peça acesso ao proprietário.",
      instanceTitle: "Esta ferramenta está em outra instância",
      instanceMessage:
        "Ela roda em outra instância conectada. Troque de instância na barra lateral para abrir.",
      setupTitle: "Esta ferramenta precisa de configuração",
      setupMessage:
        "Falta uma configuração obrigatória. Termine de configurar e abra a ferramenta de novo.",
      unknownTitle: "Este link não abre uma ferramenta",
      unknownMessage:
        "O link pode estar desatualizado ou conter um erro de digitação.",
    },
    recordState: {
      loading: "Carregando",
      notFoundMessage:
        "Talvez alguém tenha excluído o registro ou o link esteja desatualizado.",
      loadFailed: "Não foi possível carregar {{title}}",
      serverError: "Ocorreu um erro no servidor. Tente de novo em instantes.",
      technicalDetails: "Detalhes técnicos",
      moreActions: "Mais ações",
      more: "Mais",
      confirmCancel: "Cancelar",
      details: "Detalhes",
      emptyTitle: "Nada por aqui ainda",
      copy: "Copiar",
    },
    formField: {
      requiresContext: "Este campo precisa de contexto",
    },
    markdown: {
      noContent: "Sem conteúdo",
    },
    pagination: {
      itemsPerPage: "Itens por página",
      page: "Página {{current}} de {{total}}",
      previousPage: "Página anterior",
      nextPage: "Próxima página",
      showing: "Exibindo {{start}} a {{end}} de {{total}}",
    },
    rangeSlider: {
      max: "Máx.",
      min: "Mín.",
    },
    toolCall: {
      deniedTitle: "Nada foi alterado: {{title}}",
      creditsUsed_one: "{{count}} crédito usado",
      creditsUsed_other: "{{count}} créditos usados",
      actions: {
        confirm: "Confirmar",
        deny: "Negar",
        runInBackground: "Executar em segundo plano",
        resumeWhenDone: "Retomar ao concluir",
      },
      status: {
        complete: "Concluída",
        confirmed: "Confirmada",
        confirmedWakeUp: "Confirmada (retomar)",
        deferred: "Adiada",
        denied: "Negada",
        deniedWakeUp: "Negada (retomar)",
        stopped: "Parada",
        stillBeingMade: "Ainda em criação",
        error: "Erro",
        preparing: "Preparando...",
        executing: "Em execução",
        pendingCancellation: "Cancelamento pendente",
        pendingConfirmation: "Confirmação pendente",
        sentToBackground: "Enviada para segundo plano",
        waitingForConfirmation: "Aguardando confirmação",
        waitingForConfirmationWakeUp: "Aguardando confirmação (retomar)",
        waitingForRemote: "Aguardando a instância remota",
        wakeUpBackground: "Retomar (segundo plano)",
      },
      messages: {
        confirmationRequired: "Confirmação necessária",
        confirmationRequiredWakeUp: "Confirmação necessária (retomar)",
        deferredResult: "Resultado adiado",
        errorLabel: "Erro",
        executingTool: "Executando a ferramenta...",
        noCredits: "Nenhum crédito foi cobrado.",
        stillBeingMade:
          "O pedido já tinha sido enviado e não dá mais para cancelar. O arquivo custa o preço normal e aparece aqui quando ficar pronto.",
        nativeInput: "Entrada",
        nativeResult: "Resultado",
      },
    },
    formFields: {
      common: {
        chooseFile: "Escolher arquivo",
        enterPhoneNumber: "Digite o número de telefone",
        required: "Obrigatório",
        selectDate: "Selecione a data",
        openCalendar: "Abrir calendário",
        time: "Horário",
        startDate: "Data inicial",
        endDate: "Data final",
        decreaseValue: "Diminuir valor",
        increaseValue: "Aumentar valor",
        unknownFieldType: "Tipo de campo desconhecido",
      },
      entityPicker: {
        clear: "Limpar a seleção de {{label}}",
        change: "Alterar",
        loading: "Carregando...",
        noItems: "Nenhum item encontrado",
        required: "Obrigatório",
        select: "Selecionar...",
        selectLabel: "Selecione {{label}}",
        useToFind: "Encontre com {{alias}}",
      },
      markdownTextarea: {
        edit: "Editar",
        preview: "Prévia",
        toolbar: {
          blockquote: "Bloco de citação",
          bold: "Negrito",
          bulletList: "Lista com marcadores",
          code: "Código",
          heading1: "Título 1",
          heading2: "Título 2",
          heading3: "Título 3",
          horizontalRule: "Linha horizontal",
          italic: "Itálico",
          link: "Link",
          linkPrompt: "Digite a URL",
          orderedList: "Lista numerada",
          strike: "Tachado",
        },
      },
    },
  },
  formErrors: {
    required: "Informe um valor",
    invalid: "Este valor é inválido",
    minLength: "Use pelo menos {{min}} caracteres",
    maxLength: "Use até {{max}} caracteres",
    minNumber: "Informe um valor maior ou igual a {{min}}",
    maxNumber: "Informe um valor menor ou igual a {{max}}",
    minItems: "Adicione pelo menos {{min}}",
    email: "Informe um endereço de e-mail válido",
    url: "Informe um link completo, como https://example.com",
    choose: "Escolha uma opção",
    confirm: "Marque esta caixa para continuar",
    date: "Esta data não existe ou está incompleta. Escreva assim: {{example}}.",
  },
  localstorage: {
    noCallback: "Nenhum callback foi informado para a operação de localStorage",
  },
  apiUtils: {
    errors: {
      uploadRejected:
        "O servidor recusou o envio por causa do tamanho. Remova alguns arquivos ou reduza o tamanho e tente de novo.",
      netFreeBlocked:
        "O NetFree bloqueou esta solicitação. Fale com o administrador da sua rede.",
      networkPortalBlocked:
        "Sua rede ou uma página de login do Wi-Fi interceptou esta solicitação. Faça login na rede ou troque de conexão e tente novamente.",
      // Bare labels - kept placeholder-free for generic rendering.
      http_error: "Erro HTTP",
      validation_error: "Erro de validação",
      internal_error: "Erro interno",
      auth_required: "É preciso entrar na conta",
      missingUrlParam: 'Falta o parâmetro de URL "{{param}}" para {{path}}',
      httpStatus: "A solicitação para {{url}} falhou com o status {{status}}",
      responseValidation:
        "Falha na validação da resposta do servidor: {{error}}",
      malformedResponse: "Resposta de {{url}} em formato inválido",
      recordTimeout:
        "Este registro demorou demais para carregar. Tente de novo.",
      creditRefusalUnread: "Você precisa de mais créditos para enviar isso.",
      appUpdated:
        "O site foi atualizado enquanto a página estava aberta. Recarregue para continuar.",
      signedOut:
        "Você não está mais conectado aqui. Recarregue a página e entre de novo.",
      cookiesBlocked:
        "Seu navegador ou uma extensão dele está bloqueando os cookies deste site. Sem eles, nada pode ser enviado. Libere os cookies e recarregue a página.",
      frameCookiesBlocked:
        "O chat não conseguiu manter a sessão. Abra o chat diretamente em outra aba ou permita os cookies do site do chat e recarregue esta página.",
      connectionLost: "Sua conexão caiu. Confira e tente de novo.",
      requestFailed: "Falha na solicitação para {{path}}: {{error}}",
      /**
       * `reason` is the endpoint's own declared error-type description, already
       * translated in its scope - this frame only adds the where and the cause.
       */
      endpointFailed: "{{reason}} ({{path}}): {{error}}",
    },
  },
  mutationForm: {
    post: {
      errors: {
        mutation_failed: {
          title: "Falha ao salvar alterações",
        },
        validation_error: {
          title: "Erro de validação",
          detail: "Falha na validação do formulário: {{errors}}",
        },
      },
    },
  },
  queryForm: {
    errors: {
      network_failure: "Falha de rede no formulário {{formId}}: {{error}}",
      validation_failed: "Falha na validação",
      validationFailedDetail:
        "Falha na validação do formulário {{formId}}: {{error}}",
    },
  },
  store: {
    errors: {
      validation_failed: "Falha na validação",
      request_failed: "A solicitação falhou",
      mutation_failed: "Falha ao salvar alterações",
      unexpected_failure: "Falha inesperada",
      refetch_failed: "Falha ao recarregar os dados",
    },
    status: {
      loading_data: "Carregando dados...",
      cached_data: "Usando dados em cache",
      success: "Sucesso",
      mutation_pending: "Salvando alterações...",
      mutation_success: "Alterações salvas",
    },
  },
};
