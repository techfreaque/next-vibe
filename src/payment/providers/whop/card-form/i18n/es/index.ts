import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Completa tu pago",
  back: "Volver a los planes",
  loading: "Cargando el formulario de pago",
  failed: "El formulario de pago no se ha cargado.",
  openHosted: "Pagar en la página de Whop",
  pay: "Pagar {{price}}",
  paying: "Pagando…",
  perMonth: "{{price}} al mes, se renueva hasta que canceles",
  perYear: "{{price}} al año, se renueva hasta que canceles",
  once: "{{price}} una sola vez",
  declined:
    "El pago no se ha completado. Revisa tus datos o prueba con otra tarjeta.",
  endpointTitle: "Pago con tarjeta",
  description: "Paga un pedido abierto con los datos del formulario de pago",
  closed: "Este pedido está cerrado. Elige tu plan de nuevo.",
  signIn: "Inicia sesión para pagar.",
  notStarted:
    "No se ha podido iniciar el pago. No se te ha cobrado nada. Inténtalo de nuevo.",
  paid: "Pagado",
};
