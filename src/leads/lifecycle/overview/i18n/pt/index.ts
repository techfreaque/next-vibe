import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ciclo de vida",
  preview: "Prévia da inclusão de novos cadastros",
  settings: "Configurações",
  refresh: "Atualizar resumo",
  loading: "Carregando o status do ciclo de vida…",
  journeys: "Jornadas",
  activeHelp:
    "As inscrições ativas incluem contatos que aguardam uma etapa futura.",
  activeCount: "{{count}} ativas",
  noJourneys: "Nenhuma jornada para exibir.",
  steps: "Etapas da jornada",
  enrolled: "Total de inscrições",
  sent: "E-mails enviados",
  sent24h: "Enviados nas últimas 24 horas",
  paid: "Pagaram em até 7 dias após um e-mail",
  pausedTitle: "Envios programados pausados",
  runningTitle: "Envios programados ativos",
  pausedBody:
    "As inscrições e os envios programados estão pausados. Você ainda pode pré-visualizar ou incluir manualmente os cadastros elegíveis.",
  noSendsTitle: "Os e-mails das sequências estão desligados",
  noSendsBody:
    "O limite por execução é 0, então nenhum e-mail das sequências sai. Os contatos continuam sendo inscritos e os avisos de pagamento recusado continuam saindo.",
  runningBody:
    "As execuções programadas inscrevem os contatos elegíveis e processam os e-mails com envio previsto.",
  interval: "Intervalo mínimo entre e-mails em horas",
  sendLimit: "Limite de envios por execução",
  window: "Janela de inscrição automática em dias",
  consent: "Consentimento de marketing dos titulares de conta",
  consentOn: "Obrigatório",
  consentOff: "Opcional",
  pause: "Pausar envios programados",
  resume: "Retomar envios programados",
  pauseHelp:
    "As execuções programadas deixarão de inscrever contatos e enviar e-mails. As inscrições existentes serão mantidas.",
  resumeHelp:
    "As execuções programadas poderão voltar a inscrever contatos elegíveis e enviar os e-mails previstos.",
  saving: "Salvando…",
  saveError: "Não foi possível alterar os envios programados",
};
