import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Amortización contable",
  description:
    "Revisa un activo y un mes. Al confirmar, el gasto se contabiliza en el libro mayor. La amortización fiscal y las proyecciones se tratan por separado.",
  company: "Empresa",
  asset: "Activo fijo",
  month: "Mes de amortización",
  monthHelp: "Introduce el mes en formato AAAA-MM.",
  from: "Devengo desde",
  through: "Devengo hasta",
  bookingDate: "Fecha del asiento",
  amount: "Cuota de amortización",
  receiptAmount: "Cuota original",
  currency: "Moneda funcional",
  debit: "Debe · Gasto por amortización",
  credit: "Haber · Amortización acumulada",
  approvalReference: "Referencia de aprobación contable",
  preview: "Revisar asiento",
  post: "Contabilizar amortización",
  confirmHelp:
    "Comprueba el importe, las cuentas y la fecha antes de contabilizar.",
  confirm: "Apruebo estos apuntes para el libro mayor.",
  token: "Referencia de revisión",
  blocked: "Contabilización bloqueada",
  receipt: "Historial de asientos",
  status: "Estado",
  posted: "Contabilizado",
  reversed: "Revertido",
  journal: "Asiento original",
  reversal: "Asiento de reversión",
  blockers: {
    currency:
      "El activo y su aprobación deben usar la moneda funcional configurada en la empresa.",
    precision:
      "El coste de adquisición y el valor residual deben expresarse en unidades fraccionarias enteras de la moneda funcional.",
    unsupported:
      "El activo puesto en servicio no tiene un plan contable compatible para ese mes.",
    zero: "La cuota de este mes queda en cero al redondear.",
    future: "Este mes se puede contabilizar desde su último día.",
    period:
      "La fecha del asiento debe pertenecer a un periodo abierto y no coincidir con uno cerrado o bloqueado.",
    year: "Un cierre de ejercicio abarca esta fecha de asiento u otra posterior. Consulta el ajuste con contabilidad.",
    approval:
      "Contabilidad debe aprobar un par de cuentas vigente para este activo, empresa, país y mes.",
    accounts:
      "Las cuentas aprobadas deben seguir activas, admitir apuntes y estar bien clasificadas en el plan contable de la empresa.",
  },
  errors: {
    validation: "Comprueba el mes, el activo y la confirmación.",
    signIn: "Inicia sesión para revisar la amortización contable.",
    forbidden:
      "Necesitas ser contable, administrador o titular de esta empresa.",
    notFound: "El activo fijo no se encuentra en esta empresa.",
    stale: "Genera una nueva vista previa antes de contabilizar.",
    posted:
      "Ya existe un asiento para este activo y mes. Abre la revisión para consultar el historial.",
    history:
      "Los vínculos del historial de asientos no cuadran. Pide a contabilidad que los concilie.",
    server: "No se pudo completar la operación de amortización.",
    network: "No se puede acceder al servicio de contabilidad.",
    unsaved: "La confirmación aún no se ha enviado.",
  },
};
