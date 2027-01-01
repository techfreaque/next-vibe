import type { translations as enTranslations } from "../en";

/** What stands in the sample records of the invented company. */
export const translations: typeof enTranslations = {
  account: "Geschäftskonto",
  fuel: "Tankstelle Süd",
  fuelNote: "Diesel",
  till: "Ladenkasse",
  leasing: "Autoleasing Nord",
  revenue: {
    jobs: "Aufträge und Montage",
    service: "Wartung",
    shop: "Ladenverkauf",
  },
  costs: {
    material: "Material",
    wages: "Löhne",
    vans: "Fahrzeuge",
    office: "Büro und Telefon",
  },
  stages: {
    new: "Anfrage",
    visit: "Besichtigung",
    quote: "Angebot verschickt",
  },
  requests: {
    first: "Kühlraum anschließen",
    second: "Beleuchtung im Wartezimmer",
    third: "Ladesäulen für den Hof",
    fourth: "Verteiler im Altbau",
  },
  tasks: {
    wallbox: "Wallbox anschließen",
    hall: "Werkstattlicht erneuern",
    cabinet: "Verteiler tauschen",
    order: "Ladesäulen bestellen",
    check: "Backofen prüfen",
    lights: "Lampen im Wartezimmer setzen",
  },
  jobs: {
    office: "Büroleitung",
    electrician: "Elektroniker",
    foreman: "Obermonteur",
    apprentice: "Azubi",
  },
  departments: { office: "Büro", site: "Montage" },
  contracts: {
    care: "Wartung der Hebebühnen",
    check: "Jährliche Geräteprüfung",
    van: "Transporter",
    phone: "Telefon und Internet",
  },
  expenses: {
    diesel: "Diesel, privat bezahlt",
    drill: "Ersatzbohrer",
    course: "Schulung Ladetechnik",
    parking: "Parkgebühren",
  },
  products: {
    wallbox: "Wallbox 11 kW",
    cable: "Mantelleitung 3 x 1,5",
    socket: "Steckdose weiß",
    lamp: "LED-Leuchte 120 cm",
    hour: "Montagestunde",
    visit: "Anfahrt bis 20 km",
  },
  units: { piece: "Stück", metre: "Meter", hour: "Stunde" },
  places: { store: "Lager", van: "Transporter 1" },
  documents: {
    signed: "Vom Kunden unterschrieben",
    delivery: "Lieferschein dabei",
  },
  news: {
    van: {
      title: "Leasing für den Transporter: Kündigung bis 28. Februar",
      text: "Danach verlängert sich der Vertrag.",
    },
    phone: {
      title: "Telefon und Internet: Kündigung bis 28. Februar",
      text: "Danach verlängert sich der Vertrag.",
    },
    check: {
      title: "Geräteprüfung für Bäckerei Sommer endet am 30. Juni",
      text: "Verlängern oder auslaufen lassen.",
    },
  },
  tickets: {
    warehouse: {
      title: "Wie lege ich den zweiten Transporter als Lager an?",
      reply: "Öffnen Sie Lager, dann Einstellungen, dann Lager.",
    },
    logo: {
      title: "Unser Logo soll auf die Rechnung",
      reply: "Laden Sie es im Unternehmensprofil hoch.",
    },
    login: {
      title: "Neuer Kollege braucht einen Zugang",
      reply: "Laden Sie ihn unter Einstellungen, Team ein.",
    },
  },
};
