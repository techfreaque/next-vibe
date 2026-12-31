import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mails sortants",
  description:
    "L'app envoie depuis cette adresse les nouveaux mots de passe, les factures et les avis. Vous trouvez ces données dans les réglages de votre messagerie.",
  tag: "e-mail",
  submit: "Envoyer un e-mail test et enregistrer",
  sending: "Envoi de l'e-mail test",
  ready: "Les e-mails partent de {{sender}} par {{server}}.",
  none: "Pas encore de compte e-mail. D'ici là, personne ne reçoit de nouveau mot de passe ni de facture par e-mail.",
  sent: "L'e-mail test est parti vers {{email}} et le compte est enregistré. Regardez dans la boîte de réception, et aussi dans les indésirables.",
  captured:
    "C'est un serveur de développement : tous les autres e-mails restent dans .tmp/mail-sink et ne partent pas.",
  unavailable: "Ce n'est pas disponible pour le moment.",
  fields: {
    sender: {
      label: "Adresse de l'expéditeur",
      hint: "C'est ce que voient les destinataires.",
    },
    senderName: {
      label: "Nom de l'expéditeur",
      hint: "Par exemple le nom de votre entreprise.",
    },
    host: {
      label: "Serveur d'envoi (SMTP)",
      hint: "Par exemple smtp.example.com",
    },
    port: { label: "Port", hint: "Le plus souvent 587, parfois 465." },
    username: {
      label: "Identifiant",
      hint: "Souvent l'adresse e-mail elle-même.",
    },
    password: {
      label: "Mot de passe",
      hint: "Certaines messageries demandent ici un mot de passe d'application.",
    },
  },
  mail: {
    subject: "E-mail test de {{name}}",
    text: "Ça marche : {{name}} peut envoyer des e-mails.",
  },
  errors: {
    login:
      "{{server}} a refusé l'identifiant ou le mot de passe. Certaines messageries exigent un mot de passe d'application. ({{detail}})",
    unreachable:
      "{{server}} est injoignable. Vérifiez le serveur et le port. ({{detail}})",
    sender: "{{server}} n'accepte pas cette adresse d'expéditeur. ({{detail}})",
    other:
      "L'e-mail test n'est pas parti. Rien n'a été enregistré. ({{detail}})",
  },
};
