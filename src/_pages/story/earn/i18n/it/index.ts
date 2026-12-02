import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Guadagna con {{appName}}: commissioni referral ricorrenti",
    category: "Earn",
    description:
      "Condividi {{appName}} e ricevi il {{directPct}} di ogni pagamento dei tuoi invitati, finché pagano. Pubblica una skill: {{skillBonusPct}} sugli utenti portati da altri.",
    imageAlt: "Guadagna con {{appName}}",
    keywords:
      "{{appName}}, programma referral, affiliazione, commissione ricorrente, skill AI, reddito passivo",
  },
  hero: {
    eyebrow: "Earn",
    title: "Condividi quello che usi. Guadagna ogni mese.",
    subtitle:
      "Il {{directPct}} di ogni pagamento delle persone che porti: non una volta sola, ma ogni mese in cui pagano. Pubblica una skill e guadagna il {{skillBonusPct}} ogni volta che qualcun altro la condivide.",
    ctaPrimary: "Ottieni il tuo link",
    ctaSecondary: "Crea una skill",
  },
  start: {
    label: "Da zero",
    title: "Tre passi. Nessun pubblico richiesto.",
    intro:
      "Non serve essere un influencer. Basta un amico che resta: ti paga ogni mese in cui rimane.",
    step1: {
      title: "Ottieni il tuo link",
      body: "Crea un account gratuito e apri la pagina referral. Il tuo link personale è pronto in pochi secondi.",
    },
    step2: {
      title: "Condividi il link o una skill",
      body: "Metti il link in una chat, in un README, in un video. Oppure pubblica una skill: il suo link di condivisione include già il tuo referral.",
    },
    step3: {
      title: "Guadagna su ogni pagamento",
      body: "Il {{directPct}} di tutto quello che pagano, ogni mese. Se un altro membro porta qualcuno tramite la tua skill, ricevi anche il {{skillBonusPct}} su quell'utente.",
    },
  },
  split: {
    label: "La divisione",
    title: "Dove va ogni pagamento",
    perUser: "Per utente con {{examplePrice}}/mese",
  },
  facts: {
    direct: "per referral, ricorrente",
    skill: "come autore della skill, quando altri la condividono",
    payout: "prelievo minimo cripto",
    hours: "tempo di elaborazione dei pagamenti cripto",
    hoursValue: "{{cryptoPayoutHours}} h",
  },
  cta: {
    title: "Il tuo link è a un clic di distanza.",
    subtitle:
      "Account gratuito. Nessuna spesa minima. I guadagni diventano crediti dopo i {{holdDays}} giorni del periodo di rimborso. Preleva in BTC o USDC da {{minPayout}}.",
    primary: "Ottieni il tuo link",
    secondary: "Leggi la guida per iniziare",
    partners: "Per creatori e newsletter",
  },
};
