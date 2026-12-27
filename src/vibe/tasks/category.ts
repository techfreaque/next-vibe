import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    vibe_tasks_cron_bulk_POST: {
      en: {
        title: "Update cron tasks in bulk",
        description:
          "Enable, disable or delete several scheduled tasks together.",
      },
      de: {
        title: "Mehrere Cron-Aufgaben ändern",
        description:
          "Mehrere geplante Aufgaben gemeinsam aktivieren, deaktivieren oder löschen.",
      },
      pl: {
        title: "Zmień kilka zadań cron naraz",
        description:
          "Włącz, wyłącz lub usuń wiele zaplanowanych zadań jednocześnie.",
      },
      es: {
        title: "Cambiar varias tareas cron",
        description:
          "Activa, desactiva o elimina varias tareas programadas a la vez.",
      },
      fr: {
        title: "Modifier plusieurs tâches cron",
        description:
          "Activez, désactivez ou supprimez plusieurs tâches planifiées à la fois.",
      },
      it: {
        title: "Modifica più attività cron",
        description:
          "Attiva, disattiva o elimina più attività pianificate insieme.",
      },
      sk: {
        title: "Upraviť viac úloh cron naraz",
        description:
          "Aktivujte, deaktivujte alebo odstráňte viac naplánovaných úloh súčasne.",
      },
      hi: {
        title: "कई क्रॉन टास्क बदलें",
        description: "कई तय काम एक साथ चालू करें, बंद करें या हटाएँ।",
      },
      pt: {
        title: "Alterar várias tarefas cron",
        description:
          "Ative, desative ou exclua várias tarefas agendadas de uma vez.",
      },
      id: {
        title: "Ubah beberapa tugas cron",
        description:
          "Aktifkan, nonaktifkan, atau hapus beberapa tugas terjadwal sekaligus.",
      },
    },
    "cron-stats": {
      en: {
        title: "Cron run health",
        description: "Check failed, overdue, and stalled cron runs.",
      },
      de: {
        title: "Status der Cron-Läufe",
        description:
          "Prüfe fehlgeschlagene, überfällige und hängende Cron-Läufe.",
      },
      pl: {
        title: "Stan uruchomień cron",
        description:
          "Sprawdź nieudane, opóźnione i zawieszone uruchomienia crona.",
      },
      es: {
        title: "Estado de las ejecuciones de cron",
        description: "Revisa las ejecuciones fallidas, atrasadas o bloqueadas.",
      },
      fr: {
        title: "État des exécutions cron",
        description: "Repérez les exécutions en échec, en retard ou bloquées.",
      },
      it: {
        title: "Stato delle esecuzioni cron",
        description:
          "Controlla le esecuzioni non riuscite, in ritardo o bloccate.",
      },
      sk: {
        title: "Stav behov cronu",
        description: "Skontrolujte neúspešné, oneskorené a zaseknuté behy.",
      },
      hi: {
        title: "Cron रन की स्थिति",
        description: "फ़ेल, अटके और देरी से चल रहे Cron रन देखें।",
      },
      pt: {
        title: "Status das execuções do cron",
        description:
          "Confira as execuções que falharam, atrasaram ou travaram.",
      },
      id: {
        title: "Status eksekusi cron",
        description: "Periksa eksekusi cron yang gagal, terlambat, atau macet.",
      },
    },
    "cron-queue": {
      en: {
        title: "Cron queue",
        description: "See which scheduled tasks run next.",
      },
      de: {
        title: "Aufgaben-Warteschlange",
        description:
          "Sieh nach, welche geplanten Aufgaben als Nächstes laufen.",
      },
      pl: {
        title: "Kolejka zadań cron",
        description:
          "Sprawdź, które zaplanowane zadania uruchomią się jako następne.",
      },
      es: {
        title: "Cola de tareas cron",
        description:
          "Consulta qué tareas programadas se ejecutarán a continuación.",
      },
      fr: {
        title: "File d’attente cron",
        description: "Consultez les prochaines tâches planifiées.",
      },
      it: {
        title: "Coda delle attività cron",
        description: "Vedi quali attività pianificate partiranno per prime.",
      },
      sk: {
        title: "Front úloh cronu",
        description:
          "Pozrite si, ktoré naplánované úlohy sa spustia ako ďalšie.",
      },
      hi: {
        title: "Cron टास्क की कतार",
        description: "देखें कि अगला शेड्यूल किया हुआ टास्क कौन-सा है।",
      },
      pt: {
        title: "Fila de tarefas do cron",
        description: "Veja quais tarefas agendadas vão rodar em seguida.",
      },
      id: {
        title: "Antrean tugas cron",
        description: "Lihat tugas terjadwal yang akan berjalan berikutnya.",
      },
    },
    "cron-history": {
      en: {
        title: "Cron run history",
        description: "Review earlier scheduled runs and their outcomes.",
      },
      de: {
        title: "Aufgabenverlauf",
        description:
          "Sieh nach, wann geplante Aufgaben liefen und wie sie endeten.",
      },
      pl: {
        title: "Historia uruchomień cron",
        description:
          "Sprawdź wyniki poprzednich uruchomień zaplanowanych zadań.",
      },
      es: {
        title: "Historial de ejecuciones de cron",
        description:
          "Revisa cuándo se ejecutaron las tareas y cuál fue el resultado.",
      },
      fr: {
        title: "Historique des exécutions cron",
        description: "Consultez les précédentes exécutions et leurs résultats.",
      },
      it: {
        title: "Storico delle esecuzioni cron",
        description: "Rivedi quando sono partite le attività e com’è andata.",
      },
      sk: {
        title: "História behov cronu",
        description: "Pozrite si minulé behy plánovaných úloh a ich výsledky.",
      },
      hi: {
        title: "Cron रन का इतिहास",
        description: "पहले चले शेड्यूल किए गए टास्क और उनके नतीजे देखें।",
      },
      pt: {
        title: "Histórico de execuções do cron",
        description:
          "Confira quando as tarefas agendadas rodaram e o resultado de cada execução.",
      },
      id: {
        title: "Riwayat eksekusi cron",
        description:
          "Lihat waktu eksekusi tugas terjadwal sebelumnya beserta hasilnya.",
      },
    },
    "task-list": {
      en: {
        title: "Scheduled jobs",
        description:
          "Review scheduled jobs, their next runs and current status.",
      },
      de: {
        title: "Geplante Aufgaben",
        description:
          "Zeitgesteuerte Aufgaben, nächste Ausführungen und Status prüfen.",
      },
      pl: {
        title: "Zaplanowane zadania",
        description:
          "Sprawdź zadania cykliczne, terminy uruchomień i ich status.",
      },
      es: {
        title: "Tareas programadas",
        description:
          "Consulta las tareas programadas, su próxima ejecución y su estado.",
      },
      fr: {
        title: "Tâches planifiées",
        description:
          "Consultez les tâches planifiées, leur prochaine exécution et leur état.",
      },
      it: {
        title: "Attività pianificate",
        description:
          "Controlla le attività pianificate, le prossime esecuzioni e il loro stato.",
      },
      sk: {
        title: "Naplánované úlohy",
        description:
          "Skontrolujte naplánované úlohy, najbližšie spustenia a ich stav.",
      },
      hi: {
        title: "शेड्यूल किए गए काम",
        description: "देखें कि तय समय वाले काम कब चलेंगे और उनकी स्थिति क्या है।",
      },
      pt: {
        title: "Tarefas agendadas",
        description:
          "Confira as tarefas agendadas, as próximas execuções e o status de cada uma.",
      },
      id: {
        title: "Tugas terjadwal",
        description:
          "Lihat tugas terjadwal, waktu eksekusi berikutnya, dan statusnya.",
      },
    },
  },
  searchTerms: {
    "task-list": {
      en: [
        "cron tasks",
        "scheduled jobs",
        "scheduled tasks",
        "cron jobs",
        "task scheduler",
      ],
      de: [
        "cron aufgaben",
        "cron jobs",
        "geplante aufgaben",
        "geplante jobs",
        "zeitgesteuerte aufgaben",
      ],
      pl: ["zadania cron", "zadania cykliczne", "harmonogram zadań"],
      es: ["tareas programadas", "tareas cron", "trabajos cron"],
      fr: ["tâches cron", "tâches planifiées", "tâches programmées"],
      it: ["attività pianificate", "attività cron", "processi pianificati"],
      sk: ["úlohy cron", "naplánované úlohy", "plánovač úloh"],
      hi: ["क्रॉन टास्क", "क्रॉन जॉब", "शेड्यूल किए गए काम"],
      pt: ["tarefas agendadas", "tarefas cron", "rotinas agendadas"],
      id: ["tugas terjadwal", "tugas cron", "pekerjaan cron"],
    },
  },
  key: "automation",
  mergeInto: "serviceHealth",
  job: "operations",
  space: "automation",
  label: {
    "en-US": "Scheduled work",
    "de-DE": "Geplante Aufgaben",
    "pl-PL": "Zaplanowane zadania",
    "fr-FR": "Tâches planifiées",
    "it-IT": "Attività pianificate",
    "es-ES": "Tareas programadas",
    "sk-SK": "Naplánované úlohy",
    "hi-IN": "शेड्यूल किया काम",
    "pt-BR": "Tarefas agendadas",
    "id-ID": "Tugas terjadwal",
    "en-GLOBAL": "Scheduled work",
  },
  description: {
    "en-US": "Inspect scheduled jobs, task runs and failures.",
    "de-DE": "Prüfen Sie geplante Aufgaben, Ausführungen und Fehler.",
    "pl-PL": "Sprawdź harmonogram zadań, wykonania i błędy.",
    "fr-FR": "Consultez les tâches planifiées, leur exécution et les échecs.",
    "it-IT": "Verifichi le attività pianificate, le esecuzioni e gli errori.",
    "es-ES": "Revise las tareas programadas, las ejecuciones y los fallos.",
    "sk-SK": "Skontrolujte naplánované úlohy, ich priebeh a zlyhania.",
    "hi-IN": "शेड्यूल किए जॉब, टास्क रन और फ़ेलियर जाँचें।",
    "pt-BR":
      "Confira a agenda das tarefas, o histórico de execução e as falhas.",
    "id-ID": "Periksa jadwal tugas, riwayat eksekusi, dan kegagalan.",
    "en-GLOBAL": "Inspect scheduled jobs, task runs and failures.",
  },
  group: "system",
  icon: "calendar",
  order: 2,
  adminPathPrefixes: ["vibe/tasks"],
  landing: {
    destinations: ["task-list", "cron-stats", "cron-queue", "cron-history"],
    destinationDescriptions: {
      "task-list": {
        "en-US": "Check task status and upcoming runs.",
        "en-GLOBAL": "Check task status and upcoming runs.",
        "de-DE": "Aufgabenstatus und nächste Ausführungen prüfen.",
        "pl-PL": "Sprawdź stan zadań i terminy kolejnych uruchomień.",
        "fr-FR": "Vérifiez l’état des tâches et les prochaines exécutions.",
        "it-IT": "Controlli lo stato delle attività e le prossime esecuzioni.",
        "es-ES":
          "Compruebe el estado de las tareas y sus próximas ejecuciones.",
        "sk-SK": "Skontrolujte stav úloh a ich najbližšie spustenia.",
        "hi-IN": "टास्क स्टेटस और आने वाले रन जाँचें।",
        "pt-BR": "Confira o status das tarefas e quando cada uma vai rodar.",
        "id-ID": "Periksa status tugas dan jadwal berikutnya.",
      },
      "cron-stats": {
        "en-US": "Failing, stuck and overdue tasks with success rates.",
        "en-GLOBAL": "Failing, stuck and overdue tasks with success rates.",
        "de-DE":
          "Fehlschlagende, hängende und überfällige Aufgaben mit Erfolgsquote.",
        "pl-PL":
          "Zadania z błędami, zawieszone i zaległe wraz ze skutecznością.",
        "fr-FR":
          "Tâches en échec, bloquées ou en retard, avec taux de réussite.",
        "it-IT":
          "Attività fallite, bloccate o in ritardo, con tasso di successo.",
        "es-ES": "Tareas fallidas, bloqueadas o atrasadas, con tasa de éxito.",
        "sk-SK": "Zlyhané, zaseknuté a oneskorené úlohy s mierou úspešnosti.",
        "hi-IN": "फ़ेल, अटके और लेट टास्क, सफलता दर के साथ।",
        "pt-BR":
          "Veja as tarefas que falharam, travaram ou atrasaram e a taxa de sucesso.",
        "id-ID":
          "Lihat tugas yang gagal, macet, atau terlambat beserta tingkat keberhasilannya.",
      },
      "cron-queue": {
        "en-US": "What runs next, in order of start time.",
        "en-GLOBAL": "What runs next, in order of start time.",
        "de-DE": "Was als Nächstes läuft, nach Startzeit sortiert.",
        "pl-PL": "Co uruchomi się następne, według godziny startu.",
        "fr-FR": "Ce qui s’exécute ensuite, par heure de départ.",
        "it-IT": "Cosa parte dopo, in ordine di avvio.",
        "es-ES": "Lo que se ejecuta a continuación, por hora de inicio.",
        "sk-SK": "Čo sa spustí ďalej, podľa času spustenia.",
        "hi-IN": "आगे क्या चलेगा, शुरू होने के समय के क्रम में।",
        "pt-BR": "Veja quais tarefas vão rodar, por ordem de início.",
        "id-ID": "Lihat antrean tugas sesuai urutan waktu mulai.",
      },
      "cron-history": {
        "en-US": "Past runs with result, duration and errors.",
        "en-GLOBAL": "Past runs with result, duration and errors.",
        "de-DE": "Frühere Läufe mit Ergebnis, Dauer und Fehlern.",
        "pl-PL": "Wcześniejsze uruchomienia z wynikiem, czasem i błędami.",
        "fr-FR": "Exécutions passées avec résultat, durée et erreurs.",
        "it-IT": "Esecuzioni passate con esito, durata ed errori.",
        "es-ES": "Ejecuciones anteriores con resultado, duración y errores.",
        "sk-SK": "Minulé spustenia s výsledkom, trvaním a chybami.",
        "hi-IN": "पिछले रन, नतीजे, अवधि और एरर के साथ।",
        "pt-BR": "Histórico de execuções com resultado, duração e erros.",
        "id-ID": "Riwayat eksekusi beserta hasil, durasi, dan galat.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "task-list",
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
};
