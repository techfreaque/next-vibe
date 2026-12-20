import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailJourneys: {
    components: {
      defaults: {
        signatureName: "Un altro utente di unbottled.ai",
        previewLeadId: "preview-lead-id",
        previewEmail: "preview@example.com",
        previewBusinessName: "Acme Corp",
        previewContactName: "Utente di prova",
        previewPhone: "+1234567890",
        previewCampaignId: "preview-campaign-id",
      },
      footer: {
        unsubscribeText: "Ricevi questa email perché hai dato il consenso.",
        unsubscribeLink: "Disiscriviti",
      },
      journeyInfo: {
        uncensoredConvert: {
          name: "Convertito senza censura",
          description:
            "Un appassionato che racconta la sua scoperta di unbottled.ai",
          longDescription:
            "Profilo appassionato che condivide una scoperta autentica con trasparenza sull'affiliazione",
          characteristics: {
            tone: "Tono informale e complice",
            story: "Storia personale autentica",
            transparency: "Trasparenza sull'affiliazione",
            angle: "Approccio anti-censura",
            energy: "Energia entusiasta",
          },
        },
        sideHustle: {
          name: "Entrata extra",
          description:
            "Un affiliato trasparente che condivide casi d'uso reali",
          longDescription:
            "Affiliato trasparente che condivide casi d'uso settimanali concreti",
          characteristics: {
            disclosure: "Dichiarazione di affiliazione fin da subito",
            updates: "Aggiornamenti settimanali su casi reali",
            income: "Storia di entrate passive",
            proof: "Prove concrete, niente fumo",
            energy: "Energia schietta e onesta",
          },
        },
        quietRecommendation: {
          name: "Consiglio discreto",
          description:
            "Un professionista sobrio che segnala uno strumento testato",
          longDescription:
            "Professionista sobrio che condivide uno strumento testato per settimane",
          characteristics: {
            signal: "Breve, alta densità di valore",
            specifics: "Niente fumo, solo dettagli concreti",
            testing: "Storia di 3 settimane di test",
            comparison: "Confronto sincero con ChatGPT",
            affiliate: "Menzione minima dell'affiliazione",
          },
        },
        signupNurture: {
          name: "Onboarding nuovi iscritti",
          description: "Sequenza di benvenuto per gli utenti appena registrati",
          longDescription:
            "Email di benvenuto e onboarding per aiutare i nuovi utenti a partire con la piattaforma",
        },
        retention: {
          name: "Fidelizzazione",
          description: "Coinvolgimento per gli abbonati attivi",
          longDescription:
            "Email ricche di valore per mantenere attivi gli abbonati e far scoprire nuove funzioni",
        },
        winback: {
          name: "Recupero utenti",
          description: "Riconquista utenti inattivi o che hanno disdetto",
          longDescription:
            "Campagna di riattivazione rivolta agli utenti inattivi o che hanno annullato l'abbonamento",
        },
        newsletterMay2026: {
          name: "Newsletter maggio 2026",
          description:
            "Newsletter una tantum su Cortex, Dreamer, Autopilot e generazione multimediale",
          longDescription:
            "Newsletter di aggiornamento prodotto di maggio 2026 per tutti gli utenti registrati, con ammissione sincera dei bug risolti e novità principali",
        },
        newsletterNov2026: {
          name: "Newsletter novembre 2026",
          description:
            "Newsletter di riattivazione: un compagno dalla tua parte, i tuoi filtri e un modello base più economico",
          longDescription:
            "Newsletter di conversione di novembre 2026 per gli iscritti con consenso, incentrata sull'idea di compagno IA e sul modello base più economico",
        },
      },
    },
  },
};
