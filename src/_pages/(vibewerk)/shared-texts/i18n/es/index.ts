// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

export const translations = {
  env: {
    appDescription:
      "Plataforma de IA para empresas y administraciones públicas. Cree sus propias herramientas con sus palabras, en su servidor o en el nuestro.",
    group: {
      name: "Vibewerk",
    },
    error: {
      message: "Se ha producido un error inesperado. Actualice la página.",
      description:
        "Vuelva a intentarlo. Si el problema continúa, contacte con soporte.",
    },
  },
  "companies/attention": {
    title: "Pendientes",
  },
  "chart-of-accounts/datev": {
    unsupported:
      "DATEV trabaja con los planes contables alemanes SKR03 y SKR04. Esta empresa usa otro, así que entregue la exportación del diario.",
    numbersTitle: "Los números de su asesoría",
    numbersHint:
      "Pida los dos números a su asesoría fiscal. Solo se introducen una vez.",
    accountLengthHint:
      "Lo normal son 4. Elija más solo si se lo indica su asesoría.",
    accountsTitle: "Cuentas que su asesoría no conoce",
    accountsHint:
      "Su contabilidad usa algunas cuentas propias. Indique una vez a qué cuenta de DATEV va cada una. Si tiene dudas, pregunte a su asesoría.",
    missingNumbers: "Faltan los dos números de su asesoría.",
    missingEuro:
      "Asientos sin importe en euros: {{count}}. Añada antes el tipo de cambio.",
    missingTooMany:
      "Son demasiados asientos para un solo archivo. Elija un periodo más corto.",
    billsWithoutFile:
      "Facturas de compra sin documento: {{count}}. Su asesoría se las pedirá.",
    separateTax:
      "Asientos cuyo IVA no cuadra con los importes: {{count}}. Se entregan línea a línea. Avise a su asesoría.",
    ready: "El archivo está listo. Guárdelo y envíelo a su asesoría.",
    blocked: "Complete antes lo que falta arriba.",
    importSection: "Asientos de su asesoría",
    importSectionHint:
      "¿Su asesoría le ha enviado un archivo DATEV con asientos de cierre o nóminas? Revíselo aquí y regístrelo.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Diga qué necesita. La IA construye la herramienta.",
        footer: {
          feedbackBody:
            "¿Ha encontrado un fallo, echa en falta algo o tiene una sugerencia? Escríbanos.",
          needHelp: "¿Necesita ayuda?",
          helpText: "¿Necesita ayuda? Contacte con nosotros",
          unsubscribeText: "¿Prefiere dejar de recibir estos correos?",
          feedbackHook: "Su opinión nos ayuda a mejorar {{appName}}.",
        },
      },
    },
  },
  "messenger/greeting": {
    hey: "Buenos días:",
    heyNamed: "Hola, {{fullName}}:",
    hi: "Buenos días:",
    hiNamed: "Hola, {{fullName}}:",
    hello: "Buenos días:",
    helloNamed: "Hola, {{fullName}}:",
  },
  "user/public/login": {
    title: "Iniciar sesión",
    description:
      "En su cuenta ve cómo va su instalación, y ahí están sus facturas.",
    actions: {
      submit: "Iniciar sesión",
      submitting: "Iniciando sesión…",
    },
    accountIntro: "Entre con su cuenta.",
    fields: {
      email: {
        label: "Correo electrónico",
        description: "La dirección con la que creó su cuenta.",
        placeholder: "Escriba su correo",
        validation: {
          required: "Escriba su correo electrónico.",
          invalid: "Escriba un correo electrónico válido.",
        },
      },
      password: {
        label: "Contraseña",
        description: "La contraseña que eligió al crear su cuenta.",
        help: "Escriba la contraseña de su cuenta",
        placeholder: "Escriba su contraseña",
        validation: {
          required: "Escriba su contraseña.",
        },
      },
      rememberMe: {
        label: "Mantener la sesión iniciada",
      },
      twoFactorCode: {
        description: "Use el código de su app o un código de recuperación.",
      },
    },
    groups: {
      credentials: {
        description: "Escriba sus datos de acceso",
      },
    },
    footer: {
      createAccount: "¿Aún no tiene cuenta? Créela",
      forgotPassword: "¿Ha olvidado su contraseña?",
    },
    twoFactorStep: {
      helper: "Escriba el código de 6 cifras de su app de autenticación.",
      recoveryHelper:
        "Escriba uno de sus códigos de recuperación. Cada uno sirve una sola vez.",
    },
    errors: {
      pendingEmail: "Confirme su correo electrónico antes de iniciar sesión.",
      validation: {
        description: "Revise sus datos e inténtelo de nuevo.",
      },
      unsaved: {
        description: "Sus cambios no están guardados.",
      },
      account_suspended:
        "Cuenta suspendida. Si cree que es un error, contacte con soporte.",
      account_locked:
        "Demasiados intentos fallidos. Vuelva a probar en {{minutes}} min o restablezca su contraseña. ¿Todavía no tiene cuenta? Regístrese.",
      account_locked_wait:
        "Demasiados intentos fallidos. Vuelva a probar en {{minutes}} min. ¿Todavía no tiene cuenta? Regístrese.",
      accountLockedDescription:
        "Su cuenta está bloqueada. Contacte con soporte.",
      invalid_credentials:
        "Correo o contraseña incorrectos. ¿Todavía no tiene cuenta? Regístrese.",
      shippedPassword:
        "Esta contraseña viene con la aplicación y todo el mundo la conoce. Ponga la suya en la página de configuración.",
      shippedPasswordReset:
        "Esta contraseña viene con la aplicación y todo el mundo la conoce. Ponga la suya con el enlace para recuperar la contraseña.",
    },
    success: {
      description: "Ha iniciado sesión.",
      message: "Ha iniciado sesión.",
    },
  },
  "user/public/signup": {
    _components: {
      post: {
        errors: {
          unauthorized: {
            description: "Inicie sesión para continuar",
          },
          forbidden: {
            description: "No tiene acceso",
          },
        },
      },
    },
    form: {
      title: "Crear cuenta",
      description:
        "Una sola cuenta para su pedido, sus facturas y su instalación.",
    },
    fields: {
      privateName: {
        label: "Su nombre",
        description: "Así nos dirigiremos a usted.",
        placeholder: "Nombre y apellidos",
        validation: {
          required: "Escriba su nombre.",
          maxLength: "Use como máximo 100 caracteres.",
        },
      },
      publicName: {
        description:
          "Se muestra en chats compartidos y foros. Si lo deja vacío, le damos uno.",
        placeholder: "p. ej. alex_crea",
      },
      email: {
        label: "Correo electrónico",
        description:
          "Con él inicia sesión. Le enviamos un código para confirmarlo.",
        placeholder: "nombre@example.com",
        help: "Será su correo para iniciar sesión y su contacto principal",
        validation: {
          required: "Escriba su correo electrónico.",
          invalid: "Escriba un correo electrónico válido.",
        },
      },
      password: {
        description:
          "Al menos 8 caracteres con mayúsculas, minúsculas y un número.",
        placeholder: "Elija una contraseña",
        validation: {
          required: "Escriba su contraseña.",
        },
      },
      confirmPassword: {
        label: "Confirme la contraseña",
        validation: {
          required: "Repita su contraseña.",
        },
      },
      acceptTerms: {
        descriptionPrefix: "Lea los",
        validation: {
          required:
            "Acepte las condiciones del servicio y confirme que tiene al menos 13 años.",
        },
      },
    },
    footer: {
      alreadyHaveAccount: "¿Ya tiene cuenta? Inicie sesión",
    },
    confirmation: {
      title: "Revise su bandeja de entrada",
      description:
        "Termine de crear su cuenta con el código o el enlace de nuestro correo.",
      invalid:
        "El código o el enlace no es válido o ha caducado. Pida un código nuevo.",
      expired:
        "Este registro ha caducado. Empiece de nuevo para recibir otro código.",
      microsoftDelay:
        "Outlook y Hotmail están entregando nuestros correos con retraso. Mire en la carpeta de correo no deseado o use otra dirección. Un código nuevo sustituye al anterior.",
      sent: "Escriba el código que hemos enviado a {{email}}. Caduca en 30 minutos.",
      linkSent:
        "Le hemos enviado un nuevo correo de confirmación. Abra el enlace del mensaje para iniciar sesión.",
      subject: "{{code}} es su código de {{appName}}",
      hint: "Para terminar su registro, confirme su correo electrónico. Escriba el código de abajo en la página de registro o use el botón.",
      codeLabel: "Su código de confirmación:",
      ignore: "¿No ha pedido registrarse? Entonces puede ignorar este correo.",
      newsletter:
        "Al confirmar, activa también la suscripción al boletín que solicitó.",
      suggestion: "¿Quiso decir {{email}}?",
      heldTitle: "Sus datos están guardados",
      held: "Están llegando muchos registros a la vez y todavía no podemos enviarle el código. Podrá pedirlo aquí en unos {{minutes}} min, sin volver a escribir nada.",
      heldReady: "Ya podemos enviar su código a {{email}}.",
      bounce:
        "No pudimos entregar el correo de confirmación a {{email}}. Revise la dirección o use otra.",
      bouncePolicy:
        "Su proveedor de correo ha rechazado nuestro mensaje. Pruebe con otra dirección.",
      bounceMailboxMissing:
        "Su proveedor indica que {{email}} no existe. Revise la dirección o use otra.",
      bounceMailboxFull:
        "El buzón de {{email}} está lleno. Use otra dirección para recibir un código nuevo.",
      mailServiceFull:
        "Ahora mismo no podemos enviar más códigos a direcciones de {{domain}}. Regístrese con una dirección de Gmail u Outlook o inténtelo de nuevo en una hora.",
      domain: "Este dominio no puede recibir correo. Revise la dirección.",
      sendFailed:
        "No pudimos enviar el correo a {{email}}. Revise la dirección o vuelva a intentarlo.",
      cooldown: "Demasiadas solicitudes. Espere antes de pedir otro código.",
      wrongCode:
        "Código incorrecto. Use el código del correo más reciente e inténtelo otra vez.",
      staleLink:
        "Este enlace es de un correo anterior. Abra el más reciente o escriba su código.",
      alreadyConfirmed:
        "Este correo ya está confirmado. Inicie sesión para continuar.",
      done: "Correo confirmado. Ya ha iniciado sesión.",
      doneDeferred:
        "Ya ha iniciado sesión. Puede verificar su correo más adelante.",
    },
    reminder: {
      subject: "Confirme su correo electrónico para {{appName}}",
      hint: "Empezó a crear una cuenta en {{appName}}. Solo falta confirmar su correo electrónico. Después podrá hacer su pedido y ver cómo va su instalación.",
      button: "Confirmar correo",
      ignore:
        "¿No ha pedido registrarse? Entonces puede ignorar este correo. Sin su confirmación no se activa ninguna cuenta.",
    },
    errors: {
      validation: {
        description: "Revise sus datos e inténtelo de nuevo.",
      },
      unsaved: {
        description: "Sus cambios no están guardados.",
      },
      unauthorized: {
        description: "Inicie sesión para continuar",
      },
      conflict: {
        detail: "Ya existe una cuenta con este correo. Inicie sesión.",
      },
      autoLoginFailed:
        "Su cuenta está lista, pero no se pudo iniciar la sesión automáticamente. Entre con su nueva contraseña.",
    },
    emailCheck: {
      description: "Comprueba si el correo está libre para registrarse",
      fields: {
        email: {
          placeholder: "Escriba su correo",
        },
      },
      errors: {
        validation: {
          description: "Escriba un correo válido",
        },
        forbidden: {
          description: "No tiene permiso para comprobar este correo",
        },
        unsaved: {
          description: "Tiene cambios sin guardar",
        },
      },
    },
    post: {
      errors: {
        unauthorized: {
          description: "Inicie sesión para continuar",
        },
        forbidden: {
          description: "No tiene acceso",
        },
        unsaved: {
          description: "Tiene cambios sin guardar",
        },
      },
    },
    response: {
      verificationInfo: {
        checkSpamFolder: "Revise también la carpeta de correo no deseado",
      },
    },
    success: {
      title: "Revise su bandeja de entrada",
      description: "Escriba el código que ha recibido por correo.",
    },
  },
  "user/public/verify-email": {
    title: "Verifique su correo",
    description:
      "Confirme su correo con el enlace que le hemos enviado. Llamar sin token para reenviar el enlace.",
    token: {
      description:
        "Viene en el enlace del correo de verificación. Déjelo vacío para reenviar el correo.",
    },
    widget: {
      heroTitle: "Confirme su correo",
      heroDescription: "Verifique su dirección con un clic.",
      doneDescription: "Su dirección está confirmada. Ya puede continuar.",
      changedDescription:
        "Ahora puede iniciar sesión con {{email}}. La dirección anterior ya no se usa.",
    },
    accountChallenge: {
      prompt:
        "Escriba el código de seis cifras que hemos enviado a {{email}}. Caduca en 30 minutos. También puede abrir el enlace del correo y volver a iniciar sesión.",
      mail: "Confirme su dirección con el enlace de abajo. Si está iniciando sesión, también puede escribir este código en los próximos 30 minutos.",
      notice:
        "Confirme su dirección de correo {{email}}. Mientras tanto, puede seguir usando su cuenta.",
      undeliverable:
        "No pudimos entregar el correo a {{email}}. Si tiene la sesión abierta, revise la dirección en Ajustes. También puede contactar con soporte.",
      invalid:
        "El código es incorrecto o ha caducado. Revise el último correo o pida otro código.",
      cooldown: "Espere cinco minutos antes de pedir otro correo.",
    },
    creditsPrompt: {
      titleCredits:
        "Confirme su correo y reciba hasta {{count}} créditos gratis al mes",
      description:
        "Abra el enlace de nuestro correo. Mientras tanto, puede seguir usando su cuenta.",
      descriptionCredits:
        "Abra el enlace que le hemos enviado. ¿No le ha llegado? Pida otro.",
      sent: "Hemos enviado el enlace a {{email}}. Mire también en el correo no deseado.",
    },
    email: {
      title: "Confirme su correo",
      subject: "Confirme su correo para {{appName}}",
      previewText: "Confirme su correo para terminar de configurar su cuenta.",
      body: "Confirme esta dirección. Ahí le enviamos sus facturas y las novedades de su instalación.",
      newsletter:
        "Este enlace también confirma su suscripción al boletín. Cuando inicie sesión, podrá comprobar si su cuenta ha recibido el bono.",
      reminder: {
        subject: "¿Aún no ha confirmado su correo?",
        previewText: "Use el enlace para confirmar su dirección.",
        body: "Confirme la dirección de su cuenta de {{appName}} con el enlace de abajo.",
      },
      expiry:
        "El enlace es válido durante {{days}} días. Si no ha creado una cuenta, ignore este correo.",
      signoff: "El equipo de {{appName}}",
    },
    changedNotice: {
      subject: "Ha cambiado el correo de su cuenta de {{appName}}",
      title: "Su dirección de correo ha cambiado",
      previewText: "Su cuenta de {{appName}} ya no usa esta dirección.",
      body: "Su cuenta de {{appName}} usa ahora {{email}}. Ya no puede iniciar sesión con {{oldEmail}}, y los correos sobre su cuenta llegarán a la nueva dirección.",
      notYouTitle: "¿No ha sido usted?",
      notYou:
        "Puede que otra persona haya entrado en su cuenta. Responda a este correo o escriba cuanto antes a soporte para que revisemos el cambio y protejamos su cuenta.",
      signoff: "El equipo de {{appName}}",
    },
    errors: {
      emailTaken:
        "Otra cuenta ya usa esta dirección. Su correo sigue siendo el mismo.",
      invalidToken:
        "El enlace de verificación no es válido o ha caducado. Pida otro en Ajustes.",
      needLogin: "Inicie sesión para reenviar el correo de verificación.",
      validation: {
        description: "Revise los datos e inténtelo de nuevo",
      },
      unauthorized: {
        description: "Inicie sesión para reenviar el correo de verificación",
      },
      forbidden: {
        title: "No tiene acceso",
        description: "No tiene permiso para hacer esto.",
      },
      unsavedChanges: {
        description: "Tiene cambios sin guardar",
      },
    },
    success: {
      verified: "Su correo está verificado.",
      alreadyVerified: "Su correo ya está verificado.",
      emailChanged: "Listo. Su correo es ahora {{email}}.",
      sent: "Hemos enviado el correo de verificación. Revise su bandeja de entrada.",
    },
  },
  "user/public/reset-password": {
    confirm: {
      title: "Confirme el cambio de contraseña",
      groups: {
        newPassword: {
          description: "Elija su nueva contraseña",
        },
      },
      fields: {
        token: {
          description:
            "El código de restablecimiento que ha recibido por correo",
          help: "Búsquelo en su correo y escríbalo aquí",
          placeholder: "Escriba el código de restablecimiento",
        },
        email: {
          validation: {
            invalid: "Escriba un correo electrónico válido",
          },
        },
      },
      errors: {
        validation: {
          description: "Revise los datos e inténtelo de nuevo",
        },
      },
      response: {
        nextSteps: [
          "Inicie sesión con su nueva contraseña",
          "Actualice la contraseña guardada en su navegador",
          "Active la verificación en dos pasos para mayor seguridad",
        ],
      },
    },
    request: {
      ui: {
        title: "Restablezca su contraseña",
        subtitle:
          "Escriba su correo electrónico y le enviaremos un enlace para restablecer la contraseña.",
        alreadyHaveAccount: "¿Ya tiene cuenta? Inicie sesión",
        microsoftDelivery:
          "Puede que el enlace no llegue a Outlook o Hotmail. Si no lo recibe, escriba a {{email}}.",
      },
      fields: {
        email: {
          placeholder: "nombre@example.com",
          validation: {
            invalid: "Escriba un correo electrónico válido",
          },
        },
      },
      success: {
        sent: "Si existe una cuenta con ese correo, hemos enviado un enlace para restablecer la contraseña.",
        description:
          "Hemos enviado la solicitud para restablecer su contraseña",
      },
      errors: {
        forbidden: {
          description: "No tiene acceso",
        },
      },
      post: {
        errors: {
          unauthorized: {
            description: "Inicie sesión para continuar",
          },
          forbidden: {
            description: "No tiene acceso",
          },
        },
      },
    },
    validate: {
      errors: {
        forbidden: {
          description: "No tiene acceso",
        },
      },
      post: {
        errors: {
          unauthorized: {
            description: "Inicie sesión para continuar",
          },
          forbidden: {
            description: "No tiene acceso",
          },
        },
      },
    },
  },
  "user/public/reset-password/request": {
    description: "Pida restablecer su contraseña",
    ui: {
      title: "Restablezca su contraseña",
      subtitle:
        "Escriba su correo electrónico y le enviaremos un enlace para restablecer la contraseña",
      alreadyHaveAccount: "¿Ya tiene cuenta? Inicie sesión",
    },
    email: {
      title: "Restablezca su contraseña de {{appName}}",
      subject: "Solicitud para restablecer su contraseña de {{appName}}",
      previewText:
        "Restablezca su contraseña de {{appName}}. El enlace es válido durante {{hours}} horas.",
      requestInfo:
        "Se ha pedido restablecer la contraseña de su cuenta de {{appName}}. Si ha sido usted, use el botón de abajo para elegir una contraseña nueva.",
      buttonText: "Restablecer mi contraseña",
      ignoreTitle: "¿No ha pedido restablecer la contraseña?",
      ignoreInfo:
        "Entonces puede ignorar este correo. Su contraseña actual no cambia.",
      signoff: "El equipo de {{appName}}",
    },
    groups: {
      emailInput: {
        description: "Escriba su correo para recibir las instrucciones",
      },
    },
    fields: {
      email: {
        description: "Escriba su correo electrónico",
        placeholder: "nombre@example.com",
        help: "El correo electrónico de su cuenta",
        validation: {
          invalid: "Escriba un correo electrónico válido",
        },
      },
    },
    response: {
      nextSteps: {
        checkEmail:
          "Revise su bandeja de entrada y la carpeta de correo no deseado",
        clickLink: "Pulse el enlace de restablecimiento del correo",
        createPassword: "Cree una contraseña nueva y segura",
      },
    },
    errors: {
      forbidden: {
        description: "No tiene acceso",
      },
    },
    success: {
      description: "Hemos enviado la solicitud para restablecer su contraseña",
    },
    post: {
      form: {
        description: "Parámetros de la solicitud",
      },
      errors: {
        unauthorized: {
          description: "Inicie sesión para continuar",
        },
        forbidden: {
          description: "No tiene acceso",
        },
      },
    },
  },
  "user/public/reset-password/confirm": {
    title: "Confirme el cambio de contraseña",
    description: "Confirme el cambio eligiendo una contraseña nueva",
    email: {
      title: "Contraseña restablecida",
      subject: "Contraseña restablecida en {{appName}}",
      previewText:
        "Su contraseña de {{appName}} se ha restablecido. Ya puede iniciar sesión.",
      successMessage:
        "Su contraseña se ha restablecido. Ya puede iniciar sesión con la nueva.",
      securityTitle: "¿No ha restablecido usted la contraseña?",
      securityWarning:
        "Contacte cuanto antes con soporte para proteger su cuenta.",
    },
    groups: {
      verification: {
        description: "Verifique su solicitud para restablecer la contraseña",
      },
      newPassword: {
        description: "Elija su nueva contraseña",
      },
    },
    fields: {
      token: {
        description: "El código de restablecimiento que ha recibido por correo",
        help: "Búsquelo en su correo y escríbalo aquí",
        placeholder: "Escriba el código de restablecimiento",
      },
      email: {
        description: "Su correo electrónico",
        placeholder: "Escriba su correo electrónico",
        validation: {
          invalid: "Escriba un correo electrónico válido",
        },
      },
      password: {
        description: "Su nueva contraseña",
        placeholder: "Escriba su nueva contraseña",
        help: "Elija una contraseña segura de al menos 8 caracteres con letras, números y símbolos",
      },
      confirmPassword: {
        description: "Confirme su nueva contraseña",
        placeholder: "Confirme su nueva contraseña",
      },
    },
    response: {
      securityTip:
        "Active la autenticación en dos pasos para proteger mejor su cuenta",
      nextSteps: [
        "Inicie sesión con su nueva contraseña",
        "Actualice la contraseña guardada en su navegador",
        "Active la verificación en dos pasos para mayor seguridad",
      ],
    },
    errors: {
      validation: {
        description: "Revise los datos e inténtelo de nuevo",
      },
      forbidden: {
        description: "No tiene permiso para realizar esta acción",
      },
      conflict: {
        description: "Se ha producido un conflicto al procesar su solicitud",
      },
    },
    success: {
      description: "Su contraseña se ha restablecido",
      password_reset: "Su contraseña se ha restablecido",
    },
  },
  "user/private/me/password": {
    description: "Confirme su contraseña actual y elija una nueva.",
    groups: {
      currentCredentials: {
        description: "Confirme su contraseña actual para continuar",
      },
      newCredentials: {
        description: "Elija una contraseña segura para su cuenta",
      },
    },
    currentPassword: {
      placeholder: "Su contraseña actual",
      description: "Escriba su contraseña actual",
      help: "Escriba su contraseña actual para comprobar que es usted antes de cambiarla",
    },
    newPassword: {
      help: "Elija una contraseña segura de al menos 8 caracteres con letras, números y símbolos",
    },
    confirmPassword: {
      description: "Confirme su nueva contraseña",
      help: "Repita la contraseña nueva para comprobar que coincide",
    },
    twoFactorCode: {
      description:
        "Escriba su código de autenticación en dos pasos si la tiene activada",
      placeholder: "Escriba el código 2FA",
    },
    errors: {
      validation: {
        description: "Revise los datos e inténtelo de nuevo",
      },
      unauthorized: {
        description: "Inicie sesión para cambiar su contraseña",
      },
      forbidden: {
        description: "No tiene permiso para realizar esta acción",
      },
      unsavedChanges: {
        description: "Tiene cambios sin guardar que se perderán",
      },
    },
    success: {
      securityTip: "Para más seguridad, active la autenticación en dos pasos",
      nextSteps: {
        logoutOther:
          "Se ha cerrado la sesión en los demás dispositivos. Use la contraseña nueva la próxima vez.",
        enable2fa:
          "Active la autenticación en dos pasos para proteger mejor su cuenta",
      },
      description: "Su contraseña se ha actualizado",
    },
    update: {
      success: {
        description: "Su contraseña se ha actualizado",
      },
    },
  },
  "users/create": {
    invite: {
      name: "Su cuenta está lista",
      subject: "Su cuenta en {{appName}}",
      preview: "Cree su contraseña e inicie sesión",
      title: "Su cuenta está lista",
      body: "Un administrador ha creado una cuenta para usted en {{appName}}. Se inicia sesión con este correo: {{email}}. Primero cree su contraseña.",
      expiry:
        "El enlace funciona durante {{hours}} horas. Después, abra {{loginUrl}} y elija «¿Ha olvidado su contraseña?». Recibirá un enlace nuevo.",
    },
  },
  contact: {
    errors: {
      intakeRateLimited:
        "Ha enviado demasiadas consultas. Vuelva a intentarlo en {{seconds}} segundos.",
      createFailed: {
        description:
          "Ahora mismo no podemos procesar su formulario. Inténtelo más tarde.",
      },
      repositoryCreateDetails:
        "Ahora mismo no podemos procesar su formulario. Inténtelo más tarde.",
      validation: {
        description: "Revise los datos e inténtelo de nuevo",
        messageEmpty: "Escriba un mensaje antes de enviar.",
        emailInvalid: "Escriba un correo electrónico válido",
        emailRequired:
          "Escriba un correo electrónico para que podamos contestarle",
      },
      network: {
        description: "Se ha producido un error de red al procesar su solicitud",
      },
      unauthorized: {
        description: "No tiene autorización para realizar esta acción",
      },
      unsavedChanges: {
        description: "Tiene cambios sin guardar",
      },
      conflict: {
        description: "Se ha producido un conflicto al procesar su solicitud",
      },
    },
    response: {
      success: "Su mensaje ha llegado a nuestro equipo de soporte.",
      successTicket:
        "Soporte tiene su mensaje como ticket {{ticketRef}}. Verá las respuestas en su página de soporte y por correo.",
    },
    success: {
      description: "Su mensaje ha llegado a nuestro equipo de soporte.",
    },
    email: {
      user_confirmation: {
        title: "Hemos recibido su consulta",
        subject: "{{tag}}Hemos recibido su consulta a soporte",
        previewText: "Cuando haya respuesta, le avisamos por correo.",
        thankYou: "¡Gracias por escribir a {{appName}}!",
        confirmation:
          "En cuanto haya respuesta, le avisamos por correo a esta dirección. Si quiere añadir algo, responda a este correo.",
        overviewTitle: "Su consulta de un vistazo",
        yourMessage: "Su mensaje",
        step1: "Leemos su mensaje",
        step2: "La respuesta llega por correo a esta dirección",
        step3: "¿Algo más? Responda a este correo.",
        signoff:
          "Gracias por elegir {{appName}},\nEl equipo de soporte de {{appName}}",
      },
    },
  },
  contacts: {
    list: {
      description:
        "Todos los clientes y proveedores de su empresa en una sola agenda. Busque por nombre, referencia, correo o NIF-IVA.",
    },
    widget: {
      payable: "Le debe",
      unpaidInvoices: "Le deben",
      openBalance: "Lo que le debe el cliente",
      supplierRelationship:
        "Las facturas de este proveedor están en Documentos.",
      mainAddressHint:
        "Las facturas para este cliente usan esta dirección salvo que indique otra de facturación.",
      nextFirstSale:
        "El contacto ya está creado. Puede preparar su presupuesto.",
      emptyHint:
        "Añada su primer cliente o proveedor. Podrá elegirlo al preparar presupuestos y facturas.",
    },
    fields: {
      name: {
        required: "Escriba el nombre del contacto.",
      },
      code: {
        description:
          "El código con el que identifica a este cliente o proveedor. Debe ser único en su empresa.",
      },
      vatNumber: {
        description:
          "Escriba el número de IVA de la UE tal como aparece en los documentos del contacto.",
      },
      country: {
        description: "Elija el país de la dirección.",
      },
      isCustomer: {
        description: "Usted le vende a este contacto.",
      },
      isVendor: {
        description: "Usted le compra a este contacto.",
      },
      vendorPaymentTermsDays: {
        description:
          "Días que tiene para pagar las facturas de este proveedor.",
      },
      notes: {
        description: "Solo las ve su equipo.",
      },
    },
    create: {
      description:
        "Añada un cliente, un proveedor, una persona de contacto o una dirección a la agenda de su empresa.",
    },
    archive: {
      success: {
        description:
          "Ya no aparece en las listas de selección. Puede recuperarlo cuando quiera.",
      },
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Los totales son de toda su empresa. La búsqueda y los filtros no los cambian.",
    },
    detail: {
      endWarning: "Decida antes del vencimiento si lo renueva.",
      noMilestonesHint:
        "Añada las entregas y los pagos parciales que quiera seguir.",
      noDocumentsHint:
        "Vincule las facturas emitidas y recibidas de este contrato para ver su beneficio.",
      noPricesHint:
        "Introduzca los precios pactados en «Cambiar condiciones» para comprobar si coinciden con los de las facturas.",
    },
    milestone: {
      actionHint:
        "Si el hito tiene importe y el contrato es con un cliente, puede crear una factura. Si es con un proveedor, vincule su factura.",
      invoiceNext: "Revíselo en Facturación y envíelo.",
    },
    profitability: {
      description:
        "Ingresos, costes y margen por contrato en la moneda de su empresa. Los ingresos son las facturas pendientes y pagadas menos las rectificativas; los costes, las facturas de proveedor vinculadas más las horas registradas en el proyecto vinculado.",
    },
    fields: {
      partnerHint: "El cliente o proveedor con el que firma el contrato.",
      endDateHint: "Déjelo vacío si el contrato es indefinido.",
      currencyHint: "Si lo deja en blanco, se usa la moneda de su empresa.",
      taxRateHint: "Vacío = tipo general de su país.",
    },
    list: {
      emptyMessage:
        "Añada su primer contrato y le avisaremos antes de que venza el preaviso.",
    },
    create: {
      description:
        "Indique con quién firma el contrato, cuánto dura y qué han pactado. Queda en borrador hasta que lo firme un propietario o administrador.",
      next: "Ábralo para firmarlo y activarlo.",
    },
    terms: {
      pricesHint:
        "Esta lista sustituye todos los precios pactados. Para retirar un precio, elimine su línea.",
    },
  },
  crm: {
    opportunityList: {
      description:
        "Sus oportunidades abiertas por etapa, con los ingresos previstos, los ingresos ponderados y la próxima actividad.",
      widget: {
        emptyHint: "Añada su primera oportunidad al embudo.",
      },
    },
    activityList: {
      description: "Llamadas, correos, reuniones y tareas de todo su embudo.",
      success: {
        description: "Sus actividades están al día.",
      },
    },
    inquiry: {
      inquiryNext:
        "Abra la consulta para programar una llamada de seguimiento.",
      callNote: "¿De qué hablaron?",
      nextCallHint: "Déjelo en blanco si no hace falta volver a llamar.",
    },
    fields: {
      assignedUserId: {
        description:
          "Quién se encarga de la actividad. Si deja el campo vacío, se encarga usted.",
      },
    },
    stageList: {
      description:
        "Las columnas de su embudo, con su orden y su probabilidad de cierre.",
      success: {
        description: "Las etapas de su embudo están al día.",
      },
    },
    opportunityCreate: {
      success: {
        description: "Ya aparece en su embudo.",
      },
    },
    opportunityGet: {
      widget: {
        nextQuote:
          "Envíe un presupuesto al cliente. El contacto y el título ya están puestos.",
      },
    },
    opportunityUpdate: {
      description:
        "Cambie la oportunidad, el cliente o los ingresos previstos.",
      success: {
        description: "Sus cambios se han guardado.",
      },
    },
    opportunityMove: {
      description:
        "Mueva una oportunidad a otra etapa. Se aplica la probabilidad de esa etapa, salvo que indique otra.",
    },
    opportunityLost: {
      widget: {
        consequence:
          "La oportunidad sale de las oportunidades abiertas. Puede volver a abrirla más adelante.",
      },
    },
    opportunityQuote: {
      widget: {
        consequence:
          "Crea un borrador de presupuesto para el cliente. Abra el presupuesto para añadir líneas y enviarlo.",
      },
    },
    activityCreate: {
      success: {
        description: "Aparece en la oportunidad y en sus actividades.",
      },
    },
    activityUpdate: {
      success: {
        description: "Sus cambios se han guardado.",
      },
    },
    pipelineReport: {
      success: {
        description: "Las cifras se calculan a partir de sus oportunidades.",
      },
    },
  },
  documents: {
    list: {
      widget: {
        emptyHint:
          "Suba un archivo general de la empresa o elija el registro al que pertenece.",
      },
    },
    linkCustomer: {
      description: "Elija el cliente al que pertenece este archivo.",
      customerMissing: "Elija un cliente de esta empresa.",
    },
    filing: {
      duplicateNext:
        "Elija otro archivo o vuelva a documentos y busque el nombre indicado.",
      folderHelp: "Escriba el nombre de una carpeta existente o nueva.",
      afterCopy:
        "Péguelo en un mensaje a un compañero que ya tenga acceso al archivo.",
      copyError: "Vuelva a intentar copiar el enlace.",
      keepExtension: "Conserve la extensión original del archivo.",
    },
    upload: {
      description: "Suba un archivo de la empresa o adjúntelo a un registro.",
      widget: {
        chooseTypeHint:
          "Suba un archivo general de la empresa o elija el registro al que pertenece.",
      },
    },
    download: {
      widget: {
        webOnly: "Abra la aplicación web para descargar este archivo.",
      },
    },
    delete: {
      description:
        "Quite un archivo de un registro. Los archivos de documentos ya contabilizados se conservan como justificantes.",
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "Pendiente de usted",
      },
    },
    widget: {
      nothingToApprove: "No hay informes pendientes de su aprobación.",
      approvalQueue:
        "Aquí ve los gastos que puede aprobar. Los suyos están en «{{mine}}».",
      unnamedApprover:
        "Puede revisar este gasto alguien con permiso para aprobarlo. Pregunte en su empresa quién se encarga.",
      noApprover:
        "De momento nadie más puede aprobar este gasto. Pida a la empresa que autorice a otra persona.",
      addEmployeeHint:
        "Dé de alta a un empleado antes de tramitar un reembolso.",
      noLines: "Todavía no hay gastos. Añada el primer justificante.",
      receiptsMissing:
        "Adjunte al menos un justificante antes de enviar el informe.",
    },
    list: {
      description:
        "Consulte sus informes, los que esperan su aprobación y los que quedan por contabilizar o reembolsar.",
    },
    fields: {
      employeeId: {
        description:
          "¿Quién adelantó el dinero? Deje el campo vacío si presenta el informe a su nombre.",
      },
    },
    create: {
      description:
        "Crea un informe de gastos a su nombre. Los propietarios, administradores y contables pueden crearlo para un empleado.",
      widget: {
        receiptRequired: "Añada una foto o un PDF del recibo.",
        titleHelp: "Indique qué pagó.",
        amountHelp: "Introduzca un importe de al menos 0,01.",
        taxHelp: "Indique un tipo de impuesto entre el 0 y el 100 %.",
        receiptTooLarge: "Elija un archivo más pequeño.",
        receiptUnreadable: "Elija una foto legible o un PDF.",
        savedForTrip:
          "El recibo queda guardado con el viaje. Se paga junto con las dietas cuando liquide el viaje.",
        savedReady:
          "El justificante está adjunto. Ya puede enviar el gasto para que lo aprueben.",
        savedNeedsAmount:
          "El justificante está adjunto. Añada el importe antes de enviar el gasto.",
        savedNeedsReceipt: "Adjunte el justificante antes de enviar el gasto.",
      },
    },
    submit: {
      success: {
        description: "Su gasto está pendiente de aprobación.",
      },
      widget: {
        consequence:
          "Envía el gasto para que lo revisen. Si se lo devuelven, podrá corregirlo.",
      },
    },
    post: {
      widget: {
        companyPaidHint:
          "La empresa pagó algunos gastos. Elija la cuenta de tarjeta, banco o caja.",
      },
    },
    repayment: {
      explain:
        "Marque el importe cuando lo haya pagado. Se guarda la fecha del pago. Puede anotarlo en los libros por separado.",
      changed:
        "El importe pendiente ha cambiado. Vuelva a abrir la lista y compruebe el importe.",
    },
  },
  "finance/bank": {
    ui: {
      allMatchedHint:
        "Todos los movimientos importados en esta cuenta ya están conciliados. Cambie a Todos para revisarlos.",
      csvHelp:
        "Elija un extracto bancario o asigne las columnas CSV. La fecha contable y el importe con signo son obligatorios.",
      chooseBankAccount: "Elija una cuenta bancaria",
      chooseBankAccountHint:
        "Abra una cuenta para ver los movimientos que quedan por asignar.",
      chooseScope: "Seleccione una empresa y una cuenta bancaria activa.",
      chooseScopeHint:
        "Elija arriba una empresa y una cuenta bancaria, o conecte un banco para importar extractos.",
      chooseScopeHintImport:
        "Aquí ve los movimientos de una cuenta bancaria y los concilia con sus facturas y las de proveedores. Elija la cuenta arriba y suba un extracto de su banco: CSV, CAMT.053, MT940 o PDF.",
      pickLineHint:
        "Abra los movimientos bancarios y elija una línea pendiente de conciliar.",
      noAccountsHint:
        "Configure su contabilidad o añada allí una cuenta bancaria antes de importar un extracto.",
      noCandidatesHint:
        "Compruebe la cuenta bancaria, la moneda y el importe del asiento.",
    },
    workList: {
      confirmOne:
        "Compruebe el movimiento y la asignación propuesta. Si el registro ya existe, se vincula.",
      confirmSummary:
        "Cada movimiento marcado se vincula con el asiento que ve. Lo ya contabilizado no se contabiliza otra vez. Desmarque lo que no encaje. Puede deshacerlo justo después.",
    },
    adjustment: {
      followupHint:
        "Revise un borrador de proveedor o anule una conciliación confirmada.",
      settingsHint:
        "Decida cuándo un movimiento bancario se puede conciliar con una factura.",
      invalidSettings:
        "Revise el par de divisas, los límites y las cuentas activas de la empresa.",
      unavailable:
        "No se pudo contabilizar el ajuste. Revise la fecha, el periodo abierto y las cuentas.",
    },
    statement: {
      textColumnHint:
        "Elija la columna que indica quién paga o el concepto. Sin ella, los pagos no se pueden asociar a facturas.",
      dropHint:
        "Arrastre aquí el extracto de su banco en CSV, CAMT.053, MT940 o PDF. El formato se reconoce solo.",
    },
    balances: {
      differenceHint:
        "La diferencia es el saldo bancario menos el saldo contable. Si los saldos de apertura difieren, revise los asientos anteriores.",
    },
    check: {
      balanceDetails:
        "Revise las fechas y las monedas del extracto. Para comprobar los saldos hacen falta días contables completos.",
      balanceMismatch:
        "El saldo de apertura más los movimientos contabilizados no coincide con el saldo de cierre. Busque movimientos omitidos o duplicados en el extracto original.",
      journalMatch:
        "Elija una línea contabilizada sin conciliar que coincida en cuenta bancaria, importe y moneda.",
      splitTargetInvalid:
        "Compruebe que cada factura de cliente, factura de proveedor o cuenta es de esta empresa y admite el tipo de movimiento: cobro o pago.",
    },
    autoMatch: {
      undoChanged:
        "Uno de estos movimientos ha cambiado. No se ha deshecho nada. Abra el movimiento y quite la asignación desde allí.",
      description:
        "Estos movimientos coinciden claramente con una factura de cliente, una factura de proveedor o un asiento. Revise las propuestas y acéptelas juntas.",
    },
    split: {
      description:
        "¿Un pago para varias facturas? Indique qué parte corresponde a cada una.",
      missing: {
        target: "Elija en cada fila para qué era el dinero.",
        amount: "Escriba un importe en cada fila.",
      },
    },
    list: {
      description:
        "Revise los movimientos importados y vincúlelos con asientos ya registrados.",
    },
    reconcile: {
      splitWhy:
        "No se puede asignar en un solo paso. Al dividir, esta coincidencia ya está puesta; usted añade el resto.",
      noSuggestionHint:
        "Aún no hay en sus libros una anotación que coincida. ¿A qué corresponde este movimiento?",
      chooseCategory: "Elija a qué corresponde el pago para poder registrarlo.",
      suggestedCategory:
        "La descripción del pago coincide con esta categoría. Puede cambiarla.",
    },
  },
  "finance/payroll-import": {
    list: {
      description:
        "Importe la nómina del mes y contabilícela en un solo asiento.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Avisos sobre su trabajo y su cuenta. Primero salen los no leídos más recientes.",
      },
    },
  },
  "tax/vat-return": {
    description:
      "Prepare el borrador de IVA y exporte los datos para revisarlos.",
    workflow: {
      draft: "Borrador · revise el importe antes de pagar",
      adviser: "Para su asesor fiscal",
      file: "Descargar tabla para su asesor fiscal",
    },
    enums: {
      vatXmlValidation: {
        portalUpload:
          "Descargue el archivo, entre en Mein ELSTER, abra la declaración provisional del IVA (UStVA) y elija subir datos del formulario. El portal rellena los campos y los comprueba. Compare las cifras y envíe la declaración desde allí. Antes no está presentada.",
      },
    },
    dueByFormat: {
      GENERIC_VAT: "Consulte el plazo oficial de su administración tributaria.",
    },
    disclaimer:
      "Revise los importes antes de presentar la declaración en el portal tributario.",
  },
  "contact/tickets": {
    list: {
      description:
        "Sus avisos de fallos, sugerencias y preguntas a soporte, con su estado y la última respuesta. Mire aquí las respuestas en vez de buscarlas en su correo.",
    },
    widget: {
      waitingForYou: "Esperando su respuesta",
    },
    email: {
      reply: {
        title: "Respuesta a su consulta a soporte ({{ticketRef}})",
        notice: "El equipo de soporte ha respondido a su consulta.",
        answerHint:
          "¿Le quedan dudas? Responda a este correo o en la página del ticket. El número {{ticketRef}} va en el asunto, así su respuesta llega al ticket correcto.",
      },
    },
  },
  "payment/invoice/[invoiceId]/public-view": {
    get: {
      success: {
        description: "Detalles de su factura",
      },
    },
    token: {
      description:
        "Código de acceso seguro incluido en el correo de su factura",
    },
    widget: {
      noLongerValidHint:
        "El emisor la ha anulado. No la pague. ¿Tiene dudas? Contacte con la empresa que la envió.",
    },
  },
  "payment/invoice/[invoiceId]/send": {
    delivery: {
      emailText:
        "{{company}} ha emitido la factura {{number}}. Ábrala aquí:\n{{url}}",
    },
  },
  "payment/invoice/reminders": {
    email: {
      intro: {
        stage_3:
          "La factura {{invoiceNumber}} de {{companyName}}, con vencimiento el {{dueDate}}, sigue teniendo un saldo pendiente de {{amount}}. Realice el pago o contacte con nosotros si tiene alguna duda.",
      },
      alreadyPaidNote: "Si ya ha pagado, ignore este aviso.",
    },
  },
  "payment/document-delivery": {
    deliver: {
      bodyIntro: "Adjuntamos {{document}} en formato PDF.",
    },
  },
  hr: {
    requestRefuse: {
      widget: {
        consequence:
          "El empleado verá su nota. Los días u horas vuelven a estar disponibles.",
      },
    },
    requestList: {
      description:
        "Filtre las solicitudes por estado o consúltelas en el calendario.",
    },
    fields: {
      workWeek: {
        description:
          "Seleccione sus días habituales de trabajo. Si no marca ninguno, solo cuentan los turnos que añada para fechas concretas.",
      },
      extraWorkDays: {
        description:
          "Añada las fechas en que trabaja fuera de su horario semanal.",
      },
      daysOff: {
        description:
          "Añada sus días libres, incluidos los festivos en los que no trabaja.",
      },
      employeeNumber: {
        description:
          "Número interno de empleado. Debe ser único en su empresa.",
      },
      country: {
        description: "Elija el país donde trabaja la persona.",
      },
      createDimension: {
        description:
          "Crea un centro de coste en Contabilidad para imputar a este departamento sus costes y gastos.",
      },
      requestEmployee: {
        description:
          "Quién se ausenta. Sin permisos de administración, solo puede elegirse a usted.",
      },
      scope: {
        description:
          "Todas las solicitudes, las suyas o las que esperan su decisión.",
      },
    },
    figures: {
      ownTeamOnly: "Solo usted y las personas a su cargo.",
    },
    employeeCreate: {
      description:
        "Añada a alguien que trabaja para la empresa. Usted decide si le da acceso.",
    },
    employeeUpdate: {
      description:
        "Cambie el puesto, el departamento, el responsable, el acceso o los datos privados.",
    },
    departmentCreate: {
      description:
        "Añada un departamento. Si quiere, puede crearlo dentro de otro.",
      success: {
        description: "Ya puede asignarle personal.",
      },
    },
    typeCreate: {
      description:
        "Añada un tipo de ausencia, por ejemplo días de formación o permiso parental.",
    },
    typeList: {
      description: "Los tipos de ausencia de su empresa y sus reglas.",
    },
    requestCreate: {
      description:
        "Elija el tipo y las fechas. En el siguiente paso podrá enviar la solicitud.",
    },
    balance: {
      search: "Busque a una persona por su nombre",
    },
    workflow: {
      recordedMessage:
        "Las fechas están aprobadas. No tiene que hacer nada más.",
      employeeReady:
        "{{name}} ya está en su lista de personal. Ahora puede registrar sus días de ausencia.",
    },
    widget: {
      emptyEmployeesHint:
        "Añada a las personas que trabajan para usted. Usted decide si les da acceso.",
      emptyDepartmentsHint:
        "Cree departamentos para agrupar al personal y sus costes.",
      emptyAllocationsHint:
        "Asigne los días u horas de vacaciones y permisos que puede usar cada persona durante el año.",
      nothingToApprove: "No tiene solicitudes pendientes de aprobar",
    },
    holidays: {
      regionUnknown:
        "Los festivos de su región solo cuentan si aparece en la dirección de la empresa.",
      national:
        "Solo conocemos los festivos nacionales. Añada los autonómicos y locales como días libres en el horario.",
      missing:
        "No hay calendario de festivos para este país. Añádalos como días libres en el horario.",
    },
    team: {
      description: "Elija un día y vea quién está y quién falta.",
      day: {
        description: "El día que quiere consultar. Vacío: hoy.",
      },
    },
  },
  inventory: {
    stockList: {
      get: {
        description:
          "Consulte las existencias de un almacén y compruebe qué productos están disponibles y cuáles escasean.",
        widget: {
          valueMissing:
            "Tiene existencias. Indique cuánto pagó por unidad para ver su valor.",
          emptyHint:
            "Dé entrada a la mercancía en un almacén para ver aquí los niveles.",
        },
      },
    },
    warehouseCreate: {
      post: {
        code: {
          description: "Deje el campo en blanco para que se genere un código.",
        },
      },
    },
    warehouseList: {
      get: {
        widget: {
          subtitle:
            "Abra un almacén para ver qué existencias tiene y cuánto valen.",
          emptyHint:
            "Cree su primer almacén para llevar el control de las existencias.",
        },
      },
    },
    warehouseGet: {
      get: {
        widget: {
          select: "Seleccione el almacén",
        },
      },
    },
    valuation: {
      quantityOnly:
        "La cantidad se ha guardado. Sin precio de compra, el valor en su contabilidad no cambia.",
      fields: {
        counterAccountId: {
          description:
            "Cuenta que se carga o abona frente a existencias. Déjela vacía para usar la cuenta de coste de ventas.",
        },
      },
    },
    stockReceive: {
      post: {
        description:
          "Ha llegado mercancía. Indique cuántas unidades ha recibido y cuánto costó cada una.",
      },
    },
    breakage: {
      quantityError:
        "Introduzca una cantidad mayor que 0 que tenga en el almacén.",
    },
    transferCreate: {
      post: {
        widget: {
          pickSource: "Elija el almacén de origen para ver sus existencias.",
          itemsRequired: "Introduzca una cantidad para al menos un producto.",
        },
      },
    },
    transferList: {
      get: {
        widget: {
          emptyHint: "Cree un traslado para mover mercancía entre almacenes.",
        },
      },
    },
    transferGet: {
      get: {
        widget: {
          noItemsHint:
            "Añada los productos que se mueven al crear el traslado. Sin artículos no se puede despachar.",
          select: "Seleccione el traslado",
        },
      },
    },
  },
  "inventory/replenishment": {
    order: {
      description: "Recibirá un borrador de pedido por proveedor y almacén.",
      consequence:
        "Los borradores no se envían. Revíselos y envíelos desde Compras.",
    },
    fields: {
      companyId: {
        description: "La empresa para la que repone mercancía.",
      },
    },
    reorderRuleList: {
      widget: {
        empty:
          "Todavía no hay reglas. Cree una para que el sistema sepa cuándo proponer un pedido.",
      },
    },
    reorderRuleSet: {
      description:
        "Fije las existencias mínimas y la cantidad que se pide de un producto en un almacén.",
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextLines: "Añada qué ofrece y a qué precio.",
      nextSend:
        "El presupuesto está guardado. Envíelo por correo o indique que ya lo envió por otro medio.",
      nextAcceptDraft:
        "El presupuesto está guardado. Si el cliente ya ha aceptado, puede crear el pedido.",
    },
  },
  "payment/estimate/[estimateId]/send": {
    post: {
      description:
        "Envíe el presupuesto al cliente por correo o indique que ya lo ha enviado por su cuenta.",
      form: {
        description:
          "Envíe el presupuesto al cliente por correo o indique que ya lo ha enviado por su cuenta.",
      },
    },
    share: {
      emailFailed:
        "El presupuesto figura como enviado, pero el correo no ha salido. Copie el enlace y envíelo usted.",
      noEmail:
        "No se ha enviado ningún correo. Copie el enlace si el cliente tiene que responder en línea.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    widget: {
      cancelledSummary: "Su cliente ya no tiene que pagar esta factura.",
      draftNext:
        "Todavía es un borrador. Emita la factura y, si quiere, envíesela ya al cliente.",
      customerStillOwes:
        "Este cliente aún le debe {{amount}} de otras facturas.",
    },
  },
  sales: {
    fields: {
      dueDate: {
        description:
          "Deje el campo en blanco para aplicar el plazo de pago del pedido.",
      },
      returnWarehouseId: {
        description:
          "Si lo deja vacío, la mercancía vuelve al almacén del que salió.",
      },
      partnerId: {
        description: "Elija un cliente de sus contactos.",
      },
      deliveryPartnerId: {
        description:
          "Elija otra dirección de entrega del cliente. Si deja el campo en blanco, se usa la dirección del cliente.",
      },
      currency: {
        description:
          "Elija la moneda de los precios y las facturas. Si deja el campo en blanco, se usa la de la empresa.",
      },
      paymentTermsDays: {
        description:
          "Indique en cuántos días vencen las facturas. Si deja el campo en blanco, se aplica el plazo del cliente.",
      },
      unitPrice: {
        description:
          "Precio neto por unidad antes del descuento. Tras elegir un producto, deje el campo en blanco para aplicar la tarifa del cliente.",
      },
    },
    orderInvoice: {
      success: {
        description: "Abra la factura para revisar y enviar el borrador.",
      },
      widget: {
        downPaymentHint:
          "Indique un porcentaje o un importe neto fijo. El IVA se añade según los tipos del pedido.",
      },
      description:
        "Crea un borrador de factura por las cantidades entregadas, un anticipo o las cantidades que elija. Los anticipos se descuentan en la factura final.",
    },
    orderGet: {
      widget: {
        nextPayment: "El cliente todavía le debe {{amount}}.",
        nextConfirm:
          "Confirme el pedido. Después puede entregarlo y facturarlo.",
        nextAddLine: "Añada la primera línea.",
        noLines: "Todavía no hay líneas. Añada el primer producto o servicio.",
      },
    },
    orderCreate: {
      description:
        "Indique qué ha pedido el cliente, con precios, descuentos e IVA. El pedido queda en borrador hasta que lo confirme.",
    },
    orderList: {
      description:
        "Consulte los pedidos de venta por cliente, estado de entrega y estado de facturación.",
    },
    orderUpdate: {
      description:
        "Cambie el cliente, las fechas, las condiciones o las notas de un pedido en borrador.",
      success: {
        description: "Sus cambios se han guardado.",
      },
    },
    orderLineAdd: {
      description: "Añada un producto o servicio a un pedido en borrador.",
    },
    orderLineRemove: {
      description: "Quite una línea de un pedido en borrador.",
    },
    orderConfirm: {
      description:
        "Confirme un pedido en borrador. Las líneas quedan bloqueadas y ya puede entregarlo y facturarlo.",
      success: {
        description: "Ya puede entregarlo y facturarlo.",
      },
      widget: {
        consequence:
          "Las líneas y los precios quedan bloqueados. A partir de ahí puede entregar y facturar.",
      },
    },
    orderReturn: {
      description:
        "Recoja mercancía ya entregada. Vuelve al almacén y el cliente recibe una factura rectificativa o un reemplazo.",
      widget: {
        nothingOpen:
          "El cliente no tiene mercancía de este pedido que se pueda recoger.",
        consequenceReplace:
          "La mercancía vuelve al almacén. En el pedido queda otra vez pendiente para que entregue el reemplazo.",
      },
    },
  },
  projects: {
    fields: {
      scope: {
        description: "Los registros de todo el equipo o solo los suyos.",
      },
      entryDescription: {
        description:
          "Si agrupa por tarea, en las entradas sin tarea la factura muestra la actividad.",
      },
      taxRate: {
        description:
          "Escriba el tipo en porcentaje, por ejemplo, 19 para el 19 %. Si lo deja vacío, se aplica el tipo habitual de su empresa.",
      },
      agent: {
        description:
          "Nombre del agente de IA o script que hace el cambio. Si lo hace una persona, deje el campo vacío. Solo esos cambios aparecen en Novedades de personas.",
      },
      entryEmployee: {
        description:
          "Quién ha trabajado. Si lo deja vacío, las horas van a su nombre. Los propietarios y administradores pueden apuntar horas de cualquiera.",
      },
    },
    projectInvoice: {
      description:
        "Prepare un borrador para el cliente con las horas del proyecto o un hito de precio cerrado.",
      success: {
        description:
          "El borrador está guardado. Ábralo para revisar importes y líneas. Las horas quedan reservadas hasta que emita o anule la factura.",
      },
      widget: {
        previewError:
          "No se pudieron cargar las horas. Vuelva a abrir el formulario.",
        hoursHint:
          "El borrador incluye las horas facturables pendientes. Si deja una fecha en blanco, el periodo queda abierto por ese extremo.",
      },
    },
    taskMove: {
      description:
        "Mueva una tarea a otra etapa del tablero. Al marcarla como hecha, se guarda cuándo se terminó.",
    },
    taskList: {
      description:
        "Consulte las tareas por etapa en el tablero, por fecha límite en el calendario o vea solo las suyas.",
    },
    timesheetList: {
      description:
        "Consulte las horas por proyecto y empleado. Filtre las de esta semana, las suyas o las que quedan por facturar.",
    },
    widget: {
      commentPlaceholder:
        "Escriba un comentario. Puede usar Markdown. Pulse Ctrl+Intro para publicarlo.",
      minutesHelp: "Escriba cuántos minutos ha trabajado, por ejemplo, 45.",
      taskAdded:
        "Se ha añadido «{{title}}». Ya puede escribir la siguiente tarea.",
      emptyProjectsHint:
        "Cree un proyecto para un cliente, planifique las tareas y apunte las horas.",
      emptyTasksHint:
        "Ponga un nombre a la primera tarea. En los datos adicionales puede indicar su propio plazo.",
    },
    projectCreate: {
      description:
        "Ponga un nombre al proyecto y añada la fecha de fin si ya la sabe.",
      success: {
        description: "Ya puede añadir tareas a este proyecto.",
      },
    },
    projectUpdate: {
      description:
        "Cambie el cliente, el responsable, la facturación, el presupuesto o las fechas.",
    },
    projectArchive: {
      widget: {
        consequence:
          "Mientras el proyecto esté cerrado, nadie puede apuntar horas. Para reabrirlo, cambie su estado.",
      },
    },
    taskComment: {
      description:
        "Añada un comentario al historial de la tarea. Si elige otra etapa, la tarea se mueve a la vez.",
    },
    taskCreate: {
      success: {
        description: "Abra la tarea guardada o añada otra desde la lista.",
      },
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "Borrador guardado. Haga el pedido al proveedor y márquelo aquí como enviado.",
      supplierAccepted:
        "La confirmación del proveedor está guardada. Anote la entrega cuando llegue la mercancía.",
      sentRecorded:
        "Pedido marcado como enviado. Anote la entrega en cuanto llegue la mercancía.",
      quantityTooHigh: "Introduzca una cantidad de 0 a {{maximum}}.",
      quantityPrecision: "Use hasta cuatro decimales.",
    },
    bankCounterpartyNames: {
      description:
        "Cómo aparece este proveedor como contraparte en sus movimientos bancarios. Un movimiento con uno de estos nombres es de este proveedor.",
    },
    defaultTaxRate: {
      description:
        "El IVA que el proveedor incluye en sus facturas y que ya va en lo que usted le paga. Déjelo vacío si no cobra IVA.",
    },
    vendorCreate: {
      post: {
        description: "Dé de alta a un proveedor de su empresa.",
      },
      partnerId: {
        nameRequired: "Indique el nombre del proveedor o elija un contacto.",
      },
    },
    vendorList: {
      get: {
        widget: {
          subtitle:
            "Los proveedores a los que compra, con condiciones y contacto.",
          emptyHint:
            "Dé de alta a sus proveedores para elegirlos por nombre en pedidos y facturas.",
        },
      },
    },
    vendorDeactivate: {
      post: {
        widget: {
          reactivateHint:
            "Para volver a pedirle, abra el proveedor, elija Editar proveedor y actívelo de nuevo.",
        },
      },
    },
    orderCreate: {
      post: {
        widget: {
          subtitle:
            "A quién pide, qué y dónde se entrega. Es un borrador hasta que lo envíe.",
        },
      },
    },
    orderUpdate: {
      patch: {
        description:
          "Edite los campos y las líneas de un pedido de compra en borrador.",
        widget: {
          lockedMessage:
            "Este pedido ya se envió. Cancélelo y cree uno nuevo para cambiar proveedor, moneda o entrega.",
        },
      },
    },
    orderSend: {
      post: {
        widget: {
          consequence:
            "El pedido pasa a enviado. Confírmelo cuando responda el proveedor y después reciba la mercancía.",
          noLines: "Añada al menos una línea antes de enviar el pedido.",
        },
      },
    },
    orderConfirm: {
      post: {
        widget: {
          consequence:
            "El proveedor ha aceptado el pedido. Sigue abierto para recepción hasta que llegue toda la mercancía.",
        },
      },
    },
    orderLineRemove: {
      post: {
        widget: {
          unavailable:
            "Vuelva a abrir el borrador y elija la línea que quiere quitar.",
        },
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: {
      toolCall: {
        status: {
          complete: "Hecho",
        },
      },
    },
    formErrors: {
      email: "Escriba un correo electrónico válido",
      confirm: "Marque esta casilla para continuar",
      date: "Esta fecha no existe o está incompleta. Escríbala así: {{example}}.",
    },
  },
  "vibe/ui/locale-picker": {
    description: "Elija su idioma, y su país para impuestos y facturas.",
    regionHint: "Muestra lo que corresponde a su país.",
    noResults: "No se ha encontrado ningún país. Pruebe con otro nombre.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: {
        placeholder: "Lo que el cliente debe saber",
      },
      purchasePrice: {
        description:
          "Indique lo que paga por unidad sin impuestos. La clasificación lo usa para estimar los costes de compra que faltan.",
        invalid:
          "Introduzca un precio de compra válido, igual o mayor que cero.",
      },
      sku: {
        description: "Su propio código para este producto",
      },
      categoryId: {
        description: "Agrupa sus productos en las listas",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      nameError: "Ponga un nombre distinto a cada talla.",
      priceError: "Introduzca un precio igual o superior a cero.",
      saved:
        "Ha guardado {{count}} tallas, cada una con su precio de venta. Ya puede registrar las existencias de cada una.",
    },
    opening: {
      warehouseError:
        "Las existencias iniciales necesitan un almacén activo de su empresa.",
      quantityError:
        "Introduzca una cantidad desde 0, con hasta cuatro decimales.",
    },
    post: {
      description: "Añada un producto o servicio a su catálogo.",
      sku: {
        description: "Su propio código para este producto",
      },
      categoryId: {
        description: "Agrupa sus productos en las listas",
      },
      success: {
        description: "Su producto ya está en el catálogo.",
      },
    },
  },
  "products/catalog/list": {
    sales: {
      description:
        "Compare las ventas y vea qué queda tras restar los costes de producto registrados.",
    },
    get: {
      description:
        "Consulte todos los productos de su catálogo. Filtre por empresa, categoría, tipo o estado.",
      success: {
        description: "Estos son los productos de su catálogo.",
      },
      widget: {
        emptyMessage:
          "Aquí están los productos y servicios que vende. Las facturas, el TPV y las compras toman de ellos precio, unidad e IVA.",
      },
    },
  },
  "payment/invoice/[invoiceId]/record-payment": {
    post: {
      description:
        "Apunte un cobro a mano. Si cubre el saldo pendiente, la factura queda pagada.",
    },
    receiptKey: {
      description:
        "Use la misma clave para reintentar este cobro. Para otro cobro, use una clave nueva.",
    },
    accountNodeId: {
      description:
        "Seleccione la cuenta bancaria o de caja donde se recibió el cobro.",
    },
    widget: {
      defaultAccount: "Por defecto, el cobro se registra en {{name}}.",
      notOpenMessage:
        "Solo se pueden registrar cobros de facturas emitidas con saldo pendiente. Emita la factura o abra la que corresponda.",
    },
    overpaymentAsAdvance: {
      description:
        "Registre lo que supere el saldo como anticipo para aplicarlo en la próxima factura de este cliente.",
    },
    paymentAmount: {
      description: "Importe abonado en su cuenta en la divisa del cobro.",
    },
  },
  "payment/bill/[billId]/pay": {
    post: {
      widget: {
        fxHint: "Solo si pagó en una divisa distinta a la de la factura.",
      },
    },
    reference: {
      description:
        "El concepto de la transferencia. Queda en el asiento para que encuentre el pago.",
    },
    paymentCurrency: {
      description:
        "La divisa en la que pagó, si no es la de la factura. Déjelo vacío para usar la de la factura.",
    },
    paymentAmount: {
      description: "Importe cargado en su cuenta en la divisa del pago.",
    },
    requestKey: {
      description:
        "Envíe la misma clave para reintentar sin registrar dos veces. Use una nueva para la siguiente.",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "El pago está registrado. Si el proveedor le ha enviado un abono, regístrelo aquí.",
      supplierOwedTotal: "En total aún debe {{amount}} a este proveedor.",
      draftNext:
        "El borrador está guardado. Compárelo con la factura original y apruébelo.",
      existingBooking: {
        choose:
          "Encajan varios pagos contabilizados; el más cercano, el {{date}} ({{amount}}). Elija el correcto al aprobar.",
      },
      lineReviewRequired:
        "La suma de las líneas no coincide con el total registrado. Revise la factura original del proveedor antes de editarla o aprobarla.",
      taxPending:
        "El impuesto del proveedor está pendiente. Confirme el importe documentado antes de recibir o contabilizar la factura.",
      bankDocumentTaxReview:
        "Justificante del proveedor vinculado después de contabilizar. Revise por separado cualquier reclasificación fiscal o contable. El asiento original sigue vigente.",
    },
  },
  "payment/bill/list": {
    duplicates: {
      chooseCompany: "Elija la empresa cuyas facturas quiere revisar.",
    },
    widget: {
      empty: {
        hint: "Registre aquí las facturas que reciba de sus proveedores.",
      },
    },
  },
  "payment/invoice/list": {
    widget: {
      noInvoicesHint: "Cree su primera factura para empezar.",
    },
  },
  "vibe/unified-ui/templates/control-panel": {
    noRecordsHint: "Quite un filtro o pruebe con otra búsqueda.",
    nothingInViewHint: "Quizá lo encuentre en otra vista.",
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Consultado en el programa",
        usedTools_other: "Consultado en el programa",
        usedToolsIn_one: "Consultado en el programa",
        usedToolsIn_other: "Consultado en el programa",
      },
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
