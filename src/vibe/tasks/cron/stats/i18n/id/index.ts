import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Manajemen tugas",

  errors: {
    fetchCronTaskStats: "Gagal memuat kesehatan tugas: {{error}}",
  },

  enums: {
    taskHealth: {
      stuck: "Macet",
      failing: "Gagal",
      overdue: "Terlambat",
      flaky: "Tidak stabil",
      recovering: "Pulih",
      lowData: "Data minim",
      running: "Berjalan",
      neverRan: "Belum pernah jalan",
      healthy: "Sehat",
      disabled: "Nonaktif",
    },
    healthFilter: {
      withFailures: "Tugas yang gagal pada periode ini",
      all: "Semua status",
      attention: "Perlu perhatian",
    },
  },

  get: {
    title: "Kesehatan tugas",
    titleShort: "Kesehatan tugas",
    description:
      "Ringkasan kesehatan cron: tugas gagal, macet, terlambat, nonaktif, dan belum pernah jalan, beserta jumlah eksekusi, tingkat keberhasilan, dan durasi dari waktu ke waktu. Klik tugas untuk melihat riwayat eksekusinya.",
    tag: "Kesehatan cron",
    fields: {
      taskId: {
        title: "Tugas",
        description: "Batasi laporan ke satu ID tugas",
      },
      health: {
        title: "Status",
        description:
          "Tampilkan hanya tugas dengan status ini di tabel tugas (daftar perlu perhatian selalu menampilkan semua tugas yang gagal, macet, tidak stabil, dan terlambat)",
      },
      includeDisabled: {
        title: "Sertakan tugas nonaktif",
        description:
          "Hitung eksekusi tugas nonaktif dalam metrik dan grafik periode. Nonaktif secara bawaan: kegagalan lama dari tugas yang dimatikan bukan cerminan kondisi hari ini.",
      },
      days: {
        title: "Tampilkan tabel per hari",
        description:
          "Cetak rincian per hari di bawah tiap grafik (CLI). Nonaktif secara bawaan karena sparkline sudah menampilkan trennya.",
      },
      includeParked: {
        title: "Tampilkan tugas terparkir",
        description:
          "Sertakan tugas sekali jalan yang sudah selesai dan tugas nonaktif yang belum pernah berjalan. Disembunyikan secara bawaan.",
      },
    },
    response: {
      generatedAt: { title: "Per waktu" },
      window: { title: "Periode" },
      summary: { title: "Status tugas saat ini" },
      kpis: { title: "Metrik eksekusi periode ini" },
      runsTrend: { title: "Eksekusi dari waktu ke waktu" },
      successTrend: { title: "Tingkat keberhasilan dari waktu ke waktu" },
      durationTrend: { title: "Durasi dari waktu ke waktu" },
      attention: { title: "Perlu perhatian" },
      tasks: { title: "Tugas" },
      recentRuns: { title: "Eksekusi terakhir" },
      inFlight: { title: "Sedang berjalan" },
      watchdog: { title: "Kesehatan watchdog" },
      failuresByTask: { title: "Eksekusi gagal per tugas" },
      tasksWithFailures: { title: "Tugas dengan kegagalan" },
      disabledIncluded: { title: "Tugas nonaktif disertakan" },
      taskOptions: { title: "Opsi tugas" },
    },
    errors: {
      server: {
        title: "Kesalahan server",
        description: "Kesehatan tugas tidak dapat dimuat",
      },
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa nilai periode dan filter",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat kesehatan tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat kesehatan tugas",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada tugas yang cocok dengan ID ini",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan berbenturan dengan kondisi saat ini",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Data kesehatan tugas tidak dapat dijangkau",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan saat memuat kesehatan tugas",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau batalkan perubahan Anda terlebih dulu",
      },
    },
    success: {
      title: "Kesehatan tugas dimuat",
      description: "Laporan kesehatan tugas siap",
    },
  },

  widget: {
    stabilityPeriod: "Stabilitas dihitung dari rentang tanggal yang dipilih.",
    watchdogBanner:
      "Watchdog tugas sendiri berstatus {{state}}. Status macet dan terlambat bisa jadi usang sampai watchdog berjalan normal lagi.",
    inFlight: {
      title: "Sedang berjalan",
      line: "Dimulai {{age}} lalu · macet setelah {{limit}} (timeout {{timeout}} + tenggang)",
      stuck: "melewati batas watchdog",
      run: "eksekusi",
      noRun: "tidak ada baris eksekusi tercatat",
    },
    title: "Kesehatan tugas",
    viewTasks: "Tugas",
    viewHistory: "Riwayat eksekusi",
    refresh: "Muat ulang",
    now: "Saat ini",
    inPeriod: "Pada periode ini",
    allHealthy: "Semua {{count}} tugas aktif dalam kondisi sehat",
    tile: {
      failing: "Gagal",
      failingHint: "Aktif, eksekusi terakhir gagal",
      stuck: "Macet",
      stuckHint: "Berjalan melewati batas waktu",
      overdue: "Terlambat",
      overdueHint: "Melewatkan jadwal eksekusi",
      flaky: "Tidak stabil",
      flakyHint: "Keberhasilan di bawah 80% pada periode ini",
      flakyRecovering: "{{count}} lainnya sedang pulih",
      neverRan: "Belum pernah jalan",
      neverRanHint: "Aktif, belum pernah dimulai",
      disabled: "Nonaktif",
      disabledHint: "Dimatikan, bukan rusak",
      disabledOrphans: "{{count}} punya eksekusi yatim",
      parked: "Terparkir",
      parkedHint: "Sekali jalan & nonaktif belum jalan, disembunyikan",
      parkedShownHint: "Sekali jalan & nonaktif belum jalan, ditampilkan",
      lowData: "Data minim",
      lowDataHint: "Ada kegagalan, di bawah 3 eksekusi selesai",
      timedOutExcluded: "Tidak termasuk {{count}} eksekusi timeout",
      healthy: "Tugas tanpa masalah",
      healthyHint: "dari {{total}} yang aktif",
      runs: "Eksekusi",
      failedRuns: "Eksekusi gagal",
      successRate: "Tingkat keberhasilan (eksekusi)",
      successRateHint: "Berhasil dari eksekusi selesai",
      tasksWithFailures: "Tugas dengan kegagalan",
      tasksWithFailuresHint: "dari {{total}} tugas yang berjalan",
      completedOnly: "Hanya eksekusi selesai",
      noCompleted: "Belum ada eksekusi selesai",
      recovering: "Pulih",
      recoveringHint: "Normal lagi, 3 eksekusi terakhir berhasil",
      stuckDisabled: "{{count}} pada tugas nonaktif",
      p50Duration: "Durasi median",
      p95Duration: "Durasi p95",
    },
    attention: {
      title: "Tugas yang perlu perhatian",
      subtitle: "Tugas yang perlu diperiksa",
      empty:
        "Tidak ada tugas yang gagal, macet, terlambat, tidak stabil, atau sedang pulih.",
      lastError: "Kesalahan terakhir",
      noError: "Tidak ada pesan kesalahan tercatat",
      failedAgo: "{{status}} {{age}} lalu",
      runningFor:
        "Berjalan selama {{age}} · macet setelah {{limit}} (timeout {{timeout}} + tenggang)",
      missed: "Jatuh tempo {{due}} lalu, eksekusi terakhir {{last}}",
      lastNever: "belum pernah",
      lastAgo: "{{age}} lalu",
      streak: "{{count}} kegagalan beruntun (sepanjang waktu)",
      failuresInPeriod: "{{count}} eksekusi gagal pada periode ini",
      flakyDetail:
        "Keberhasilan {{rate}} dari {{runs}} eksekusi selesai pada periode ini",
      recoveringDetail:
        "{{count}} eksekusi terakhir berhasil · keberhasilan {{rate}} dari {{runs}} eksekusi selesai pada periode ini",
      neverCompleted: "belum pernah selesai satu kali pun",
      disabledToo: "nonaktif",
      openFailures: "Eksekusi gagal",
      openRuns: "Semua eksekusi",
      openRunning: "Eksekusi berjalan",
      orphaned: "eksekusi yatim, tugas nonaktif",
    },
    chart: {
      showTrends: "Tampilkan tren",
      hideTrends: "Sembunyikan tren",
      runs: "Eksekusi",
      runsSubtitle: "Klik batang untuk melihat eksekusi periode tersebut",
      completed: "Selesai",
      failed: "Gagal",
      other: "Lainnya",
      successRate: "Tingkat keberhasilan",
      successRateSubtitle:
        "Berhasil dari eksekusi selesai. Hari tanpa eksekusi tetap kosong.",
      duration: "Durasi",
      durationSubtitle:
        "Median dan p95 dari eksekusi selesai. Hari tanpa eksekusi tetap kosong.",
      durationSplitSubtitle:
        "Hanya eksekusi selesai. Hari tanpa eksekusi tetap kosong.",
      byTask: "Eksekusi gagal per tugas",
      byTaskSubtitle: "5 tugas teratas, sisanya digabung",
      otherTasks: "Tugas lainnya",
      p50: "Median",
      p95: "p95",
    },
    table: {
      title: "Per tugas",
      subtitle:
        "Paling mendesak di atas. Klik tugas untuk melihat riwayat eksekusinya.",
      dimension: "Tugas",
      runs: "Eksekusi",
      failures: "Gagal",
      successRate: "Berhasil",
      p50: "Median",
      lastRun: "Terakhir jalan",
      p95: "p95",
      trendCol: "Tren keberhasilan",
      state: "Status",
      nextRun: "Jadwal berikutnya",
      orphaned: "eksekusi yatim, dimulai {{age}} lalu",
      oneOff: "sekali jalan",
      last: "Terakhir {{status}} {{age}} lalu",
      lastNever: "Belum pernah jalan",
      next: "berikutnya dalam {{age}}",
      nextNone: "tidak ada jadwal berikutnya",
      runningTooLong: "berjalan terlalu lama",
      skippedHint: "dilewati: kredit tidak cukup",
      failedCount: "{{count}} gagal",
      lastLine: "Terakhir jalan: {{last}} · {{next}}",
      blocked: "terhalang eksekusi yang sedang berjalan",
      trend: "berhasil",
      nextNow: "jatuh tempo sekarang",
      empty: "Tidak ada tugas dalam status ini.",
    },
    filter: {
      showParked: "Tampilkan tugas terparkir",
      hideParked: "Sembunyikan tugas terparkir",
      task: "Tugas",
      state: "Status",
      allTasks: "Semua tugas",
      includeDisabled: "Sertakan yang nonaktif",
      scopeEnabled: "Hanya tugas aktif",
      scopeAll: "Tugas nonaktif disertakan",
    },
    cli: {
      states: "Tugas menurut status",
      state: "Status",
      runId: "eksekusi",
      trendHeader: "PERIODE | SELESAI | BERHASIL | MEDIAN | P95",
      attention: "PERLU PERHATIAN",
      noAttention: "Perlu perhatian: tidak ada",
      daysHint: "Tabel per hari: --days=true",
      drillRunning:
        "Buka eksekusi berjalan: vibe cron-history --taskId={{id}} --status=status.running",
      byDay: "per hari",
      runningOnTime: "Berjalan tepat waktu",
      scope:
        "Metrik periode: hanya tugas aktif. Sertakan yang nonaktif: --includeDisabled=true",
      parkedHidden:
        "{{count}} tugas terparkir disembunyikan (sekali jalan selesai, nonaktif belum jalan). Tampilkan: --includeParked=true",
      recentRuns: "{{count}} eksekusi terakhir",
      noRuns: "Belum ada eksekusi tercatat",
      tasks: "Tugas",
      header:
        "STATUS | TUGAS | EKSEKUSI | GAGAL | BERHASIL | MEDIAN | P95 | TERAKHIR JALAN | BERIKUTNYA",
      drill:
        "Telusuri detail: vibe cron-history --taskId=<id> --status=status.failed,status.error,status.timeout",
    },
    age: {
      justNow: "baru saja",
      seconds: "{{n}}dtk",
      minutes: "{{n}}mnt",
      hours: "{{n}}j",
      days: "{{n}}h",
    },
  },
  figures: {
    pulseExecutions: "Total eksekusi",
    pulseSuccessRate: "Tingkat keberhasilan",
    pulseState: "Status Pulse",
    pulseLastRun: "Pulse terakhir",
    title: "Tugas terjadwal",
    description:
      "Bagaimana tugas terjadwal berjalan, dibandingkan dengan periode sebelumnya.",
    runs: "Eksekusi tugas",
    failedRuns: "Eksekusi tugas yang gagal",
    timedOut: "Eksekusi yang melewati batas waktu",
    successRate: "Eksekusi tugas yang berhasil",
    slowRuns: "95% eksekusi selesai dalam",
    runsOverTime: "Eksekusi tugas dari waktu ke waktu",
    failuresByTask: "Eksekusi gagal menurut tugas",
    enabledOnly: "Hanya tugas yang aktif",
  },
};
