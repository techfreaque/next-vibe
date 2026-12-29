import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Conectar un banco",
  description:
    "Solo lectura. Elige tu banco, confirma la cuenta contable y autoriza el acceso en el banco. Al volver, empieza la importación.",
  company: "Empresa",
  ledgerAccount: "Cuenta bancaria del libro mayor",
  bankCountry: "País del banco",
  bankName: "Nombre del banco",
  psu: "Tipo de acceso al banco",
  personal: "Cuenta bancaria personal",
  business: "Empresarial",
  start: "Iniciar la autorización bancaria",
  ready: "Autorización lista",
  continueDescription:
    "Comprueba el banco y la cuenta contable seleccionados antes de continuar.",
  starting: "Iniciando la autorización…",
  authorize: "Continuar al banco",
  unavailable:
    "No se pudo iniciar la autorización bancaria. Vuelve a intentarlo en unos instantes.",
  bankUnavailable:
    "El banco no está disponible para el país o el tipo de acceso que elegiste. Vuelve atrás y revisa tu selección.",
  invalidAuthorizationResponse:
    "Enable Banking no devolvió un enlace de autorización válido. Vuelve a intentarlo o contacta con tu administrador.",
  redirectNotRegistered:
    "La URL de retorno no está registrada en Enable Banking. Pídele a tu administrador que la añada en el panel de control.",
  applicationAccessDenied:
    "Enable Banking denegó el acceso a la aplicación. Pídele a tu administrador que compruebe su activación y sus permisos en el panel de control.",
  noLinkedAccounts:
    "Enable Banking requiere una cuenta vinculada. Vincula tu cuenta bancaria a la aplicación en el panel de control y vuelve a intentarlo.",
  authorizationRequestRejected:
    "Enable Banking rechazó la solicitud de autorización. Pídele a tu administrador que revise los detalles de la solicitud en el panel de control.",
  forbidden: "No tienes acceso a esta empresa y cuenta bancaria.",
  invalidAccount:
    "El consentimiento bancario no está disponible o ha caducado.",
  expiryTitle: "El consentimiento bancario caduca pronto",
  bankStep: "1 de 4 · Elige el banco",
  ledgerStep: "2 de 4 · Elige la cuenta contable",
  authorizeStep: "3 de 4 · Autoriza la consulta",
  next: "Elegir cuenta contable",
  back: "Volver al banco",
  createAccount: "Crear una cuenta bancaria contable nueva",
  noLedger:
    "Esta empresa aún no tiene una cuenta bancaria contable. Ya te hemos preparado una.",
  search: "Busca tu banco",
  noBanks:
    "No hay bancos que coincidan. Prueba con otro nombre, país o tipo de cuenta.",
  loading: "Cargando bancos…",
  unconfigured:
    "Pide al administrador del servidor que configure el identificador de la aplicación y la clave de firma de Enable Banking.",
  directoryUnavailable:
    "El directorio de bancos no está disponible. Intenta cargarlo de nuevo.",
  retry: "Reintentar",
  newLedgerName: "Banco {{bank}}",
  ledgerHint: "Cada movimiento de este banco se contabiliza en esta cuenta.",
  ledgerSuggested:
    "Sugerimos esta cuenta porque su nombre coincide con el de tu banco.",
  ledgerCode: "Código de cuenta",
  ledgerName: "Nombre de la cuenta",
  creatingLedger: "Creando…",
  createLedgerAction: "Crear y usar",
  cancel: "Cancelar",
  authorizeHint:
    "Tu banco se abre en esta pestaña. Tras autorizar el acceso de lectura, vuelve aquí y la importación empezará automáticamente.",
  accountNumber: "Cuenta {{ordinal}}",
  accountTypes: {
    current: "Cuenta corriente",
    savings: "Cuenta de ahorro",
    card: "Cuenta de tarjeta",
    loan: "Cuenta de préstamo",
  },
};
