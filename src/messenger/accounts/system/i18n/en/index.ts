export const translations = {
  title: "Outgoing mail",
  description:
    "The app sends password resets, invoices and notices from this address. You find these details in the settings of your mailbox.",
  tag: "mail",
  submit: "Send test mail and save",
  sending: "Sending the test mail",
  ready: "Mails go out from {{sender}} through {{server}}.",
  none: "No mail account yet. Until then nobody gets a password reset or an invoice by mail.",
  sent: "The test mail went to {{email}} and the account is saved. Look into the inbox, also into spam.",
  captured:
    "This is a development server: it keeps all other mails in .tmp/mail-sink and does not send them.",
  unavailable: "This is not available right now.",
  fields: {
    sender: {
      label: "Sender address",
      hint: "This is what people see as the sender.",
    },
    senderName: {
      label: "Sender name",
      hint: "For example the name of your company.",
    },
    host: {
      label: "Outgoing mail server (SMTP)",
      hint: "For example smtp.example.com",
    },
    port: { label: "Port", hint: "Usually 587, sometimes 465." },
    username: { label: "User name", hint: "Often the mail address itself." },
    password: {
      label: "Password",
      hint: "Some mailboxes ask for an app password here.",
    },
  },
  mail: {
    subject: "Test mail from {{name}}",
    text: "It works: {{name}} can send mail.",
  },
  errors: {
    login:
      "{{server}} refused user name or password. Some mailboxes want an app password. ({{detail}})",
    unreachable:
      "{{server}} cannot be reached. Check server and port. ({{detail}})",
    sender: "{{server}} does not accept this sender address. ({{detail}})",
    other: "The test mail could not be sent. Nothing was saved. ({{detail}})",
  },
};
