import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agen",
  tags: {
    policy: "Kebijakan Penggunaan",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Bebas hari ini (sampai tengah malam)",
    "burn-until-reset": "Gunakan sampai reset",
    pause: "Jeda sumber",
    clear: "Hapus pengecualian",
    none: "Tidak ada",
  },
  reasons: {
    eligible: "Memenuhi syarat",
    paused: "Dijeda",
    unknown: "Kuota tidak diketahui",
    exhausted: "Habis",
    reserve: "Cadangan pemilik",
    pace: "Melebihi laju",
    source_weekly_budget: "Anggaran mingguan sumber tercapai",
    source_run_budget: "Batas nilai per eksekusi terlampaui",
    grant_required: "Izin pengguna diperlukan",
    grant_denied: "Izin pengguna dinonaktifkan",
    grant_weekly_budget: "Anggaran mingguan pengguna tercapai",
    raw_host_tools_forbidden: "Alat host hanya untuk pemilik",
  },
  windows: {
    weekly: "Mingguan",
    fiveHour: "Lima jam",
  },
  settings: {
    get: {
      title: "Kebijakan Penggunaan Sumber",
      titleShort: "Kebijakan Penggunaan",
      description:
        "Lihat pengaturan laju kuota per sumber, cadangan pemilik, pengecualian aktif, anggaran moneter, dan izin pengguna.",
      success: {
        title: "Kebijakan dimuat",
        description: "Kebijakan laju sumber dan izin pengguna dimuat.",
      },
      fields: {
        refresh: {
          label: "Segarkan kuota penyedia",
          description:
            "Minta pembacaan terbaru dari Codex dan Antigravity sebelum evaluasi.",
        },
        policies: { label: "Kebijakan sumber" },
        grants: { label: "Izin sumber pengguna" },
        recommend: { label: "Sumber otonom disarankan" },
        recommendOwnerInteractive: { label: "Sumber pemilik disarankan" },
        evaluatedAt: { label: "Dievaluasi pada" },
      },
      widget: {
        back: "Kembali",
        refreshButton: "Segarkan",
        editPolicy: "Ubah Kebijakan",
        setOverride: "Pengecualian",
        manageGrants: "Izin Pengguna",
        configuredSources: "Sumber terkonfigurasi",
        activeOverrides: "Pengecualian aktif",
        grantedUsers: "Izin aktif",
        recommendedLabel: "Rekomendasi otonom",
        ownerRecommendedLabel: "Rekomendasi pemilik",
        unavailable: "Tidak tersedia",
        usedTargetSummary: "{{used}}% terpakai / target {{target}}%",
        usedNoTargetSummary: "{{used}}% terpakai",
        ceilingSummary: "Batas otonom {{ceiling}}%",
        reserveValue: "{{percent}}% cadangan",
        resetDayReserveValue: "{{percent}}% cadangan hari reset",
        burnHoursValue: "{{hours}}j akhir jendela",
        overrideActive: "{{mode}} sampai {{expiresAt}}",
        overrideNone: "Tidak ada pengecualian aktif",
        budgetsSummary: "Mingguan {{weekly}} · Per eksekusi {{perRun}}",
        noLimit: "Tanpa batas",
        hostToolsNotice:
          "Izin pengguna hanya mengizinkan akses model dan tidak pernah membuka alat host atau opsi repositori.",
        emptyGrants: "Belum ada izin sumber pengguna.",
        grantAllowed: "Diizinkan",
        grantDenied: "Ditolak",
        grantBudget: "Batas nilai mingguan: {{budget}}",
        noGrantsYet:
          "Hanya pemilik instans yang dapat menggunakan langganan sampai izin ditambahkan.",
        pausedLabel: "Dijeda",
        enabledLabel: "Pengaturan laju aktif",
        disabledLabel: "Pengaturan laju nonaktif",
        timezoneLabel: "Zona waktu",
        resetsAtLabel: "Reset pada",
        statusLabel: "Status",
        reserveLabel: "Cadangan efektif",
        overrideLabel: "Pengecualian aktif",
        budgetsLabel: "Anggaran",
      },
    },
    put: {
      title: "Perbarui Kebijakan Sumber",
      titleShort: "Ubah Kebijakan",
      description:
        "Konfigurasikan laju, cadangan pemilik, cadangan hari reset, jam akhir jendela, zona waktu, dan anggaran USD opsional.",
      success: {
        title: "Kebijakan disimpan",
        description: "Kebijakan laju dan anggaran sumber diperbarui.",
      },
      submit: "Simpan Kebijakan",
      fields: {
        source: {
          label: "Sumber",
          description:
            "Pengenal sumber (mis. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Pengaturan Laju Aktif",
          description:
            "Atur penggunaan otonom secara merata pada jendela mingguan dan lima jam.",
        },
        reservePercent: {
          label: "Cadangan Pemilik (%)",
          description:
            "Persentase yang disisakan untuk permintaan interaktif langsung pemilik (1-100).",
        },
        resetDayReservePercent: {
          label: "Cadangan Hari Reset (%)",
          description:
            "Persentase cadangan lebih rendah opsional setelah tengah malam lokal pada hari reset mingguan.",
        },
        burnHours: {
          label: "Jam Akhir Jendela",
          description:
            "Jam sebelum reset mingguan saat laju linear dilonggarkan hingga batas cadangan (0-168).",
        },
        timezone: {
          label: "Zona Waktu Pemilik",
          description:
            "Zona waktu IANA untuk kedaluwarsa tengah malam lokal dan hari reset (mis. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Nilai Maks Per Eksekusi (USD)",
          description:
            "Batas opsional untuk nilai tiap eksekusi berdasarkan harga standar dalam dolar AS.",
        },
        weeklyBudgetUsd: {
          label: "Anggaran Nilai Mingguan (USD)",
          description: "Anggaran mingguan opsional dalam USD untuk sumber ini.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Atur Pengecualian Sumber",
      titleShort: "Pengecualian Sumber",
      description:
        "Timpa sementara laju sumber dengan free-today, burn-until-reset, pause, atau hapus pengecualian aktif.",
      success: {
        title: "Pengecualian diperbarui",
        description: "Pengecualian laju sumber diperbarui.",
      },
      submit: "Terapkan Pengecualian",
      cleared: "Pengecualian dihapus untuk {{source}}.",
      applied:
        "Pengecualian {{mode}} aktif untuk {{source}} sampai {{expiresAt}}.",
      fields: {
        source: {
          label: "Sumber",
          description: "Sumber yang akan diatur pengecualiannya.",
        },
        mode: {
          label: "Mode Pengecualian",
          description:
            "free-today berakhir tengah malam lokal atau reset; burn-until-reset saat reset mingguan; pause memblokir semua; clear menghapus.",
        },
        override: { label: "Pengecualian aktif" },
        timezone: { label: "Zona waktu" },
      },
      errors: {
        burnRequiresReset:
          "Tidak dapat mengatur burn-until-reset untuk {{source}}: tidak ada waktu reset mingguan mendatang. Segarkan penggunaan terlebih dahulu.",
      },
    },
  },
  grants: {
    get: {
      title: "Izin Sumber Pengguna",
      titleShort: "Izin Pengguna",
      description:
        "Daftar izin akses sumber per pengguna dan anggaran mingguan opsional.",
      success: {
        title: "Izin dimuat",
        description: "Izin sumber pengguna dimuat.",
      },
      fields: {
        userId: {
          label: "ID Pengguna",
          description: "Filter UUID pengguna opsional.",
        },
        source: {
          label: "Sumber",
          description: "Filter sumber opsional.",
        },
        grants: { label: "Izin" },
      },
      widget: {
        back: "Kembali",
        addGrant: "Atur Izin",
        revoke: "Cabut",
        empty: "Tidak ada izin pengguna yang cocok.",
        hostToolsNotice:
          "Izin hanya berlaku untuk akses model; alat host dan opsi repositori tetap khusus pemilik.",
      },
    },
    put: {
      title: "Atur Izin Sumber Pengguna",
      titleShort: "Atur Izin",
      description:
        "Berikan atau tolak akses pengguna ke sumber dengan anggaran mingguan USD opsional. Tidak pernah membuka alat host.",
      success: {
        title: "Izin disimpan",
        description: "Izin sumber pengguna disimpan.",
      },
      submit: "Simpan Izin",
      fields: {
        userId: {
          label: "ID Pengguna",
          description: "UUID pengguna lokal.",
        },
        source: {
          label: "Sumber",
          description: "Pengenal sumber (mis. claude-code atau codex).",
        },
        allowed: {
          label: "Diizinkan",
          description: "Izinkan atau tolak akses pengguna ini ke sumber.",
        },
        weeklyValueBudgetUsd: {
          label: "Anggaran Nilai Mingguan (USD)",
          description:
            "Anggaran mingguan opsional dalam USD untuk pengguna ini pada sumber ini.",
        },
      },
      errors: {
        userNotFound: "Pengguna {{userId}} tidak ditemukan.",
      },
    },
    delete: {
      title: "Hapus Izin Sumber Pengguna",
      titleShort: "Hapus Izin",
      description: "Hapus izin sumber pengguna.",
      success: {
        title: "Izin dihapus",
        description: "Izin sumber pengguna dihapus.",
      },
      submit: "Hapus Izin",
      fields: {
        userId: {
          label: "ID Pengguna",
          description: "UUID pengguna.",
        },
        source: {
          label: "Sumber",
          description: "Pengenal sumber.",
        },
        deleted: { label: "Dihapus" },
      },
    },
  },
  errors: {
    unknownSource:
      "Sumber tidak dikenal '{{source}}'. Sumber yang valid: {{validSources}}.",
    policyUnavailable:
      "Aturan penggunaan sumber ini belum bisa dibaca. Coba lagi saat aturannya tersedia.",
    validation: {
      title: "Kesalahan Validasi",
      description: "Periksa sumber, nilai laju, zona waktu, atau input izin.",
    },
    unauthorized: {
      title: "Tidak Sah",
      description: "Masuk sebagai pemilik instans untuk mengelola kebijakan.",
    },
    forbidden: {
      title: "Dilarang",
      description:
        "Hanya pemilik instans yang dapat melihat atau mengubah kebijakan penggunaan.",
    },
    notFound: {
      title: "Tidak Ditemukan",
      description: "Pengguna atau catatan kebijakan tidak ditemukan.",
    },
    internal: {
      title: "Kesalahan Kebijakan",
      description: "Gagal membaca atau menyimpan kebijakan penggunaan.",
    },
    network: {
      title: "Kesalahan Jaringan",
      description: "Tidak dapat menghubungi server.",
    },
    unknown: {
      title: "Kesalahan Tidak Diketahui",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsaved: {
      title: "Perubahan Belum Disimpan",
      description: "Konflik perubahan belum disimpan terdeteksi.",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi pembaruan yang saling bertentangan.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) dijeda oleh pengecualian sampai {{overrideExpiry}}. {{details}}",
      exhausted:
        "Kuota {{window}} {{model}} ({{source}}) habis ({{used}}% terpakai, reset {{resetsAt}}). {{details}}",
      reserve:
        "Kuota {{window}} {{model}} ({{source}}) mencapai cadangan pemilik ({{used}}% terpakai, {{reserve}}% cadangan, target {{target}}, reset {{resetsAt}}). Permintaan interaktif langsung pemilik tetap dapat memakai cadangan. {{details}}",
      pace: "Kuota {{window}} {{model}} ({{source}}) melebihi laju target ({{used}}% terpakai vs {{target}}, {{reserve}}% cadangan, reset {{resetsAt}}). Proses otomatis bisa dimulai lagi mulai {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) tidak memiliki snapshot reset kuota terkini untuk pengaturan laju otonom ({{reserve}}% cadangan). Segarkan penggunaan atau jalankan secara interaktif sebagai pemilik. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) tidak punya pengukuran kuota terkini untuk pengaturan laju otonom ({{reserve}}% cadangan): pemeriksaan kuota langsung gagal dengan {{error}}. Jalankan secara interaktif sebagai pemilik atau perbaiki CLI-nya. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) mencapai anggaran mingguannya ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) melampaui batas per eksekusi ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) memerlukan izin sumber eksplisit dari pemilik untuk akun Anda.",
      grantDenied:
        "Akses akun Anda ke {{model}} ({{source}}) dinonaktifkan oleh kebijakan pemilik.",
      grantWeeklyBudget:
        "Anggaran nilai mingguan Anda untuk {{model}} ({{source}}) telah tercapai ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) tidak dapat membuka alat host untuk akun non-pemilik.",
      overrideDetail: "Pengecualian aktif: {{mode}} sampai {{expiresAt}}.",
      noOverrideDetail: "Pengecualian aktif: tidak ada.",
      unavailable: "tidak tersedia",
    },
    noEligibleRoute: {
      header:
        "Tidak ada langganan natif terpasang yang memenuhi syarat saat ini: {{summary}}",
      notInstalled: "{{source}}: CLI tidak terpasang",
      candidateDetail:
        "{{source}}: {{reason}} (terpakai {{used}}, target {{target}}, cadangan {{reserve}}%, pengecualian {{override}})",
    },
  },
};
