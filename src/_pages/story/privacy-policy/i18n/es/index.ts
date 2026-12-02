import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Política de privacidad | {{appName}}",
    category: "Información legal",
    description:
      "Cómo protege {{appName}} tu privacidad, guarda tus chats, gestiona el modo incógnito y detalla cada proveedor de IA y pagos que utilizamos.",
    imageAlt: "Política de privacidad",
    keywords:
      "política de privacidad, protección de datos, privacidad de usuarios, privacidad de {{appName}}",
    ogTitle: "Política de privacidad | {{appName}}",
    ogDescription:
      "Cómo protege {{appName}} tu privacidad, guarda tus chats, gestiona el modo incógnito y detalla cada proveedor de IA y pagos que utilizamos.",
    twitterTitle: "Política de privacidad | {{appName}}",
    twitterDescription:
      "Cómo protege {{appName}} tu privacidad, guarda tus chats, gestiona el modo incógnito y detalla cada proveedor de IA y pagos que utilizamos.",
  },
  printAriaLabel: "Imprimir la política de privacidad",
  onThisPage: "En esta página",
  printButton: "Imprimir",
  title: "Política de privacidad",
  lastUpdated: "Última actualización: 2 de diciembre de 2026",
  bindingVersionNotice:
    "Esta traducción se facilita a título informativo. La versión en alemán es la jurídicamente vinculante.",
  introduction:
    "{{appName}} protege tu privacidad. Esta política explica cómo recopilamos, usamos y protegemos tus datos personales cuando usas nuestra plataforma de chat con IA sin censura.",
  sections: {
    informationCollect: {
      title: "Datos que recopilamos",
      description:
        "Recopilamos los datos que nos proporcionas directamente y los que se recogen de forma automática cuando usas el servicio.",
    },
    personalData: {
      title: "Datos personales",
      description: "Podemos recopilar los siguientes datos personales:",
      items: {
        name: "Nombre y datos de contacto",
        email: "Dirección de correo electrónico",
        phone: "Número de teléfono (opcional)",
        company: "Nombre de la empresa (opcional)",
        billing: "Datos de facturación y pago",
        payment: "Método de pago y detalles de las transacciones",
      },
    },
    socialMediaData: {
      title: "Datos de redes sociales",
      description:
        "Si conectas cuentas de redes sociales, podemos recopilar información de tu perfil y datos relacionados en la medida en que lo permitan esas plataformas.",
    },
    derivativeData: {
      title: "Datos derivados",
      description:
        "Podemos generar datos anonimizados y agregados a partir de tu uso para mejorar nuestros servicios.",
    },
    useOfInformation: {
      title: "Cómo usamos tus datos",
      description:
        "Usamos los datos que recopilamos para varios fines, entre ellos:",
      items: {
        provide: "Prestar y mantener nuestros servicios de chat con IA",
        process: "Tramitar tus transacciones y administrar tu cuenta",
        send: "Enviarte novedades, boletines y comunicaciones comerciales",
        respond: "Responder a tus consultas y darte asistencia",
        monitor:
          "Supervisar y analizar los patrones de uso para mejorar nuestra plataforma",
        personalize:
          "Personalizar tu experiencia y ofrecerte contenido relevante",
      },
    },
    hosting: {
      title: "Dónde se almacenan tus datos",
      servers:
        "Tu cuenta, tus chats, tus recuerdos, tus archivos y tus registros de pago se almacenan en servidores virtuales que alquilamos a Hostinger en centros de datos situados en Alemania. La base de datos (PostgreSQL), el almacenamiento de archivos (MinIO) y la caché (Redis) funcionan en esos servidores y los operamos nosotros. No utilizamos ningún otro almacenamiento en la nube.",
      replica:
        "Se conserva una copia de seguridad diaria en hardware controlado por el operador en Alemania.",
      email:
        "Nuestro servidor de correo funciona en un servidor virtual en Suiza. La Comisión Europea reconoce que Suiza ofrece un nivel de protección de datos adecuado.",
    },
    disclosure: {
      title: "Comunicación de datos",
      description:
        "Podemos comunicar tus datos cuando lo exija la ley o para proteger nuestros derechos y nuestra seguridad.",
    },
    businessTransfers: {
      title: "Cambio de operador",
      description:
        "Si un nuevo operador se hace cargo del servicio, podemos transferirle tus datos.",
    },
    thirdParty: {
      title: "Servicios de terceros",
      description:
        "Solo compartimos datos personales con los proveedores que aparecen abajo, y solo en la medida en que cada uno los necesita para su trabajo. Tu cuenta, tus chats y tus archivos se guardan en nuestros propios servidores en Alemania.",
      aiNotice:
        "Cuando chateas o generas contenido multimedia, la solicitud va al proveedor del modelo que elegiste. Contiene lo que el modelo necesita para responder: tu mensaje, los mensajes anteriores de la conversación, los adjuntos, las instrucciones y recuerdos que usa la IA y el nombre visible de tu perfil. No enviamos tu dirección de correo ni el ID de tu cuenta. Intermediarios como OpenRouter, NanoGPT y Venice pasan la solicitud a la empresa que ejecuta el modelo, por ejemplo OpenAI, Anthropic, Google, xAI, DeepSeek o Mistral. Cuánto tiempo guarda un proveedor una solicitud y qué puede hacer con ella lo deciden sus propias condiciones. No entrenamos modelos de IA con tus chats (consulta la sección sobre entrenamiento de IA).",
      transfers:
        "Varios proveedores tienen su sede fuera de la UE, principalmente en EE. UU. Cuando un proveedor ofrece las cláusulas contractuales tipo de la Comisión Europea, como Stripe, Whop, OpenRouter y Eden AI, la transferencia se basa en ellas. Algunos proveedores no ofrecen esa garantía; NanoGPT, por ejemplo, declara que no ofrece ni un contrato de encargo del tratamiento ni cláusulas contractuales tipo. Una solicitud solo llega a uno de esos proveedores cuando eliges uno de sus modelos, y en ese caso la transferencia es necesaria para ejecutar tu solicitud (artículo 49, apartado 1, letra b, del RGPD).",
      labels: {
        purpose: "Finalidad",
        data: "Datos compartidos",
        privacyPolicy: "Política de privacidad",
        training: "Almacenamiento y entrenamiento",
      },
      groups: {
        hosting: "Alojamiento y almacenamiento",
        email: "Correo electrónico",
        payments: "Pagos",
        ai: "Modelos de IA",
        web: "Búsqueda web y carga de páginas",
      },
      providers: {
        hostinger: {
          purpose:
            "Nos alquila los servidores virtuales en los que funciona la plataforma. La base de datos, el almacenamiento de archivos (MinIO) y la caché (Redis) los operamos nosotros en esos servidores. No interviene ningún servicio de almacenamiento en la nube aparte.",
          data: "Todo lo que se guarda en la plataforma: datos de la cuenta, chats, recuerdos, archivos subidos y generados, registros de pago.",
          location: "Servidores en Alemania, empresa en Lituania (UE)",
        },
        hosttech: {
          purpose:
            "Nos alquila el servidor virtual en el que operamos nuestro propio servidor de correo (mailcow). Este envía códigos de registro, recibos y boletines, y recibe los correos que nos escribes.",
          data: "Dirección de correo, nombre, contenido de los correos.",
          location: "Suiza (decisión de adecuación de la UE)",
        },
        whop: {
          purpose:
            "Pagos con tarjeta de suscripciones y paquetes de créditos, y sus facturas.",
          data: "Nombre, dirección de correo, dirección de facturación, datos de pago, importes, el ID de tu cuenta. Nunca vemos el número completo de tu tarjeta.",
          location: "EE. UU.",
        },
        stripe: {
          purpose:
            "Pagos con tarjeta de suscripciones contratadas a través de Stripe. Los nuevos pagos se gestionan actualmente a través de Whop.",
          data: "Nombre, dirección de correo, dirección de facturación, datos de pago, importes, el ID de tu cuenta. Nunca vemos el número completo de tu tarjeta.",
          location:
            "Stripe Payments Europe, Ltd., Irlanda (UE); empresa matriz en EE. UU.",
        },
        paypal: {
          purpose:
            "Solo si pagaste con PayPal en el proceso de pago de Stripe.",
          data: "Nombre, dirección de correo, datos de pago, importes.",
          location: "PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxemburgo (UE)",
        },
        nowpayments: {
          purpose: "Pagos con criptomonedas.",
          data: "El ID de tu cuenta en el número de pedido, producto e importe, datos de la billetera y de la transacción. En pagos cripto recurrentes, también tu dirección de correo.",
          location: "San Vicente y las Granadinas",
        },
        openrouter: {
          purpose:
            "Enruta las solicitudes de la mayoría de los modelos de chat (por ejemplo de OpenAI, Anthropic, Google, xAI, DeepSeek, Mistral y Qwen) y de algunos modelos de imagen y video a la empresa que los ejecuta.",
          data: "Contenido de la solicitud a la IA, como se describe arriba. La empresa que ejecuta el modelo recibe el mismo contenido.",
          location: "EE. UU.",
          training:
            "OpenRouter declara que no entrena con las solicitudes. La empresa que ejecuta el modelo puede almacenar las solicitudes y, en algunos modelos, usarlas para entrenamiento según sus propias condiciones. Actualmente no limitamos el enrutamiento a proveedores que excluyan el almacenamiento o el entrenamiento.",
        },
        nanogpt: {
          purpose: "Modelos de chat, imagen y video, texto a voz.",
          data: "Contenido de la solicitud a la IA, texto que quieres escuchar.",
          location: "EE. UU.",
          training:
            "NanoGPT declara que no entrena con las solicitudes y que, por defecto, no almacena el contenido de los prompts. Según NanoGPT, algunos modelos y rutas marcados expresamente son una excepción.",
        },
        venice: {
          purpose: "Modelos de chat, imagen y video sin censura.",
          data: "Contenido de la solicitud a la IA.",
          location: "EE. UU.",
          training:
            "Venice declara que no almacena el contenido de los prompts ni de las respuestas. En algunos modelos pasa las solicitudes a otros proveedores, que pueden almacenarlas según sus propias condiciones.",
        },
        uncensoredAi: {
          purpose: "Modelo de chat UncensoredLM.",
          data: "Contenido de la solicitud a la IA.",
          location: "EE. UU.",
          training:
            "uncensored.ai declara que tus datos no se usan para entrenar modelos de IA. Pasa las solicitudes a su proveedor de computación Parasail AI, que puede conservar datos temporalmente.",
        },
        openuncensored: {
          purpose: "Modelos de chat abliterados y sin censura.",
          data: "Contenido de la solicitud a la IA.",
          location: "EE. UU.",
          training:
            "OpenUncensored declara que no registra el texto de los prompts ni de las respuestas, solo metadatos de la solicitud como la hora, el modelo y el número de tokens. Su política no aborda el entrenamiento; los servidores a los que enruta aplican sus propias condiciones.",
        },
        freedomgpt: {
          purpose: "Modelos de chat de FreedomGPT.",
          data: "Contenido de la solicitud a la IA.",
          location: "EE. UU.",
          training:
            "La política de FreedomGPT no indica si las solicitudes a la API se almacenan o se usan para entrenamiento. Declara que usa los datos para mejorar su servicio.",
        },
        gabAi: {
          purpose: "Modelos de chat de Gab AI.",
          data: "Contenido de la solicitud a la IA.",
          location: "EE. UU.",
          training:
            "La política de Gab AI no aborda el almacenamiento de las solicitudes a la IA ni el entrenamiento con ellas.",
        },
        modelslab: {
          purpose: "Modelos de imagen, video y música.",
          data: "Tu prompt y las imágenes que adjuntes.",
          location: "India",
          training:
            "La política de ModelsLab no aborda el almacenamiento de las solicitudes ni el entrenamiento con ellas.",
        },
        edenAi: {
          purpose:
            "Voz a texto y texto a voz. Pasa el audio o el texto al motor de voz que utiliza.",
          data: "Grabaciones de voz que transcribes, texto que quieres escuchar.",
          location: "Francia (UE)",
          training:
            "Eden AI declara que los datos de los clientes nunca se usan para entrenar modelos de IA y que, por defecto, no almacena el contenido de las solicitudes. Cuenta con la certificación ISO/IEC 27001.",
        },
        braveSearch: {
          purpose: "Búsqueda web cuando la IA busca en internet.",
          data: "La consulta que escribe la IA. Sin datos de la cuenta.",
          location: "EE. UU.",
          training:
            "Brave conserva las consultas de búsqueda como máximo 90 días. Su política no aborda el entrenamiento.",
        },
        mojeekSearch: {
          purpose: "Búsqueda web cuando la IA busca en internet.",
          data: "La consulta que escribe la IA. Sin datos de la cuenta.",
          location: "Reino Unido",
          training:
            "Mojeek declara que no usa las consultas de la API para sus propios fines y que las conserva como máximo 90 días para corregir errores.",
        },
        yepSearch: {
          purpose: "Búsqueda web cuando la IA busca en internet.",
          data: "La consulta que escribe la IA. Sin datos de la cuenta.",
          location: "Singapur",
          training:
            "No pudimos verificar qué publica Yep sobre el almacenamiento de consultas; se aplican sus propias condiciones.",
        },
        kagi: {
          purpose:
            "Búsqueda web y respuestas web breves cuando la IA busca en internet.",
          data: "La consulta que escribe la IA. Sin datos de la cuenta.",
          location: "EE. UU.",
          training:
            "Kagi declara que registra las consultas a la API solo de forma temporal y sin vincularlas a una cuenta. Su política no aborda el entrenamiento.",
        },
        scrappey: {
          purpose: "Carga una página web cuando la IA lee un enlace.",
          data: "La dirección de la página. Sin datos de la cuenta.",
          location: "UE",
          training:
            "Scrappey trata la dirección de la página como encargado del tratamiento en la UE. Su política no aborda el entrenamiento.",
        },
      },
    },
    training: {
      title: "Entrenamiento de IA con tu contenido",
      ours: "No entrenamos ni ajustamos modelos de IA con tus chats, archivos, grabaciones de voz ni ningún otro contenido tuyo, y no vendemos ni cedemos bajo licencia tu contenido a nadie para entrenamiento. Tu contenido solo se usa para responder a tus solicitudes.",
      providers:
        "Cada solicitud va al proveedor del modelo que eliges. Lo que ese proveedor puede almacenar o usar para entrenamiento lo determinan sus propias condiciones. La lista de proveedores de servicios de arriba indica, para cada proveedor de IA y de búsqueda, lo que publica sobre el almacenamiento de las solicitudes y el entrenamiento con ellas, con un enlace a su política.",
      optOut:
        "Por nuestra parte no hay nada que desactivar, porque no entrenamos modelos. Para que una solicitud no llegue a un proveedor, elige un modelo de otro proveedor: el selector de modelos muestra quién ejecuta cada modelo. No introduzcas datos que no compartirías con el proveedor del modelo que usas.",
    },
    retention: {
      title: "Plazos de conservación y supresión",
      description: "Cuánto tiempo conservamos cada tipo de dato:",
      items: {
        account:
          "Datos de la cuenta, chats, recuerdos y archivos: mientras exista tu cuenta. Puedes eliminar chats, carpetas y recuerdos concretos en cualquier momento.",
        deletion:
          "La eliminación de la cuenta en Configuración surte efecto de inmediato. Se borran tu perfil, tus chats, tus recuerdos, tus direcciones, tu suscripción, los datos de referidos y tu suscripción al boletín. Los archivos que subiste o generaste se borran automáticamente en el plazo de una hora. Se eliminan los datos personales de los registros de visitas vinculados y de las solicitudes de contacto. El registro de movimientos de créditos se conserva sin ningún vínculo contigo. Las facturas y los registros de pago se conservan 8 años sin vínculo con tu cuenta, porque lo exige la normativa fiscal.",
        backups:
          "Copias de seguridad: los datos eliminados desaparecen de todas las copias de seguridad en un plazo de 35 días.",
        guestMedia:
          "Contenido multimedia creado sin cuenta: se elimina 4 meses después de su creación si nunca creas una cuenta.",
        leads:
          "Registros de visitantes sin cuenta (ID del navegador, idioma, cómo llegaste y, si usaste el formulario de contacto, tus datos): todavía no existe un plazo de eliminación automática. Escríbenos y los borramos.",
        logs: "Registros de errores, que pueden contener el ID de tu cuenta: 180 días. Si eliminas tu cuenta, tu ID en ellos se sustituye por un seudónimo aleatorio.",
        billing:
          "Facturas y registros de pago: los conservan nuestros proveedores de pago y nuestra contabilidad durante el plazo que exige la normativa fiscal y mercantil. Nosotros los conservamos 8 años; tras eliminar la cuenta, sin ningún vínculo con ella.",
      },
    },
    legal: {
      title: "Base jurídica del tratamiento",
      description:
        "Tratamos tus datos personales sobre las siguientes bases jurídicas del RGPD:",
      items: {
        contract:
          "Contrato (art. 6.1.b RGPD): tu cuenta, tus chats, archivos y recuerdos, el envío de tus solicitudes al proveedor del modelo que elijas, los pagos, la atención al cliente y la conservación de tu confirmación de mayoría de edad para los modelos sin censura.",
        consent:
          "Consentimiento (art. 6.1.a RGPD): el boletín. Puedes retirar tu consentimiento en cualquier momento con efectos para el futuro.",
        legalObligation:
          "Obligación legal (art. 6.1.c RGPD): la conservación de facturas y justificantes de pago que exige la normativa fiscal y mercantil, y las comunicaciones a autoridades cuando la ley lo exige.",
        legitimateInterests:
          "Intereses legítimos (art. 6.1.f RGPD): la seguridad de la plataforma, la prevención de abusos y fraudes, los registros de errores, la mejora del servicio con datos de uso agregados y el análisis agregado de los canales por los que nos llegan las personas.",
      },
    },
    security: {
      title: "Medidas de seguridad",
      description:
        "Aplicamos medidas técnicas y organizativas adecuadas para proteger tus datos personales frente al acceso no autorizado, la modificación, la divulgación o la destrucción. Sin embargo, ningún método de transmisión por internet es totalmente seguro.",
      certificates:
        "Entre nuestras medidas figuran: acceso de administrador a los servidores solo con claves SSH, base de datos y almacenamiento de archivos no accesibles desde internet, HTTPS en todas las conexiones y contraseñas almacenadas únicamente como hashes Argon2id. No contamos con ninguna certificación propia, como ISO 27001. Nuestro proveedor de alojamiento declara que Hostinger Operations, UAB está certificada conforme a ISO/IEC 27001:2022.",
    },
    rights: {
      title: "Tus derechos de protección de datos",
      description:
        "La legislación sobre protección de datos te reconoce ciertos derechos respecto de tus datos personales:",
      items: {
        access: "Derecho de acceso a tus datos personales",
        correction: "Derecho de rectificación de datos inexactos o incompletos",
        deletion:
          "Derecho de supresión: elimina tu cuenta desde Configuración para que se borren tus datos personales",
        objection: "Derecho de oposición al tratamiento de tus datos",
        portability:
          "Derecho a la portabilidad: exporta tus datos en formato JSON desde Configuración, con enlaces de descarga a tus archivos subidos y generados",
        complaint:
          "Derecho a presentar una reclamación ante una autoridad de control. La autoridad competente para nosotros es la Oficina Estatal de Baviera para la Supervisión de la Protección de Datos (BayLDA), Ansbach.",
      },
      request:
        "Usa Configuración para exportar tus datos o eliminar tu cuenta. Para todo lo demás, o si prefieres el correo electrónico, escríbenos. Respondemos en el plazo de un mes.",
    },
    business: {
      title: "Clientes empresariales",
      description:
        "Si usas {{appName}} con fines empresariales y tratas con él datos personales de otras personas, celebramos contigo un contrato de encargo del tratamiento conforme al artículo 28 del RGPD. En él se indican nuestro alojamiento, nuestros subencargados y nuestras medidas de seguridad.",
      link: "Contrato de encargo del tratamiento (plantilla)",
    },
    cookies: {
      title: "Cookies y seguimiento",
      description:
        "No usamos rastreadores de terceros, píxeles publicitarios ni técnicas de huella digital del navegador. Una sola cookie propia nos permite reconocer tu navegador. Para saber qué canales atraen a personas que siguen usando el servicio, registramos cómo llegaste la primera vez y cómo llegaste la última vez a través de un enlace etiquetado: las etiquetas de campaña del enlace (utm_source, utm_medium, utm_campaign, utm_content, utm_term), el dominio del sitio de origen (nunca su dirección completa), la página de destino (sin su cadena de consulta) y cualquier código de referido. También registramos cuándo empezaste a chatear, te registraste, confirmaste tu suscripción al boletín, pagaste y renovaste. Vinculamos esos datos con tu cuenta cuando te registras. Solo los usamos de forma agregada para evaluar los canales de marketing. Nunca los vendemos ni compartimos y los borramos al eliminar tu cuenta.",
    },
    guestMedia: {
      title: "Archivos multimedia creados sin cuenta",
      description:
        "Guardamos en nuestros servidores las imágenes, los audios y los videos que generas sin cuenta, incluso en modo incógnito, para que puedas verlos y descargarlos. Si nunca creas una cuenta, eliminamos automáticamente esos archivos después de 4 meses.",
    },
    thirdPartySites: {
      title: "Sitios web de terceros",
      description:
        "Nuestro servicio puede contener enlaces a sitios de terceros. No somos responsables de las prácticas de privacidad de esos sitios. Te recomendamos consultar sus políticas de privacidad.",
    },
    children: {
      title: "Menores de edad",
      description:
        "Nuestro servicio está dirigido a personas de 13 años o más. No recopilamos deliberadamente datos de menores de 13 años. Si sabemos que lo hemos hecho, eliminamos esos datos.",
      consent:
        "Cuando tratamos datos sobre la base del consentimiento, por ejemplo para el boletín, el consentimiento de una persona menor de 16 años solo es válido si lo da o autoriza el titular de la patria potestad o tutela (art. 8 del RGPD).",
      adult:
        "Los modelos sin censura son solo para adultos. Antes del primer uso confirmas una sola vez que tienes al menos 18 años. Guardamos que lo confirmaste, cuándo y qué versión del texto de confirmación aceptaste, vinculado a tu cuenta o, si no tienes cuenta, a tu sesión del navegador. Puedes retirar la confirmación en los ajustes.",
    },
    changes: {
      title: "Cambios en esta política",
      description:
        "Podemos actualizar esta política de privacidad periódicamente. Te informaremos de cualquier cambio significativo.",
    },
    controller: {
      description:
        "El responsable del tratamiento de tus datos conforme al RGPD es {{operator}}, {{address}}.",
    },
    gdpr: {
      title: "Cumplimiento del RGPD",
      description:
        "Si usas el servicio desde la Unión Europea, respetamos tus derechos conforme al RGPD. Puedes exportar tus datos en cualquier momento desde Configuración. Qué ocurre al eliminar tu cuenta y cuánto tiempo se conservan los demás datos se describe en la sección Plazos de conservación y supresión. Conservamos las estadísticas agregadas anónimas. Contáctanos para cualquier trámite que no puedas realizar desde Configuración.",
    },
  },
  post: {
    title: "Política de privacidad",
    description: "Endpoint de la política de privacidad",
    form: {
      title: "Configuración de la política de privacidad",
      description: "Configura los parámetros de la política de privacidad",
    },
    response: {
      title: "Respuesta",
      description: "Datos devueltos por la política de privacidad",
    },
    errors: {
      unauthorized: {
        title: "Sin autorización",
        description: "Debes autenticarte",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error interno en el servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para acceder",
      },
      notFound: {
        title: "Recurso no encontrado",
        description: "El recurso solicitado no existe",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto de datos",
      },
    },
    success: {
      title: "Operación exitosa",
      description: "Operación completada",
    },
  },
};
