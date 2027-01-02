import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ejecutar Python",
    titleShort: "Python",
    description:
      "Convierte tus datos en hojas de cálculo, documentos, PDF o gráficos, y ordénalos o límpialos con Python.",
    aiDescription:
      'Ejecuta Python 3 en un sandbox sobre los archivos del Cortex del usuario. Sirve para crear o convertir archivos (Excel .xlsx, Word .docx, PDF, CSV, JSON, gráficos en PNG) y para limpiar, filtrar, combinar, ordenar o resumir datos. Listos para importar: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Sin shell, subprocesos ni hilos. Sin ffmpeg: aquí no se procesa audio ni vídeo. No hay fuentes del sistema: en Pillow usa ImageFont.load_default(size=24), y en reportlab registra matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf para letras polacas, eslovacas, griegas o cirílicas. Sin red y sin pip: descarga primero los datos con fetch-url (saveTo) y luego léelos aquí. Archivos: el Cortex aparece en sus rutas habituales. Todos los archivos de texto de /documents y /memories están ahí. Los archivos almacenados (xlsx, pdf...) y las rutas /uploads/... y /gens/... se cargan cuando tu código los nombra como literal de cadena o los indicas en files (una carpeta trae sus archivos). Guarda los resultados en /documents/ (p. ej. /documents/exports/report.xlsx): los archivos nuevos o modificados ahí se guardan en el Cortex y vuelven con un enlace de descarga. Todo lo que se escriba en otro sitio (directorio de trabajo /work, /tmp) se descarta. Crea primero una carpeta nueva: os.makedirs("/documents/exports", exist_ok=True). En los chats públicos y de incógnito, y con la memoria desactivada, el Cortex está desactivado: pasa tus propias URL de archivos en files (aparecen en /inputs/) y escribe los resultados en /outputs/. Cada llamada usa un intérprete nuevo (sin estado entre llamadas). Las llamadas se ejecutan una tras otra, también las que envías a la vez: reúne en un solo script los pasos que no dependen de ver un resultado anterior. Límites por ejecución: 120 segundos de CPU, 1,5 GB de memoria, 5 minutos, 50 archivos de salida de hasta 50 MB cada uno. Las esperas y sleep cuentan para los 5 minutos. Una ejecución detenida no guarda archivos y solo devuelve el final de lo que imprimió: reparte el trabajo que pueda superar un límite en varias llamadas que guarden cada una un resultado intermedio en /documents/. stdout y stderr se devuelven (una salida larga se recorta por el medio; para leer el texto de un archivo usa cortex-read, que lo devuelve por páginas), un error de Python vuelve como error con el traceback. Enlaces de descarga: muestra siempre cada uno como enlace markdown [nombre del archivo](url), nunca entre comillas invertidas ni en un bloque de código. El enlace funciona en el navegador con la sesión iniciada del usuario (cookie), al hacer clic o en una pestaña nueva; no sirve para herramientas fetch ni otras sesiones.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Ejecutando...",
      done: "Listo",
    },
    tags: {
      code: "Código",
      files: "Archivos",
    },
    fields: {
      code: {
        label: "Código Python",
        description:
          "Código fuente de Python 3. Lee y escribe archivos del Cortex en sus rutas y guarda los resultados en /documents/. Si una herramienta devuelve un ID de tarea, espera el resultado con await-task. Evita sleep y los bucles de consulta en el código Python.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Archivos adicionales",
        description:
          "Rutas del Cortex (archivos o carpetas) o tus propias URL de archivos para cargar. Las rutas que aparecen en el código se cargan sin esto.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Ejecutar",
      loadingText: "Ejecutando...",
    },
    response: {
      ok: { text: "Terminado sin errores" },
      stdout: { content: "Salida" },
      stderr: { content: "Errores y avisos" },
      error: { content: "Error de Python" },
      outputFiles: {
        path: { content: "Archivo" },
        size: { text: "Tamaño" },
        mimeType: { content: "Tipo" },
        created: { text: "Nuevo" },
        downloadUrl: { content: "Descargar" },
      },
      notes: { content: "Notas" },
      cpuSeconds: { text: "Segundos de CPU" },
      wallMs: { text: "Duración (ms)" },
      queuePosition: { text: "Puesto en la cola" },
    },
    notes: {
      loaded: "Cargado {{path}}",
      loadedAs: "Cargado {{source}} como {{path}}",
      inputNotFound:
        "{{source}} no existe o no es tuyo. Revisa la ruta con cortex-list.",
      existsNotLoaded:
        "{{path}} existe, pero no se cargó. Inclúyelo en files y ejecuta el código otra vez.",
      moreFilesNotLoaded:
        "Quedaron sin cargar {{count}} archivos más que tu código podría necesitar: el máximo por ejecución es {{limit}}. Indica en files los que necesites.",
      inputNotAllowed: "{{source}} no se puede abrir en Python.",
      inputTooLarge:
        "{{source}} no se cargó: cada ejecución admite como máximo {{limit}} MB de entrada. Los archivos indicados en files se cargan primero: vuelve a ejecutar solo con lo que necesita esta ejecución y repártelo en varias si sigue siendo demasiado.",
      inputWithoutCortex:
        "{{source}} no se cargó: este chat no tiene Cortex. Pasa tu propia URL de archivo.",
      saveFailed: "{{path}} no se guardó: {{reason}}",
      outputSkipped: "{{path}} no se guardó (límite: {{limit}}).",
      discarded:
        "No guardado (escrito fuera de /documents y /memories): {{paths}}. Escribe los archivos que quieras conservar en /documents/.",
      discardedWithoutCortex:
        "No guardado (escrito fuera de /outputs): {{paths}}. Escribe los archivos que quieras conservar en /outputs/.",
      gap: {
        process:
          "El sandbox no puede iniciar otros programas y repetirlo no cambia nada. Haz este paso en Python.",
        mediaProcess:
          "El sandbox no tiene ffmpeg ni puede iniciar otros programas, y repetirlo no cambia nada. Para audio o vídeo usa las herramientas multimedia: {{tools}}.",
        thread:
          "El sandbox no puede iniciar hilos y repetirlo no cambia nada. Ejecuta el trabajo paso a paso.",
        font: "El sandbox no tiene fuentes del sistema. En Pillow usa ImageFont.load_default(size=24).",
        module:
          "Este módulo no está en el sandbox y pip no funciona aquí. Usa un paquete de la descripción de la herramienta o pon tu propio código en el script.",
        pdfModule:
          "Para los PDF, el sandbox solo tiene pypdf y reportlab, y pip no funciona aquí. Lee, divide o une los PDF con pypdf y crea los nuevos con reportlab. El sandbox no puede convertir páginas de PDF en imágenes.",
        network:
          "El sandbox no tiene red y repetirlo no cambia nada. Descarga antes los datos con fetch-url y saveTo y lee aquí el archivo guardado.",
        networkWithoutCortex:
          "El sandbox no tiene red y repetirlo no cambia nada. Descarga antes los datos con fetch-url y saveTo, pasa en files el enlace que devuelve y léelo en /inputs/.",
        networkAddress: "Usa fetch-url para esta dirección: {{address}}",
      },
    },
    widget: {
      code: "Código",
      output: "Salida",
      noOutput: "Sin salida",
      files: "Archivos",
      download: "Descargar",
      failed: "Error de Python",
      stats: "{{cpu}} s de CPU, {{ms}} ms",
      queued:
        "En cola: puesto {{position}}. Arranca en cuanto el sandbox quede libre.",
    },
    errors: {
      validation: {
        title: "Revisa los datos",
        description: "Escribe código Python (hasta 100.000 caracteres)",
      },
      network: {
        title: "Sin conexión",
        description: "No se puede conectar con el servidor",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description:
          "Crea una cuenta gratuita para ejecutar código sobre tus archivos",
      },
      forbidden: {
        title: "No permitido",
        description: "Aquí no puedes ejecutar código",
      },
      notFound: {
        title: "No encontrado",
        description: "Un archivo indicado no existe",
      },
      server: {
        title: "Error del servidor",
        description: "El sandbox falló. Inténtalo de nuevo.",
      },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero",
      },
      conflict: {
        title: "Conflicto",
        description: "Un archivo cambió mientras se ejecutaba el código",
      },
      inputsFailed: "No se pudieron cargar tus archivos. Inténtalo de nuevo.",
      printedBeforeStop:
        "Lo último que imprimió el script antes de detenerse:\n{{output}}",
      nothingPrinted:
        "El script no había imprimido nada antes de detenerse. Muestra el avance con print en los bucles largos: así la próxima vez verás hasta dónde llegó.",
      limitsLine:
        "Límites por ejecución: {{cpuSeconds}} segundos de CPU, {{memoryMb}} MB de memoria, {{wallSeconds}} segundos en total (las esperas y sleep cuentan), sin red. Cada llamada arranca un intérprete nuevo: reparte el trabajo largo en varias llamadas que guarden su resultado intermedio en /documents/ y lean el anterior.",
      cpuLimit:
        "Detenido: esta ejecución usó {{used}} segundos de CPU y cada ejecución puede usar {{seconds}}. Aquí Python se ejecuta en WebAssembly, a la mitad de velocidad que en un equipo normal, aproximadamente. Sustituye los bucles de Python sobre bytes o filas por operaciones de arrays con numpy o pandas, o procesa menos datos por ejecución. {{limits}}",
      memoryLimit:
        "Detenido: esta ejecución usó {{used}} MB de memoria y cada ejecución puede usar {{megabytes}} MB. Lee solo las columnas que necesitas o divide los datos en partes. {{limits}}",
      wallLimit:
        "Detenido tras {{seconds}} segundos. El código se quedó esperando o tardó demasiado. {{limits}}",
      outputLimit:
        "La ejecución generó más salida de la que el sandbox puede devolver. Escribe menos archivos o más pequeños.",
      crashed:
        "El sandbox de Python se detuvo de forma inesperada. Vuelve a ejecutarlo; si se repite, simplifica el código.",
      cancelled: "Detenido: quien lo lanzó canceló la ejecución.",
      unavailable:
        "El sandbox de Python no está disponible en este servidor ahora mismo. Inténtalo de nuevo en un minuto.",
    },
    success: {
      title: "Código ejecutado",
      description: "La salida y los archivos están abajo",
    },
  },
};
