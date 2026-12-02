import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Gana con {{appName}}: comisiones recurrentes por referidos",
    category: "Gana",
    description:
      "Comparte {{appName}} y gana el {{directPct}} de cada pago de tus referidos mientras paguen. Publica una skill y gana el {{skillBonusPct}} de quien traigan otros.",
    imageAlt: "Ganar con {{appName}}",
    keywords:
      "{{appName}}, programa de referidos, afiliado, comisión recurrente, habilidades de IA, ingresos pasivos",
  },
  hero: {
    eyebrow: "Gana",
    title: "Comparte lo que usas. Cobra cada mes.",
    subtitle:
      "El {{directPct}} de cada pago de las personas que traigas, no una vez, sino cada mes que paguen. Publica una habilidad y gana el {{skillBonusPct}} cada vez que otra persona la comparta.",
    ctaPrimary: "Consigue tu enlace",
    ctaSecondary: "Crea una habilidad",
  },
  start: {
    label: "De cero",
    title: "Tres pasos. Sin necesidad de público.",
    intro:
      "No hace falta ser influencer. Un solo amigo que se quede te paga cada mes que siga.",
    step1: {
      title: "Consigue tu enlace",
      body: "Crea una cuenta gratuita y abre la página de referidos. Tu enlace personal está listo en segundos.",
    },
    step2: {
      title: "Compártelo, o comparte una habilidad",
      body: "Deja el enlace en un chat, un README, un vídeo. O publica una habilidad: su enlace para compartir lleva tu referido automáticamente.",
    },
    step3: {
      title: "Gana con cada pago",
      body: "El {{directPct}} de todo lo que paguen, de forma recurrente. Cuando otro miembro trae a alguien a través de tu habilidad, también te llevas el {{skillBonusPct}} de ese usuario.",
    },
  },
  split: {
    label: "El reparto",
    title: "A dónde va cada pago",
    perUser: "Por usuario con {{examplePrice}}/mes",
  },
  facts: {
    direct: "por referido, recurrente",
    skill: "como creador de la habilidad, cuando otros la comparten",
    payout: "retiro mínimo en cripto",
    hours: "para procesar pagos en cripto",
    hoursValue: "{{cryptoPayoutHours}} h",
  },
  cta: {
    title: "Tu enlace está a un clic.",
    subtitle:
      "Cuenta gratuita. Sin gasto mínimo. Las ganancias se convierten en créditos tras los {{holdDays}} días del periodo de reembolso. Retíralas en BTC o USDC desde {{minPayout}}.",
    primary: "Consigue tu enlace",
    secondary: "Lee la guía para empezar",
    partners: "Para creadores y newsletters",
  },
};
