import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Exécuter du Python",
    titleShort: "Python",
    description:
      "Transformez vos données en tableaux, documents, PDF ou graphiques, et triez-les ou nettoyez-les avec Python.",
    aiDescription:
      "Exécute Python 3 dans un bac à sable sur les fichiers Cortex de l'utilisateur. Sert à créer ou convertir des fichiers (Excel .xlsx, Word .docx, PDF, CSV, JSON, graphiques en PNG) et à nettoyer, filtrer, fusionner, trier ou résumer des données. Prêts à importer : pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Pas de shell, de sous-processus ni de threads. Pas de ffmpeg : ni audio ni vidéo ne sont traités ici. Aucune police système : avec Pillow, utilisez ImageFont.load_default(size=24) ; dans reportlab, enregistrez matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf pour les lettres polonaises, slovaques, grecques ou cyrilliques. Pas de réseau ni de pip : téléchargez d'abord les données avec fetch-url (saveTo), puis lisez-les ici. Fichiers : le Cortex apparaît à ses chemins habituels. Chaque fichier texte sous /documents et /memories est présent. Les fichiers stockés (xlsx, pdf...) et les chemins /uploads/... et /gens/... sont chargés quand votre code les cite comme littéral de chaîne ou que vous les listez dans files (un dossier apporte ses fichiers). Enregistrez les résultats sous /documents/ (par ex. /documents/exports/report.xlsx) : les fichiers nouveaux ou modifiés y sont enregistrés dans le Cortex et renvoyés avec un lien de téléchargement. Tout ce qui est écrit ailleurs (répertoire de travail /work, /tmp) est supprimé. Créez d'abord un nouveau dossier : os.makedirs(\"/documents/exports\", exist_ok=True). Dans les chats publics et incognito, et quand la mémoire est désactivée, le Cortex est désactivé : passez vos propres URL de fichiers dans files (elles apparaissent sous /inputs/) et écrivez les résultats dans /outputs/. Chaque appel démarre un interpréteur neuf (aucun état entre les appels). Les appels s'exécutent l'un après l'autre, même envoyés ensemble : regroupez dans un seul script les étapes qui ne demandent pas de voir un résultat précédent. Limites par exécution : 120 secondes CPU, 1,5 Go de mémoire, 5 minutes, 50 fichiers de sortie de 50 Mo maximum chacun. Les attentes et sleep comptent dans les 5 minutes. Une exécution arrêtée n'enregistre aucun fichier et ne renvoie que la fin de son affichage : découpez un traitement qui risque de dépasser une limite en plusieurs appels qui enregistrent chacun un résultat intermédiaire sous /documents/. stdout et stderr sont renvoyés (une sortie longue est coupée au milieu ; pour lire le texte d'un fichier, appelez cortex-read, qui le renvoie page par page), une erreur Python revient dans error avec la trace (traceback). Liens de téléchargement : présente toujours chaque lien comme un lien markdown [nom du fichier](url), jamais entre accents graves ni dans un bloc de code. Le lien fonctionne dans le navigateur connecté de l'utilisateur (cookie), au clic ou dans un nouvel onglet ; il n'est pas prévu pour les outils fetch ni d'autres sessions.",
    dynamicTitle: "Python : {{path}}",
    status: {
      loading: "Exécution...",
      done: "Terminé",
    },
    tags: {
      code: "Code",
      files: "Fichiers",
    },
    fields: {
      code: {
        label: "Code Python",
        description:
          "Code source Python 3. Lisez et écrivez les fichiers Cortex à leurs chemins, enregistrez les résultats sous /documents/. Si un outil renvoie un identifiant de tâche, attendez son résultat avec await-task. Évitez les appels à sleep et les boucles de vérification dans le code Python.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Fichiers supplémentaires",
        description:
          "Chemins Cortex (fichiers ou dossiers) ou vos propres URL de fichiers à charger. Les chemins cités dans le code se chargent sans cela.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Exécuter",
      loadingText: "Exécution...",
    },
    response: {
      ok: { text: "Terminé sans erreur" },
      stdout: { content: "Sortie" },
      stderr: { content: "Erreurs et avertissements" },
      error: { content: "Erreur Python" },
      outputFiles: {
        path: { content: "Fichier" },
        size: { text: "Taille" },
        mimeType: { content: "Type" },
        created: { text: "Nouveau" },
        downloadUrl: { content: "Télécharger" },
      },
      notes: { content: "Remarques" },
      cpuSeconds: { text: "Secondes CPU" },
      wallMs: { text: "Durée (ms)" },
      queuePosition: { text: "Place dans la file" },
    },
    notes: {
      loaded: "{{path}} chargé",
      loadedAs: "{{source}} chargé sous {{path}}",
      inputNotFound:
        "{{source}} est introuvable ou ne vous appartient pas. Vérifiez le chemin avec cortex-list.",
      existsNotLoaded:
        "{{path}} existe mais n'a pas été chargé. Indiquez-le dans files et relancez le code.",
      moreFilesNotLoaded:
        "{{count}} autres fichiers dont votre code pourrait avoir besoin n'ont pas été chargés : {{limit}} au maximum par exécution. Indiquez dans files ceux qu'il vous faut.",
      inputNotAllowed: "{{source}} ne peut pas être ouvert en Python.",
      inputTooLarge:
        "{{source}} n'a pas été chargé : une exécution accepte au maximum {{limit}} Mo en entrée. Les fichiers indiqués dans files sont chargés en premier : relancez avec le strict nécessaire, en plusieurs exécutions si cela reste trop volumineux.",
      inputWithoutCortex:
        "{{source}} n'a pas été chargé : ce chat n'a pas de Cortex. Passez plutôt votre propre URL de fichier.",
      saveFailed: "{{path}} n'a pas été enregistré : {{reason}}",
      outputSkipped: "{{path}} n'a pas été enregistré (limite : {{limit}}).",
      discarded:
        "Non enregistré (écrit hors de /documents et /memories) : {{paths}}. Écrivez les fichiers à conserver sous /documents/.",
      discardedWithoutCortex:
        "Non enregistré (écrit hors de /outputs) : {{paths}}. Écrivez les fichiers à conserver sous /outputs/.",
      gap: {
        process:
          "Le bac à sable ne peut pas lancer d'autres programmes, réessayer n'y change rien. Faites cette étape en Python.",
        mediaProcess:
          "Le bac à sable n'a pas ffmpeg et ne peut pas lancer d'autres programmes, réessayer n'y change rien. Pour l'audio ou la vidéo, utilisez les outils média : {{tools}}.",
        thread:
          "Le bac à sable ne peut pas lancer de threads, réessayer n'y change rien. Exécutez le travail étape par étape.",
        font: "Le bac à sable n'a pas de polices système. Dans Pillow, utilisez ImageFont.load_default(size=24).",
        module:
          "Ce module n'est pas dans le bac à sable et pip n'y fonctionne pas. Utilisez un paquet cité dans la description de l'outil ou mettez votre propre code dans le script.",
        pdfModule:
          "Pour les PDF, le bac à sable n'a que pypdf et reportlab, et pip n'y fonctionne pas. Lisez, découpez ou fusionnez les PDF avec pypdf et créez-en avec reportlab. Le bac à sable ne peut pas convertir des pages PDF en images.",
        network:
          "Le bac à sable n'a pas de réseau, réessayer n'y change rien. Téléchargez d'abord les données avec fetch-url et saveTo, puis lisez ici le fichier enregistré.",
        networkWithoutCortex:
          "Le bac à sable n'a pas de réseau, réessayer n'y change rien. Téléchargez d'abord les données avec fetch-url et saveTo, mettez le lien obtenu dans files et lisez le fichier sous /inputs/.",
        networkAddress: "Utilisez fetch-url pour cette adresse : {{address}}",
      },
    },
    widget: {
      code: "Code",
      output: "Sortie",
      noOutput: "Aucune sortie",
      files: "Fichiers",
      download: "Télécharger",
      failed: "Erreur Python",
      stats: "{{cpu}} s CPU, {{ms}} ms",
      queued:
        "En file d'attente : place {{position}}. L'exécution démarre dès que le bac à sable est libre.",
    },
    errors: {
      validation: {
        title: "Vérifiez la saisie",
        description: "Fournissez du code Python (100 000 caractères maximum)",
      },
      network: {
        title: "Hors ligne",
        description: "Impossible de joindre le serveur",
      },
      unauthorized: {
        title: "Non connecté",
        description:
          "Créez un compte gratuit pour exécuter du code sur vos fichiers",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Vous ne pouvez pas exécuter de code ici",
      },
      notFound: {
        title: "Introuvable",
        description: "Un fichier indiqué n'existe pas",
      },
      server: {
        title: "Erreur serveur",
        description: "Le bac à sable a échoué. Réessayez.",
      },
      unknown: { title: "Erreur", description: "Un problème est survenu" },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord",
      },
      conflict: {
        title: "Conflit",
        description: "Un fichier a changé pendant l'exécution du code",
      },
      inputsFailed: "Impossible de charger vos fichiers. Réessayez.",
      printedBeforeStop:
        "Fin de ce que le script a affiché avant l'arrêt :\n{{output}}",
      nothingPrinted:
        "Le script n'avait rien affiché avant l'arrêt. Affichez la progression avec print dans les longues boucles : au prochain arrêt, vous verrez jusqu'où il est allé.",
      limitsLine:
        "Limites par exécution : {{cpuSeconds}} secondes CPU, {{memoryMb}} Mo de mémoire, {{wallSeconds}} secondes au total (attente et sleep comprises), pas de réseau. Chaque appel démarre un interpréteur neuf : découpez un long traitement en plusieurs appels qui enregistrent leur résultat intermédiaire sous /documents/ et relisent le précédent.",
      cpuLimit:
        "Arrêté : cette exécution a utilisé {{used}} secondes CPU, et une exécution a droit à {{seconds}}. Ici, Python s'exécute en WebAssembly, environ deux fois moins vite que sur une machine ordinaire. Remplacez les boucles Python sur des octets ou des lignes par des opérations sur tableaux avec numpy ou pandas, ou traitez moins de données par exécution. {{limits}}",
      memoryLimit:
        "Arrêté : cette exécution a utilisé {{used}} Mo de mémoire, et une exécution a droit à {{megabytes}} Mo. Ne lisez que les colonnes utiles ou découpez les données en plusieurs parties. {{limits}}",
      wallLimit:
        "Arrêté après {{seconds}} secondes. Le code a attendu ou a tourné trop longtemps. {{limits}}",
      outputLimit:
        "L'exécution a produit plus de données que le bac à sable ne peut en renvoyer. Écrivez moins de fichiers ou des fichiers plus petits.",
      crashed:
        "Le bac à sable Python s'est arrêté de façon inattendue. Relancez ; si cela se reproduit, simplifiez le code.",
      cancelled: "Arrêté : l'appelant a annulé l'exécution.",
      unavailable:
        "Le bac à sable Python n'est pas disponible sur ce serveur pour le moment. Réessayez dans une minute.",
    },
    success: {
      title: "Code exécuté",
      description: "La sortie et les fichiers sont ci-dessous",
    },
  },
};
