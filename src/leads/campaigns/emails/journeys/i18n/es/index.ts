import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailJourneys: {
    components: {
      defaults: {
        signatureName: "Otro usuario de unbottled.ai",
        previewLeadId: "preview-lead-id",
        previewEmail: "preview@example.com",
        previewBusinessName: "Acme Corp",
        previewContactName: "Usuario de prueba",
        previewPhone: "+1234567890",
        previewCampaignId: "preview-campaign-id",
      },
      footer: {
        unsubscribeText: "Recibes este correo porque te suscribiste.",
        unsubscribeLink: "Darse de baja",
      },
      journeyInfo: {
        uncensoredConvert: {
          name: "Converso sin censura",
          description: "Un entusiasta que comparte cómo descubrió unbottled.ai",
          longDescription:
            "Perfil entusiasta que comparte un descubrimiento real con total transparencia sobre el enlace de afiliado",
          characteristics: {
            tone: "Tono cercano y cómplice",
            story: "Historia personal auténtica",
            transparency: "Transparencia de afiliado",
            angle: "Enfoque contra la censura",
            energy: "Energía entusiasta",
          },
        },
        sideHustle: {
          name: "Ingreso extra",
          description:
            "Un afiliado transparente que comparte casos de uso reales",
          longDescription:
            "Afiliado transparente que comparte casos de uso semanales reales",
          characteristics: {
            disclosure: "Aviso de afiliado desde el principio",
            updates: "Novedades semanales de uso real",
            income: "Historia de ingresos pasivos",
            proof: "Pruebas prácticas, nada de humo",
            energy: "Energía directa y honesta",
          },
        },
        quietRecommendation: {
          name: "Recomendación discreta",
          description:
            "Un profesional discreto que recomienda una herramienta probada",
          longDescription:
            "Profesional discreto que comparte una herramienta probada durante semanas",
          characteristics: {
            signal: "Breve y con mucho valor por línea",
            specifics: "Sin humo, solo datos concretos",
            testing: "Historia de 3 semanas de prueba",
            comparison: "Comparativa sincera con ChatGPT",
            affiliate: "Mención mínima de afiliado",
          },
        },
        signupNurture: {
          name: "Bienvenida tras registro",
          description:
            "Secuencia de onboarding para nuevos usuarios registrados",
          longDescription:
            "Correos de bienvenida y primeros pasos para ayudar a los nuevos usuarios a arrancar en la plataforma",
        },
        retention: {
          name: "Retención",
          description: "Reactivación y valor para suscriptores activos",
          longDescription:
            "Correos de alto valor para mantener activos a los suscriptores y ayudarles a descubrir funciones",
        },
        winback: {
          name: "Recuperación",
          description: "Recupera usuarios inactivos o dados de baja",
          longDescription:
            "Campaña de reactivación dirigida a usuarios inactivos o que cancelaron su suscripción",
        },
        newsletterMay2026: {
          name: "Newsletter mayo 2026",
          description:
            "Boletín puntual sobre Cortex, Dreamer, Autopilot y generación multimedia",
          longDescription:
            "Boletín de novedades de producto de mayo de 2026 para todos los usuarios registrados, con transparencia sobre fallos corregidos y nuevas funciones",
        },
        newsletterNov2026: {
          name: "Newsletter noviembre 2026",
          description:
            "Boletín puntual de reactivación: un compañero de tu lado, tus filtros y un modelo base más barato",
          longDescription:
            "Boletín de conversión de noviembre de 2026 para suscriptores confirmados, centrado en la idea de compañero y el nuevo modelo base más económico",
        },
      },
    },
  },
};
