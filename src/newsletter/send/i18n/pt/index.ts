import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Enviar newsletters aprovadas",
  description:
    "Envia as newsletters que você aprovou, em ritmo constante e durante o dia no fuso de cada leitor. A tarefa roda a cada minuto.",
  dryRun: "Mostrar só o plano",
  dryRunHint: "Mostra quantos e-mails saem em cada hora. Não envia nada.",
  maxPerHour: "Máximo de e-mails por hora",
  firstHour: "E-mails na primeira hora",
  checkAfter: "Verificar devoluções e reclamações após tantos e-mails",
  maxBouncePercent: "Parar se as devoluções passarem de (%)",
  maxComplaintPercent: "Parar se as reclamações passarem de (%)",
  sent: "Enviados agora",
  waiting: "Ainda na fila",
  paused: "Paradas",
  plan: "Plano",
  hour: "Hora (UTC)",
  active: "Com plano ativo",
  churned: "Já tiveram plano",
  never: "Nunca tiveram plano",
  total: "Total",
  done: "Pronto.",
  failed: "Não foi possível enviar a newsletter. Tente de novo.",
  pausedTitle: "Newsletter parada",
  pausedMail:
    "“{{subject}}” parou após {{sent}} e-mails: {{bounced}} devolvidos, {{complained}} reclamações. O resto espera. Para continuar, aumente o limite na tarefa “newsletter-send”.",
};
