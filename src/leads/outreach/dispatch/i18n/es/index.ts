import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Contacto con colaboradores",
  pacing: {
    title: "Límites de envío de contacto",
    titleShort: "Límites de envío",
    description:
      "Consulta los envíos por día UTC, los rebotes del período y la capacidad que queda.",
  },
  verify: {
    title: "Verificar dirección de contacto",
    titleShort: "Verificar dirección",
    description:
      "Comprueba las bajas y los rebotes previos. La comprobación en directo consulta el servidor del destinatario.",
  },
  cold: {
    title: "Enviar los primeros correos",
    titleShort: "Enviar lote",
    description:
      "Previsualiza la cola o envía la lista revisada tras comprobar las direcciones en directo.",
  },
  followup: {
    title: "Enviar recordatorios",
    titleShort: "Enviar recordatorios",
    description:
      "Previsualiza la cola o envía los recordatorios tras revisar los mensajes originales y las respuestas.",
  },
  run: "Ejecutar",
  configMissing:
    "Configura el directorio privado y el buzón en el equipo de envío.",
  queueMissing:
    "Comprueba el nombre de la cola y, si la usas, la ruta de la caché.",
  fields: {
    address: "Dirección de correo",
    live: "Consultar el servidor de correo",
    source: "Nombre del archivo o carpeta de la cola",
    execute: "Enviar la cola revisada",
    skip: "Identificadores que omitir, separados por espacios o comas",
    scheduled: "Ejecutar solo en la fecha UTC de la cola",
    strictWindow: "Aplicar el plazo estricto de seguimiento",
    stopFile:
      "Rutas de los archivos de detención dentro de la carpeta de contacto, separadas por comas",
    overdueFirstTouch: "Fecha adicional de primer contacto admitida (UTC)",
    verificationCache:
      "Ruta de la caché de verificación en el directorio de contacto",
    coldSent: "Primeros correos enviados hoy",
    followupsSent: "Recordatorios enviados hoy",
    coldReserved: "Primeros correos pendientes de confirmación",
    followupsReserved: "Recordatorios pendientes de confirmación",
    bounced: "Rebotes registrados hoy",
    verified: "Direcciones verificadas en el período",
    verifiedBounced: "Rebotes de direcciones verificadas",
    allSent: "Direcciones contactadas en el período",
    allBounced: "Direcciones con rebotes en el período",
    coldMode: "Estado de envío de primeros correos",
    coldCap: "Límite diario de primeros correos",
    followupCap: "Límite diario de recordatorios",
    followupOpen: "Queda capacidad para enviar recordatorios",
    status: "Estado de la verificación",
    reason: "Motivo",
    result: "Resultado del lote",
    queued: "Entradas en la cola",
    ready: "Admitidas en la vista previa",
    skipped: "Omitidas",
    sent: "Enviadas",
    held: "En espera por verificación o por restricciones del proveedor",
    deferred: "Aplazadas",
    sentCopyFailures: "Copias que faltan en Enviados",
    crmFailures: "Contactos que faltan en el historial del CRM",
  },
  status: {
    verified: "Verificada",
    unverified: "Sin verificar",
    fail: "Rechazada",
  },
  reason: {
    syntax: "Dirección de correo no válida",
    optOut: "El destinatario se ha dado de baja",
    junk: "Dirección de ejemplo o automática",
    bounced: "Rebote anterior de la dirección o el dominio",
    cache: "Resultado de la caché de verificación",
    offline: "No hay un resultado reciente en la caché",
    dnsUnavailable: "Consulta DNS no disponible",
    noMx: "El dominio no tiene servidor de correo",
    parked: "Servidor de correo de aparcamiento o reenvío",
    confirmed: "El servidor ha confirmado la dirección",
    nonexistent: "El servidor ha rechazado el buzón",
    catchAll: "Dominio que acepta todas las direcciones",
    inconclusive: "El servidor no ha dado una respuesta concluyente",
    domainHold: "Envíos suspendidos para este proveedor",
  },
  mode: {
    open: "Abierto",
    verifiedOnly: "Solo direcciones verificadas",
    trickle: "Lote reducido para direcciones verificadas",
    coldCap: "Límite diario de primeros correos alcanzado",
    hardStop: "Primeros correos en pausa por rebotes",
    trickleCap: "Límite del lote alcanzado",
  },
  result: {
    complete: "Finalizado",
    stopped: "Detenido",
    sendLockBusy:
      "Otro envío tiene el bloqueo o sigue en marcha una ronda de Python anterior.",
    followupCap: "Límite diario de recordatorios alcanzado",
    hourlyCap: "Límite horario del buzón alcanzado",
    mailboxUnavailable: "Buzón o comprobación de exclusiones no disponible",
    deliveryUncertain:
      "Entrega incierta. Revisa el registro de envíos antes de continuar.",
    ledgerUncertain:
      "El servidor ha aceptado el mensaje. Cuadra el registro de envíos.",
  },
  errors: {
    validation: {
      title: "Entrada inválida",
      description: "Revise los campos marcados",
    },
    unauthorized: {
      title: "Sin iniciar sesión",
      description: "Inicie sesión como administrador",
    },
    forbidden: {
      title: "Admins only",
      description:
        "Las herramientas de extensión necesitan el papel del administrador",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "Esa entrada no existe",
    },
    conflict: {
      title: "Conflicto",
      description: "La entrada cambió mientras tanto, recargar y reiniciar",
    },
    server: {
      title: "Error del servidor",
      description: "No se puede completar la solicitud",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo inesperado falló",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guardar o descartar sus cambios primero",
    },
  },
  success: {
    title: "Listo",
    description: "Guardado",
  },
};
