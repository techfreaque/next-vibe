import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  companyAudience:
    "Aqui estão as pessoas que aceitaram receber os boletins da tua empresa.",
  companyReaders: "Todos os inscritos",
  senderMissing:
    "Adiciona o e-mail ao perfil da empresa para o mostrar como remetente.",
  companySendUnavailable:
    "O envio pela tua empresa ainda está indisponível. Podes ver a mensagem e conferir os destinatários.",
  title: "Escrever um boletim",
  description: "Envie um teste para o endereço verificado da sua conta.",
  subject: "Assunto",
  body: "Mensagem",
  subjectRequired: "Digite um assunto.",
  subjectTooLong: "Reduza o assunto para até 180 caracteres.",
  bodyRequired: "Escreva sua mensagem.",
  bodyTooLong: "Reduza a mensagem para até 60.000 caracteres.",
  send: "Enviar teste para mim",
  sending: "Enviando o teste…",
  complete: "Teste enviado",
  capturedTitle: "Teste salvo neste servidor",
  captured:
    "O teste de “{{subject}}” para {{email}} foi salvo neste servidor. Nenhum e-mail saiu.",
  sent: "O teste de “{{subject}}” foi enviado para {{email}}.",
  next: "Seus assinantes não receberam nada. Confira quem receberia o boletim.",
  recipients: "Ver destinatários",
  recipient: "Destinatário",
  capturedLabel: "Salvo neste servidor",
  failed: "Não foi possível enviar o teste. Tente de novo.",
  missingAddress: "Confirme o endereço da sua conta antes de enviar um teste.",
  localOnly: "O teste fica neste ambiente de testes. Nenhum e-mail sai daqui.",
  draftSaved: "Rascunho salvo nesta aba.",
  saveFailed:
    "O rascunho não foi salvo nesta aba. Copie o assunto e a mensagem antes de recarregar a página.",
  testSubject: "Teste: {{subject}}",
  previewTitle: "Prévia do e-mail",
  previewAction: "Ver o e-mail",
  previewAhead:
    "Escreva sua mensagem para ver aqui como o e-mail vai aparecer.",
  editDraft: "Editar rascunho",
  from: "De {{sender}}",
  chooseRecipients: "Escolher destinatários",
  recipientsAhead:
    "Abra a prévia primeiro. Depois escolha quem vai receber o e-mail.",
  counting: "Contando destinatários…",
  countZero: "Nenhum destinatário selecionado.",
  countOne: "1 destinatário selecionado.",
  countMany: "{{count}} destinatários selecionados.",
  nothingSent: "Nenhum e-mail foi enviado aos inscritos.",
  testOptions: "Mais: enviar um teste para mim",
  localTestOptions: "Teste neste dispositivo",
  localTestAction: "Salvar teste neste dispositivo",
  sendTitle: "Enviar a newsletter",
  sendUnavailable:
    "O envio para inscritos está desativado neste ambiente de teste.",
  sendNext:
    "Antes de enviar, confira mais uma vez o assunto e o número de destinatários.",
  reviewSend: "Revisar antes de enviar",
  reviewTitle: "Revisão antes do envio",
  backToRecipients: "Voltar aos destinatários",
  confirmTitle: "Enviar esta newsletter?",
  confirm: "Colocar “{{subject}}” na fila para {{count}} pessoas?",
  confirmOne: "Colocar “{{subject}}” na fila para 1 pessoa?",
  cancel: "Cancelar",
  confirmButton: "Confirmar e colocar na fila",
  audienceChanged:
    "O número de destinatários mudou. Confira a seleção antes do envio.",
  queueFailed:
    "Não foi possível colocar a newsletter na fila. Tente novamente.",
  queuedTitle: "Newsletter na fila de envio",
  queued: "“{{subject}}” está na fila para {{count}} destinatários.",
  queue: "Ver e-mails na fila",
  tryAgain: "Tentar novamente",
  individual: "Escolher endereços individuais",
  noAddresses: "Nenhum endereço corresponde à busca.",
  previous: "Endereços anteriores",
  nextPage: "Mais endereços",
  sharedAudience:
    "Estes são os inscritos da plataforma. Para falar com clientes específicos, selecione os endereços um por um.",
  everyone: "Todos os inscritos da plataforma",
  bodyHint:
    "Separe os parágrafos com uma linha vazia. **negrito**, > citação, [link](https://…). Um link em negrito sozinho na linha vira botão. Comece com “Preview: …” para escolher a linha que aparece na caixa de entrada. Para vários textos, ponha acima de cada um um título como “=== pt active ===”: idioma e depois active, churned ou never. Cada idioma precisa de um texto para todos (“=== pt ===”) ou dos três.",
  testTo: "Enviar o teste para",
  testToHint: "Outro endereço para o teste, sem contar os cliques.",
  textIncomplete:
    "Faltam textos. Cada idioma precisa de um texto para todos ou de um para cada grupo: active, churned e never.",
  linkModelUnknown: "O texto leva a um modelo que não existe: {{model}}.",
  version: "Texto exibido",
  groups: {
    active: "Com plano ativo",
    churned: "Já tiveram plano",
    never: "Nunca tiveram plano",
  },
};
