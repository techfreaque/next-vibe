import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Escrever um boletim",
  description: "Envie um teste para o endereço verificado da sua conta.",
  subject: "Assunto",
  body: "Mensagem",
  subjectRequired: "Digite um assunto.",
  subjectTooLong: "Reduza o assunto para até 180 caracteres.",
  bodyRequired: "Escreva sua mensagem.",
  bodyTooLong: "Reduza a mensagem para até 20.000 caracteres.",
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
  testSubject: "Teste: {{subject}}",
};
