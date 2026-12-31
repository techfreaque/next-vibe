import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mail de saída",
  description:
    "O app envia deste endereço novas senhas, faturas e avisos. Você encontra esses dados nas configurações da sua caixa de e-mail.",
  tag: "e-mail",
  submit: "Enviar e-mail de teste e salvar",
  sending: "Enviando o e-mail de teste",
  ready: "Os e-mails saem de {{sender}} por {{server}}.",
  none: "Ainda não há conta de e-mail. Até lá, ninguém recebe nova senha nem fatura por e-mail.",
  sent: "O e-mail de teste foi para {{email}} e a conta está salva. Olhe a caixa de entrada e também o spam.",
  captured:
    "Este é um servidor de desenvolvimento: todos os outros e-mails ficam em .tmp/mail-sink e não são enviados.",
  unavailable: "Isso não está disponível agora.",
  fields: {
    sender: { label: "Endereço do remetente", hint: "É o que quem recebe vê." },
    senderName: {
      label: "Nome do remetente",
      hint: "Por exemplo, o nome da sua empresa.",
    },
    host: {
      label: "Servidor de saída (SMTP)",
      hint: "Por exemplo smtp.example.com",
    },
    port: { label: "Porta", hint: "Geralmente 587, às vezes 465." },
    username: {
      label: "Usuário",
      hint: "Muitas vezes é o próprio endereço de e-mail.",
    },
    password: {
      label: "Senha",
      hint: "Algumas caixas pedem aqui uma senha de app.",
    },
  },
  mail: {
    subject: "E-mail de teste de {{name}}",
    text: "Funciona: {{name}} consegue enviar e-mails.",
  },
  errors: {
    login:
      "{{server}} recusou o usuário ou a senha. Algumas caixas exigem uma senha de app. ({{detail}})",
    unreachable:
      "Não foi possível acessar {{server}}. Confira o servidor e a porta. ({{detail}})",
    sender: "{{server}} não aceita este endereço de remetente. ({{detail}})",
    other: "O e-mail de teste não saiu. Nada foi salvo. ({{detail}})",
  },
};
