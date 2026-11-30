import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contrato de encargo del tratamiento: {{appName}}",
    category: "Información legal",
    description:
      "Contrato de encargo del tratamiento conforme al art. 28 RGPD para clientes empresariales de {{appName}}: alojamiento en Alemania, subencargados, medidas de seguridad, supresión.",
    imageAlt: "Contrato de encargo del tratamiento",
    keywords:
      "contrato de encargo del tratamiento, DPA, AVV, art. 28 RGPD, subencargados, RGPD {{appName}}",
  },
  printAriaLabel: "Imprimir el contrato de encargo del tratamiento",
  onThisPage: "En esta página",
  printButton: "Imprimir",
  title: "Contrato de encargo del tratamiento",
  lastUpdated: "Versión 1.0, 30 de noviembre de 2026",
  bindingVersionNotice:
    "Esta traducción se facilita a título informativo. La versión en alemán de este documento es la jurídicamente vinculante.",
  template: {
    title: "Plantilla para clientes empresariales",
    body: "Este es nuestro contrato estándar conforme al artículo 28 del RGPD para los clientes que usan {{appName}} con fines empresariales y tratan con él datos personales de otras personas, por ejemplo de empleados, clientes o contactos. Es vinculante una vez firmado por ambas partes.",
    howTo:
      "Para celebrarlo, envíanos el nombre de tu empresa, la dirección y la persona de contacto. Recibirás una copia firmada por nosotros:",
  },
  sections: {
    parties: {
      title: "Partes",
      intro: "El presente contrato se celebra entre:",
      controllerLabel: "Responsable del tratamiento (Cliente)",
      controllerValue:
        "Nombre de la empresa, dirección y persona de contacto según la copia firmada.",
      processorLabel: "Encargado del tratamiento (Proveedor)",
      processorService: "Operador de {{appName}}",
    },
    subject: {
      title: "Objeto y duración",
      matter:
        "El Proveedor opera la plataforma de IA {{appName}} para el Cliente conforme a las Condiciones del servicio (contrato principal). Al hacerlo, el Proveedor trata datos personales por cuenta del Cliente. El presente contrato establece las obligaciones de protección de datos de ambas partes respecto de dicho tratamiento.",
      duration:
        "El contrato se aplica mientras el Cliente utilice la plataforma conforme al contrato principal. Finaliza cuando se elimina la cuenta del Cliente. Las obligaciones relativas a la supresión y a la confidencialidad subsisten después de su finalización.",
    },
    scope: {
      title: "Naturaleza, finalidad, datos e interesados",
      purposeTitle: "Naturaleza y finalidad del tratamiento",
      purpose: {
        storage:
          "Almacenamiento de la cuenta, los chats, los recuerdos y los archivos subidos y generados del Cliente en los servidores del Proveedor en Alemania.",
        ai: "Transmisión del contenido de cada solicitud a la IA al proveedor del modelo que el Cliente selecciona, y devolución de la respuesta.",
        media:
          "Generación, almacenamiento y entrega de imágenes, videos, música y voz, y transcripción de grabaciones de voz.",
        search:
          "Realización de búsquedas web y carga de páginas web cuando se pide a la IA que investigue algo.",
        email:
          "Envío de los correos electrónicos que necesita la plataforma, por ejemplo códigos de registro y recibos.",
      },
      dataTitle: "Categorías de datos personales",
      data: {
        account:
          "Datos de cuenta de los usuarios del Cliente: nombre, dirección de correo electrónico, configuración.",
        content:
          "Contenido que introduce el Cliente: mensajes, prompts, notas, recuerdos y cualquier dato personal que contengan.",
        files: "Archivos subidos e imágenes, videos y audios generados.",
        voice: "Grabaciones de voz enviadas para su transcripción.",
        usage:
          "Datos de uso: consumo de créditos, marcas de tiempo, registros técnicos y direcciones IP.",
        billing: "Datos de facturación: plan, pagos, facturas.",
      },
      specialCategories:
        "La plataforma no está diseñada para categorías especiales de datos personales (artículo 9 del RGPD). Si el Cliente introduce tales datos, es responsable de contar con una base jurídica y de elegir un proveedor de modelos adecuado para ellos.",
      subjectsTitle: "Categorías de interesados",
      subjects: {
        users:
          "Los usuarios de la plataforma por parte del Cliente, por ejemplo empleados.",
        mentioned:
          "Personas cuyos datos introduce el Cliente en la plataforma, por ejemplo clientes, contactos o candidatos.",
      },
    },
    instructions: {
      title: "Instrucciones",
      documented:
        "El Proveedor trata los datos únicamente siguiendo instrucciones documentadas del Cliente. Las instrucciones figuran en el contrato principal y en el presente contrato, y el Cliente las imparte mediante el uso de la plataforma, por ejemplo al elegir un modelo, iniciar una solicitud a la IA, compartir una carpeta o eliminar datos. Las instrucciones adicionales deben darse en forma de texto.",
      unlawful:
        "Si el Proveedor considera que una instrucción infringe la normativa de protección de datos, informará de ello al Cliente sin dilación indebida y podrá suspender su ejecución hasta que el Cliente la confirme o la modifique.",
      noOwnUse:
        "El Proveedor no utiliza los datos del Cliente para fines propios. En particular, no entrena ni ajusta modelos de IA con ellos y no los vende ni los cede bajo licencia a terceros. Solo se realiza un tratamiento al margen de las instrucciones cuando lo exige el Derecho de la Unión o el Derecho alemán; en ese caso, el Proveedor informa previamente al Cliente, salvo que la ley lo prohíba.",
    },
    confidentiality: {
      title: "Confidencialidad",
      content:
        "El Proveedor garantiza que toda persona que tenga acceso a los datos esté sujeta a una obligación de confidencialidad, ya sea contractual o legal. Esta obligación subsiste tras la finalización de su actividad.",
    },
    security: {
      title: "Seguridad del tratamiento",
      intro:
        "El Proveedor adopta las medidas técnicas y organizativas exigidas por el artículo 32 del RGPD. Las medidas vigentes en el momento de la firma se enumeran en el anexo al final del presente contrato.",
      changes:
        "El Proveedor puede adaptar las medidas al progreso técnico, siempre que el nivel de protección no sea inferior al descrito en el anexo.",
    },
    subprocessors: {
      title: "Subencargados",
      authorisation:
        "El Cliente otorga una autorización general para recurrir a los subencargados enumerados en la política de privacidad. La lista indica, para cada subencargado, la finalidad, los datos, el país y un enlace a su política de privacidad.",
      listLink: "Lista actual de subencargados",
      changes:
        "El Proveedor informa al Cliente de cualquier incorporación o sustitución prevista de un subencargado actualizando la lista y notificándolo al Cliente por correo electrónico con al menos 14 días de antelación. El Cliente puede oponerse dentro de ese plazo por un motivo importante de protección de datos. Si no se encuentra una solución, cualquiera de las partes puede resolver la parte del servicio afectada.",
      obligations:
        "El Proveedor solo recurre a subencargados que ofrezcan garantías suficientes para la protección de los datos y les impone por contrato obligaciones de protección de datos. Muchos proveedores de IA solo ofrecen sus condiciones estándar; cuando no es posible un acuerdo individual, se aplican sus condiciones publicadas y sus condiciones de tratamiento de datos. La política de privacidad indica, para cada proveedor, lo que publica sobre el almacenamiento de las solicitudes y el entrenamiento con ellas.",
      choice:
        "Los proveedores de modelos de IA solo reciben datos cuando el Cliente selecciona uno de sus modelos. El Cliente decide, al elegir el modelo, qué proveedores reciben una solicitud.",
    },
    transfers: {
      title: "Transferencias a terceros países",
      content:
        "La plataforma y sus datos están alojados en Alemania. Algunos proveedores de IA, de búsqueda y de pagos tienen su sede fuera de la UE, principalmente en EE. UU. Solo se realiza una transferencia a ellos cuando el Cliente utiliza una función que depende de ellos y, en el caso de los modelos de IA, solo cuando el Cliente selecciona un modelo de ese proveedor. Cuando el proveedor las ofrece, la transferencia se basa en las cláusulas contractuales tipo de la Comisión Europea. Algunos proveedores de IA no ofrecen esa garantía; la política de privacidad los identifica, junto con el país de cada proveedor, para que el Cliente pueda evitar sus modelos.",
    },
    assistance: {
      title: "Asistencia al Cliente",
      rights:
        "El Proveedor asiste al Cliente en la atención de las solicitudes de los interesados. La mayor parte se resuelve por autoservicio: los usuarios pueden exportar sus datos y eliminar su cuenta en la configuración. Para todo lo demás, el Proveedor presta ayuda previa solicitud.",
      breach:
        "El Proveedor notifica al Cliente, sin dilación indebida, toda violación de la seguridad de los datos personales que afecte a los datos del Cliente en cuanto tenga conocimiento de ella, y le facilita la información que necesite para cumplir sus propias obligaciones de notificación.",
      dpia: "Previa solicitud, el Proveedor asiste al Cliente en las evaluaciones de impacto relativas a la protección de datos y en las consultas a las autoridades de control, en la medida en que afecten al tratamiento objeto del presente contrato.",
    },
    deletion: {
      title: "Supresión y devolución de los datos",
      export:
        "El Cliente puede exportar en cualquier momento los datos de su cuenta, sus chats y sus recuerdos desde la configuración como archivo JSON, junto con enlaces de descarga a sus archivos subidos y generados.",
      erase:
        "Cuando se elimina la cuenta, el Proveedor suprime de inmediato del sistema en producción los datos de la cuenta, los chats y los recuerdos del Cliente. Los archivos subidos y generados se suprimen automáticamente en el plazo de una hora. Las copias de seguridad se sobrescriben de forma rotatoria y desaparecen a más tardar a los 35 días.",
      retained:
        "Los datos que el Proveedor debe conservar por ley, por ejemplo facturas y registros de pago conforme a la normativa fiscal y mercantil alemana (8 años), se conservan durante el plazo legal sin vínculo con la cuenta y después se suprimen.",
    },
    audits: {
      title: "Acreditación y auditorías",
      content:
        "El Proveedor pone a disposición del Cliente la información necesaria para demostrar el cumplimiento del presente contrato. Actualmente, el Proveedor no cuenta con ninguna certificación propia, como ISO 27001. El Cliente puede realizar una auditoría, o encargarla a un auditor sujeto a confidencialidad, con un preaviso razonable, en horario laboral habitual y sin perturbar el funcionamiento. El Cliente asume sus propios costes.",
    },
    final: {
      title: "Responsabilidad y disposiciones finales",
      liability: "La responsabilidad se rige por el artículo 82 del RGPD.",
      precedence:
        "En caso de contradicción entre el presente contrato y el contrato principal en materia de protección de datos, prevalece el presente contrato. Las modificaciones deben realizarse en forma de texto.",
      law: "El presente contrato se rige por el Derecho alemán. Si alguna de sus disposiciones fuera inválida, el resto del contrato seguirá siendo válido.",
    },
    toms: {
      title: "Anexo: medidas técnicas y organizativas",
      intro: "Medidas vigentes a 30 de noviembre de 2026:",
      items: {
        location:
          "Ubicación: todos los datos de la plataforma se almacenan en servidores virtuales alquilados a Hostinger en centros de datos situados en Alemania. El control del acceso físico corresponde al operador del centro de datos.",
        serverAccess:
          "Acceso a los servidores: inicio de sesión de administrador solo con claves SSH, inicio de sesión con contraseña bloqueado salvo desde una dirección fija, bloqueo automático tras intentos fallidos repetidos.",
        network:
          "Red: un cortafuegos en el servidor solo expone los puertos web y SSH. La base de datos, el almacenamiento de archivos y la caché no son accesibles desde internet.",
        transport:
          "Cifrado en tránsito: todas las conexiones a la plataforma utilizan HTTPS (TLS). Las conexiones entre nuestros sistemas están cifradas.",
        passwords:
          "Las contraseñas se almacenan únicamente como hashes Argon2id.",
        appAccess:
          "Control de acceso en la aplicación: permisos basados en roles; las carpetas privadas solo son visibles para su titular; las funciones de administración están reservadas al operador.",
        separation:
          "Separación: cada registro está vinculado a su cuenta y el acceso se comprueba en cada solicitud.",
        minimisation:
          "Minimización de datos: los proveedores de IA y de búsqueda reciben el contenido de la solicitud, pero no la dirección de correo electrónico ni el ID de cuenta del usuario.",
        availability:
          "Disponibilidad: la base de datos y el almacenamiento de archivos se copian de forma continua para que la plataforma siga funcionando si falla un componente.",
        backups:
          "Copias de seguridad: se conserva una copia de seguridad diaria en hardware controlado por el operador en Alemania, con 7 versiones diarias y 4 semanales.",
        certificates:
          "Certificaciones: el Proveedor no cuenta con ninguna certificación propia. Las certificaciones del proveedor de alojamiento figuran en su sitio web.",
      },
    },
    signatures: {
      title: "Firmas",
      intro: "Firmado por ambas partes:",
      place: "Lugar y fecha: ____________________",
      name: "Nombre: ____________________",
      signature: "Firma: ____________________",
    },
  },
};
