import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Error de validación",
      description:
        "Comprueba el país de la empresa, el régimen de IVA y la fecha de entrada en vigor.",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Debes estar conectado.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Solo los propietarios y administradores de la empresa pueden cambiar el régimen de IVA.",
    },
    notFound: {
      title: "No encontrado",
      description: "Compañía no encontrada",
    },
    conflict: {
      title: "Fecha de entrada en vigor ya utilizada",
      description: "Ya hay un régimen de IVA registrado para esa fecha.",
    },
    server: {
      title: "Error del servidor",
      description: "Se produjo un error interno",
    },
    network: {
      title: "Error de red",
      description: "Se produjo un error de red",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
  },
  reviewDescription:
    "Consulta qué régimen de IVA se aplica a la empresa en la fecha elegida.",
  view: "Consultar el régimen de IVA",
  asOf: "A fecha de",
  change: "Cambiar régimen fiscal",
  regimes: {
    standard: "Régimen general de IVA",
    german: "Alemania: exención para pequeñas empresas (§ 19 UStG)",
    austrian:
      "Austria: exención para pequeñas empresas (§ 6, apdo. 1, n.º 27 UStG)",
    slovak: "Eslovaquia: empresa no registrada a efectos del IVA",
    slovakSection7:
      "Eslovaquia: registrada a efectos del IVA según el § 7 (no sujeto pasivo)",
    slovakSection7a:
      "Eslovaquia: registrada a efectos del IVA según el § 7a (no sujeto pasivo)",
  },
  title: "Régimen de IVA de la empresa",
  description:
    "Elige cómo aplicar el IVA a los documentos a partir de la fecha indicada.",
  company: "Empresa",
  from: "Vigente desde",
  save: "Guardar régimen fiscal",
  regime: "Tratamiento del IVA",
  saved: "El régimen se aplica desde la fecha seleccionada.",
  conflict: "Elige otra fecha o revisa el régimen ya registrado.",
  foreign:
    "Consulta con tu asesor fiscal cómo tratar los servicios que adquieras en el extranjero. La inversión del sujeto pasivo también puede aplicarse a pequeñas empresas exentas.",
  saleConflict:
    "El IVA repercutido es incompatible con la exención. Revisa las líneas antes de emitir la factura.",
  choose: "Elige el régimen de IVA",
  back: "Volver",
  appliesOn: "Régimen de IVA a {{date}}",
  invoiceText: "Texto en las facturas",
  savedTitle: "{{regime}} se aplica desde el {{date}}",
  pickCompany: {
    title: "Elige una empresa",
    message:
      "Consulta qué reglas de IVA se aplican a sus facturas en cualquier fecha.",
  },
  hints: {
    standard:
      "Las facturas aplican IVA con los tipos de la empresa. El IVA soportado es deducible.",
    german: "Facturas sin IVA, con la mención de exención del § 19 UStG.",
    austrian:
      "Facturas sin IVA, con la mención del régimen austriaco de pequeñas empresas.",
    slovak:
      "Facturas sin IVA, porque la empresa no está registrada a efectos del IVA.",
    slovakSection7:
      "Las facturas nacionales van sin IVA. Si superas el umbral de adquisiciones de bienes en la UE, declara el IVA con tu NIF-IVA SK.",
    slovakSection7a:
      "Las facturas nacionales van sin IVA. Aplica la inversión del sujeto pasivo con tu NIF-IVA SK cuando prestes servicios a empresas de la UE.",
  },
  restate: {
    label: "Contabilizar el IVA de ventas pasadas",
    hint: "Las ventas facturadas sin IVA en este periodo llevan el impuesto dentro del precio. Las facturas emitidas no cambian.",
    dryRun: "Mostrar solo el efecto",
    dryRunHint: "Lo calcula todo y no cambia nada.",
    title: "Ventas pasadas",
    previewTitle: "Vista previa: {{documents}} ventas pasadas",
    appliedTitle: "IVA contabilizado de {{documents}} ventas pasadas",
    openTitle: "{{documents}} ventas pasadas siguen sin IVA",
    openHint:
      "Guarda otra vez con «Contabilizar el IVA de ventas pasadas» activado.",
    unchanged: "No se ha cambiado nada.",
    own: "Se excluyen {{count}} compras del propietario.",
    documents: "Ventas",
    gross: "Pagado",
    vat: "IVA incluido",
    total: "Total",
    basis: {
      home: "País propio",
      euConsumerBelowThreshold:
        "Consumidores de la UE por debajo de 10.000 EUR",
      euConsumerOss: "Consumidores de la UE con el IVA de su país (OSS)",
      euBusiness: "Empresas de la UE (inversión del sujeto pasivo)",
      outsideEu: "Fuera de la UE",
      countryUnknown: "País desconocido, IVA propio",
    },
    blocked: {
      noRules: "No hay reglas de IVA para el país de la empresa.",
      exchangeRate: "Falta el tipo de cambio de una de las ventas.",
      accounts:
        "Una venta no tiene asiento de ingresos o al plan contable le faltan las cuentas de ingresos con IVA.",
      periodClosed: "Un periodo contable de estas ventas está cerrado.",
    },
  },
};
