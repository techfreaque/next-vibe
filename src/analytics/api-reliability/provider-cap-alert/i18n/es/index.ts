import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} rechaza nuestras peticiones: sin saldo",
      summary:
        "{{provider}} rechaza nuestras peticiones porque se nos ha acabado el saldo allí. Ese saldo no lo podemos leer nosotros.",
    },
    outage: {
      subject: "{{model}} no responde a través de {{provider}}",
      summary:
        "{{count}} solicitudes fallaron en {{hours}} y ninguna pasó. {{others}}",
    },
    near: {
      subject: "{{provider}}: {{percent}} del límite diario usado",
      summary:
        "Hoy se han gastado {{spent}} de {{cap}}. Al llegar al límite, {{provider}} rechaza todo hasta la medianoche UTC.",
    },
    cap: {
      subject: "{{provider}} ha llegado a su límite diario",
      summary:
        "{{provider}} rechaza nuestras solicitudes hasta la medianoche UTC porque nuestra clave llegó a su límite diario. Gastado hoy: {{spent}}.",
    },
  },
  others: {
    some: "También lo tienen otros proveedores: {{names}}.",
    none: "Ningún otro proveedor lo tiene, así que nadie puede usarlo.",
  },
  cause: {
    empty:
      "El propio {{provider}} dice que nuestro saldo no cubre la petición.",
    concurrency: "{{provider}} no acepta más solicitudes a la vez (429).",
    context:
      "Las solicitudes son más largas de lo que acepta {{provider}} (400).",
    worker: "{{provider}} no tiene ninguna máquina libre para esto (546).",
    stream: "{{provider}} corta sus respuestas.",
    http: "{{provider}} responde con el error {{status}}.",
    cap: "El límite está puesto en nuestra cuenta de {{provider}}, no en nuestra aplicación.",
  },
  ifNothing: {
    empty: "Los modelos que solo tiene {{provider}} siguen fallando.",
    some: "Cada solicitud pierde primero tiempo en {{provider}}.",
    none: "Quien elige {{model}} recibe un error.",
    cap: "Los modelos que solo tiene {{provider}} fallan hasta la medianoche UTC.",
  },
  steps: {
    topUp: {
      title: "Recarga {{provider}}",
      effect: "Los modelos vuelven a responder pocos minutos después del pago.",
    },
    errors: {
      title: "Lee los mensajes de error",
      effect: "Muestra los errores de este modelo. No cambia nada.",
      link: "Abrir los errores",
    },
    provider: {
      title: "Revisa nuestra cuenta en {{provider}}",
      effect: "Busca una caída, un límite o un nombre de modelo nuevo.",
      link: "Abrir {{provider}}",
    },
    off: {
      title: "Quita el modelo de {{provider}}",
      effect:
        "Desactiva esta ruta en la lista de modelos y publica la versión.",
      undo: "Vuelve a activar la ruta.",
    },
    raise: {
      title: "Sube o quita el límite diario",
      effect:
        "Ajústalo en nuestra cuenta de {{provider}}. Los modelos vuelven a responder enseguida.",
    },
  },
  figures: {
    failed: "Solicitudes fallidas",
    spent: "Gastado hoy",
    cap: "Límite diario",
    route: "Ruta",
  },
  over: {
    empty:
      "{{provider}} no ha rechazado ninguna petición por falta de saldo en {{hours}}.",
    unused:
      "En {{hours}} no ha pasado nada por {{provider}} hacia {{model}}, así que no se sabe si ya responde.",
    subject: "Resuelto: {{subject}}",
    outage: "{{model}} vuelve a responder a través de {{provider}}.",
    cap: "Desde la medianoche UTC el límite vuelve a contar desde cero.",
  },
};
