export const translations = {
  title: "Daily sign-up mail",
  titleShort: "Sign-up mail",
  description:
    "Shows the new accounts of one day by source and country and can mail them to the team. Runs by itself every night.",
  day: {
    label: "Day (UTC)",
    description: "Empty means yesterday.",
  },
  send: {
    label: "Send the mail",
    description: "Without it you only see the numbers.",
  },
  submit: "Show the day",
  sent: "Mail sent",
  notSent: "No mail sent",
  subject: "{{accounts}} on {{day}}, {{before}} the day before",
  subjectAutomated:
    "{{accounts}} on {{day}}, {{automated}} of them by programs, {{before}} the day before",
  accounts: {
    one: "{{count}} new account",
    many: "{{count}} new accounts",
  },
  compare: "{{before}} the day before, {{average}} a day in the week before",
  figures: {
    accounts: "New accounts",
    automated: "Created by programs",
    verified: "Email confirmed",
  },
  sources: "By source, without the programs",
  countries: "By country, without the programs",
  columns: {
    name: "Name",
    before: "Day before",
    average: "A day in the week before",
  },
  others: "{{count}} more",
  open: "Open the sign-up report",
  success: {
    title: "Day loaded",
    description: "The numbers of this day are ready.",
  },
  errors: {
    failed: {
      title: "That did not work",
      description: "Check the server logs for the cause.",
    },
  },
};
