import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { pos: "PDV", fiscal: "Recibos fiscais" },
  enums: {
    adapter: {
      sandbox: "Sandbox (somente testes, não certificado)",
    },
    deviceKind: {
      orp: "ORP (caixa registradora com armazenamento em hardware)",
      sorp: "SORP (caixa registradora em software, armazenamento no fornecedor)",
      vrp: "VRP (caixa registradora virtual gratuita da Finančná správa)",
    },
    receiptStatus: {
      pending: "Aguardando registro",
      registered: "Registrado",
      offline: "Emitido offline",
      failed: "Falhou",
    },
  },
  block: {
    ekasaRequired:
      "A legislação eslovaca exige que toda venda em dinheiro ou cartão seja registrada no eKasa. Conecte uma caixa registradora eKasa certificada nas configurações fiscais do PDV antes de vender.",
  },
  title: "Recibos fiscais",
  description:
    "Veja se o seu país exige recibos fiscais online e qual caixa registradora registra suas vendas do PDV.",
  saveTitle: "Caixa registradora fiscal",
  saveDescription:
    "Conecte a caixa registradora que registra suas vendas do PDV junto à autoridade fiscal.",
  company: "Empresa",
  adapter: "Provedor",
  adapterPlaceholder: "Escolha um provedor",
  adapterDescription:
    "Somente provedores certificados podem registrar vendas reais. O sandbox serve apenas para testes e nunca libera vendas.",
  deviceKind: "Tipo de caixa registradora",
  deviceKindDescription:
    "ORP grava recibos em um CHDÚ de hardware. SORP mantém o armazenamento protegido nos servidores do fornecedor. VRP é o serviço gratuito da Finančná správa.",
  cashRegisterCode: "Código da caixa registradora",
  cashRegisterCodeDescription:
    "O código atribuído pela autoridade fiscal a esta caixa registradora (kód pokladnice).",
  cashRegisterCodePlaceholder: "ex.: 88812345678900001",
  isEnabled: "Registrar vendas com este provedor",
  isEnabledDescription:
    "Quando ativado, toda venda concluída no PDV entra na fila para registro.",
  certifiedUntil: "Certificado válido até",
  certifiedUntilDescription:
    "Último dia de validade do certificado da caixa registradora. As vendas ficam bloqueadas após o vencimento.",
  credentialRef: "Referência da credencial",
  credentialRefDescription:
    "Nome da chave ou certificado armazenado. Nunca cole uma chave privada ou senha aqui.",
  offlineDeadlineHours: "Prazo de envio offline (horas)",
  offlineDeadlineHoursDescription:
    "Recibos emitidos offline precisam chegar à autoridade fiscal dentro desse prazo.",
  response: {
    required: "Recibos fiscais obrigatórios",
    blocked: "Vendas bloqueadas",
    provider: "Caixa registradora",
    counts: "Fila de recibos",
    adapters: "Provedores disponíveis",
    companyName: "Empresa",
    country: "País",
    saved: "Salvo",
  },
  widget: {
    requiredTitle: "O eKasa é obrigatório para esta empresa",
    requiredMessage:
      "Toda venda em dinheiro e cartão precisa ser registrada online no eKasa (zákon 384/2025 Z. z.). Recibos não confirmados em até 5 segundos são armazenados offline e precisam ser enviados em até 96 horas.",
    notRequiredTitle: "Nenhum recibo fiscal online obrigatório",
    notRequiredMessage:
      "O país desta empresa não tem sistema de recibos fiscais online na nossa biblioteca. As vendas do PDV funcionam normalmente.",
    blockedTitle: "Vendas no PDV bloqueadas",
    blockedMessage:
      "Conecte e ative uma caixa registradora eKasa certificada. Até lá, o caixa não consegue concluir vendas.",
    readyTitle: "As vendas estão sendo registradas",
    readyMessage:
      "Vendas concluídas entram na fila e são registradas pela caixa registradora conectada.",
    noCertifiedProvider:
      "Ainda não há nenhum provedor eKasa certificado disponível nesta instalação.",
    noProvider: "Nenhuma caixa registradora conectada",
    configure: "Conectar caixa registradora",
    edit: "Trocar caixa registradora",
    certified: "Certificado",
    notCertified: "Não certificado",
    enabled: "Ativado",
    disabled: "Desativado",
    certifiedUntilValue: "Certificado válido até {{date}}",
    pending: "Aguardando",
    offline: "Offline",
    failed: "Falhou",
    overdue: "Fora do prazo",
    queueHint: "Recibos ainda não confirmados pela autoridade fiscal.",
    disclaimer: "Fornecemos a ferramenta, não consultoria tributária.",
    pickCompany: {
      title: "Escolha uma empresa",
      message: "As regras fiscais dependem do país da empresa.",
    },
    savedTitle: "Caixa registradora salva",
    savedBlocked:
      "As vendas continuam bloqueadas: este provedor não é certificado para o eKasa.",
    savedReady:
      "As vendas concluídas serão registradas por esta caixa registradora.",
    back: "Voltar",
    save: "Salvar caixa registradora",
    sectionProvider: "Provedor",
    sectionDevice: "Caixa registradora",
  },
  errors: {
    validation: {
      title: "Confira os dados da caixa registradora",
      description: "Alguns valores estão faltando ou não são válidos.",
    },
    unauthorized: {
      title: "É preciso entrar",
      description: "Entre para gerenciar recibos fiscais.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Somente proprietários e administradores da empresa podem alterar configurações fiscais.",
    },
    notFound: {
      title: "Empresa não encontrada",
      description: "A empresa não existe ou você não faz parte dela.",
    },
    conflict: {
      title: "Configurações alteradas",
      description: "Recarregue a página e tente de novo.",
    },
    server: {
      title: "Configurações fiscais indisponíveis",
      description: "Tente de novo em instantes.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Tente de novo em instantes.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    deviceKindUnsupported:
      "Este provedor não oferece suporte ao tipo de caixa registradora escolhido.",
    adapterUnknown: "Este provedor não existe.",
    sandboxProduction:
      "O provedor sandbox não pode ser usado em produção. Escolha um provedor certificado.",
  },
  success: {
    title: "Configurações fiscais carregadas",
    description: "Status dos recibos fiscais da empresa.",
    savedTitle: "Caixa registradora salva",
    savedDescription:
      "As configurações da caixa registradora fiscal foram salvas.",
  },
};
