import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  monitorOpsMail: {
    dailyTasksMissed: "Tugas harian yang belum selesai ({{count}})",
    nextStep:
      "Buka log galat dan mulai dari kelompok yang memengaruhi permintaan terbanyak. Cari penyebab yang sama sebelum menutup kelompok.",
    subject:
      "Catatan kesalahan melampaui ambang {{threshold}}: {{count}} belum ditangani",
    summary:
      "{{count}} entri kesalahan yang belum ditangani muncul {{total}} kali.",
    groups: "Kelompok kesalahan paling sering",
    report: "Laporan admin: {{command}}",
    tasksSilent:
      "Server utama sudah {{minutes}} menit tidak memulai tugas terjadwal",
    tasksSilentSince:
      "Server utama terakhir memulai tugas terjadwal pada {{date}} UTC.",
    tasksStandbySince:
      "Server cadangan terakhir memulai tugas terjadwal pada {{date}} UTC.",
    tasksStandbySilent:
      "Server cadangan tidak memulai tugas terjadwal dalam {{minutes}} menit terakhir.",
    recovery: "Jumlah pemulihan melebihi biasanya",
    starting: "Jam UTC mulai {{date}}",
    mean: "{{name}}: {{current}} (rata-rata {{hours}} jam sebelumnya: {{average}})",
    billing: "Penagihan aliran AI oleh penyedia",
    setup: "Penyiapan aliran AI",
    lag: "Keterlambatan event loop server",
    idle: "WebSocket tidak aktif ditutup",
    noConnection: "Koneksi WebSocket klien terputus",
    upstream: "Kesalahan HTTP dari penyedia",
    render: "Kesalahan perenderan di server",
    clientStream: "Aliran klien gagal",
    clientError: "Kesalahan klien tidak tertangani",
    validation: "Validasi formulir mencegah pengiriman",
    submission: "Gagal mengirim formulir",
    checkout: "Pembelian dibatalkan",
    client: "Catatan klien",
    server: "Catatan server",
  },
  ...analyticsTranslations,
  category: "Sistem",

  errors: {
    clearAlone:
      "Penghapusan detail dilakukan terpisah: tanpa status dan catatan, dengan clearDetails bernilai true.",
    clearNeedsFingerprint:
      "Sebutkan setiap grup dengan sidik jarinya. Detail tidak pernah dihapus berdasarkan pesan atau ID log.",
    chooseUpdate: "Pilih status atau tulis catatan serah terima.",
    repositoryInternalError: "Terjadi kesalahan internal",
    fetchErrorLogs: "Gagal mengambil log kesalahan: {{error}}",
    updateErrorLog: "Gagal memperbarui status log kesalahan: {{error}}",
    missingTarget: "Sertakan fingerprint atau ID.",
    idNotUnique:
      "Awalan ID {{id}} cocok dengan {{count}} baris. Gunakan fingerprint atau ID lengkap.",
  },

  statusFilter: {
    all: "Semua",
    active: "Belum selesai",
    resolved: "Terselesaikan",
  },
  levelFilter: {
    all: "Semua tingkat",
    error: "Kesalahan",
    warn: "Peringatan",
  },
  sourceFilter: {
    all: "Semua sumber",
    client: "Browser",
    server: "Server",
  },
  trendSplit: {
    newVsRecurring: "Baru dan berulang",
    level: "Tingkat",
    source: "Sumber",
  },
  sort: {
    windowOccurrences: "Terbanyak pada periode ini",
    lastSeen: "Terakhir muncul",
    firstSeen: "Terbaru",
    totalOccurrences: "Terbanyak sepanjang waktu",
  },

  get: {
    title: "Log kesalahan",
    titleShort: "Log kesalahan",
    description:
      "Lihat jumlah kelas kesalahan yang belum selesai, frekuensi kejadian, sumber tersering, dan pengguna terdampak. Filter menurut periode, status, tingkat, sumber, endpoint, atau teks. Tandai selesai dengan sekali klik.",
    tags: {
      monitoring: "Pemantauan",
    },
    fields: {
      group: {
        label: "Kelompokkan yang serupa",
        description:
          "Satu baris per pesan. Varian di rute berbeda tetap dihitung bersama.",
      },
      status: {
        label: "Status",
        description: "Filter menurut status penyelesaian",
      },
      search: {
        label: "Cari kesalahan",
        description: "Cari berdasarkan pesan, fingerprint, atau ID log",
        placeholder: "Cari berdasarkan pesan, fingerprint, atau ID log",
      },
      errorType: {
        label: "Jenis kesalahan",
        description: "Filter menurut jenis kesalahan",
        placeholder: "Misalnya INTERNAL_ERROR",
      },
      level: {
        label: "Tingkat",
        description: "Kesalahan atau peringatan",
      },
      source: {
        label: "Sumber",
        description: "Muncul di browser (log klien) atau di server",
      },
      endpoint: {
        label: "Endpoint atau rute",
        description:
          "Path endpoint, alias, atau rute halaman yang memuat teks ini",
        placeholder: "Misalnya payment/providers",
      },
      fingerprint: {
        label: "Fingerprint",
        description: "Tampilkan hanya satu kelas kesalahan",
        placeholder: "Fingerprint",
      },
      split: {
        label: "Pengelompokan grafik",
        description: "Cara menumpuk data kejadian pada grafik",
      },
      sort: {
        label: "Urutkan",
        description: "Urutan daftar",
      },
      limit: {
        label: "Batas",
        description: "Jumlah hasil yang dikembalikan",
        placeholder: "50",
      },
      offset: {
        label: "Offset",
        description: "Jumlah hasil yang dilewati",
        placeholder: "0",
      },
    },
    response: {
      logs: {
        title: "Entri log kesalahan",
      },
      totalCount: {
        title: "Jumlah total",
      },
      hasMore: {
        title: "Masih ada hasil",
      },
      unresolvedCount: {
        title: "Jumlah yang belum selesai",
      },
      window: {
        title: "Periode",
      },
      kpis: {
        title: "Angka utama",
      },
      trend: {
        title: "Kejadian dari waktu ke waktu",
      },
      byEndpoint: {
        title: "Per endpoint",
      },
      historySince: {
        title: "Riwayat sejak",
      },
    },
    success: {
      title: "Log berhasil diambil",
      description: "Log kesalahan berhasil diambil",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Log tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil log kesalahan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        titleChanges: "Perubahan belum disimpan",
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },

  patch: {
    title: "Perbarui log kesalahan",
    titleShort: "Perbarui log",
    description:
      "Tandai grup galat selesai, buka kembali, atau simpan catatan serah terima pada grup yang masih terbuka. Bisa juga menghapus detail tersimpan sebuah grup untuk selamanya.",
    tags: {
      monitoring: "Pemantauan",
    },
    fields: {
      clearDetails: {
        label: "Hapus detail tersimpan",
        description:
          "Menghapus metadata, kejadian terakhir, dan stack trace dari sidik jari yang disebutkan. Tidak bisa dibatalkan. Jumlah, waktu, tingkat, status, dan catatan tetap ada.",
      },
      clearMessage: {
        label: "Hapus pesannya juga",
        description:
          "Bersama clearDetails: mengganti pesan dengan sidik jari jika pesan itu sendiri berisi teks pribadi.",
      },
      handoverNote: {
        label: "Catatan serah terima",
        description:
          "Simpan catatan pada galat yang masih terbuka. Biarkan kolom status kosong.",
      },
      resolutionNote: {
        label: "Catatan penyelesaian",
        description:
          "Alasan penyelesaian ini benar: akar masalah, commit perbaikan, bukti. Tampil di baris dan tetap ada jika error muncul lagi.",
        placeholder:
          "mis. Penyebab: percobaan ulang mengabaikan Retry-After. Diperbaiki di 1b0311f52e.",
      },
      similarTo: {
        label: "Pesan sama dengan",
        description:
          "Tandai selesai atau buka kembali semua kelas dengan pesan yang sama seperti fingerprint ini",
      },
      fingerprints: {
        label: "Daftar fingerprint",
        description:
          "Sertakan beberapa fingerprint sekaligus untuk menandai selesai atau membuka kembali (maksimal 200)",
      },
      fingerprint: {
        label: "Fingerprint",
        description:
          "Fingerprint log kesalahan (kolom `fingerprint` dalam daftar). Sertakan nilai ini atau ID.",
        placeholder: "Masukkan fingerprint",
      },
      id: {
        label: "ID log",
        description:
          "ID baris dari daftar (UUID lengkap atau minimal 8 karakter pertamanya). Gunakan sebagai pengganti fingerprint.",
        placeholder: "Misalnya c21bd4c7",
      },
      resolved: {
        label: "Terselesaikan",
        description:
          "Isi true untuk menandai selesai atau false untuk membuka kembali",
      },
    },
    response: {
      detailsCleared: {
        title: "Detail dihapus pada",
      },
      fingerprint: {
        title: "Fingerprint",
      },
      resolved: {
        title: "Terselesaikan",
      },
      affectedRows: {
        title: "Baris terdampak",
      },
    },
    success: {
      title: "Log diperbarui",
      description: "Status log kesalahan berhasil diperbarui",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Log kesalahan tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui log kesalahan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        titleChanges: "Perubahan belum disimpan",
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },

  post: {
    title: "Jalankan pemindaian kesalahan",
    description:
      "Pindai pesan chat dan log backend untuk menemukan pola kesalahan",
    tags: {
      monitoring: "Pemantauan",
    },
    response: {
      errorsFound: "Kesalahan yang ditemukan",
      threadsScanned: "Percakapan yang dipindai",
      scanWindowFrom: "Awal periode pemindaian",
      scanWindowTo: "Akhir periode pemindaian",
      patterns: "Pola kesalahan",
    },
    success: {
      title: "Pemindaian selesai",
      description: "Pemindaian kesalahan berhasil diselesaikan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menjalankan pemindaian kesalahan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },

  errorMonitor: {
    name: "Pemantau kesalahan",
    description: "Memindai pola kesalahan setiap 3 jam",
  },

  widget: {
    subtitle:
      "Kesalahan dan peringatan dikelompokkan menurut kelas. Tandai selesai setelah diperbaiki. Jika muncul lagi, kelas akan dibuka kembali.",
    kpi: {
      unresolvedInScope: "Belum selesai dalam tampilan ini",
      unresolvedAllTimeLink:
        "Semua kelas yang belum selesai, termasuk kesalahan dan peringatan, sepanjang waktu: {{count}}",
      unresolvedMessages: "{{messages}} pesan · {{occurrences}} kejadian",
      unresolvedMatching: "{{count}} yang belum selesai cocok dengan filter",
      unresolved: "Kelas belum selesai (sepanjang waktu)",
      unresolvedHint: "{{occurrences}} kejadian sepanjang waktu",
      unresolvedOutside: "{{count}} tidak muncul pada periode ini",
      occurrences: "Kejadian",
      newClasses: "Kelas baru",
      activeClasses: "Kelas yang muncul",
      affectedUsers: "Pengguna terdampak",
      affectedLeads: "Pengunjung terdampak",
    },
    chart: {
      noEndpoint: "Endpoint tidak tercatat",
      emptyFiltered:
        "Tidak ada kejadian yang cocok dengan filter ini pada periode terpilih.",
      trendTitle: "Kejadian",
      trendSubtitle: "Klik batang grafik untuk mempersempit periode",
      endpointTitle: "Lokasi kesalahan",
      endpointSubtitle:
        "Endpoint dan rute berdasarkan jumlah kejadian. Klik baris untuk memfilter.",
      endpoint: "Endpoint / rute",
      occurrences: "Kejadian",
      classes: "Kelas",
      unresolved: "Terbuka",
      historyNote:
        "Riwayat harian dimulai pada {{date}}. Kejadian sebelumnya hanya masuk total sepanjang waktu.",
      historyNone: "Belum ada riwayat harian. Total setiap kelas tetap akurat.",
    },
    series: {
      new: "Baru",
      recurring: "Berulang",
      error: "Kesalahan",
      warn: "Peringatan",
      client: "Browser",
      server: "Server",
    },
    list: {
      viewGroup: "Lihat {{count}}",
      noSession: "Konteks sesi tidak tersedia",
      cliNote: "catatan: {{note}}",
      cliAct:
        "Tindakan: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliStatus: "Status: {{status}}",
      groupSize: "{{count}} kelas",
      resolveGroup: "Tandai selesai semua ({{count}})",
      reopenGroup: "Buka kembali semua ({{count}})",
      groupHint: "Dikelompokkan menurut pesan",
      subtitleGrouped: "{{count}} pesan muncul pada periode ini",
      bulkResolveOf: "Tandai selesai {{shown}} dari {{total}} yang cocok",
      cliGroup:
        'Kelompok berisi {{count}} kelas. Daftar: vibe error-logs --group=false --search="{{search}}" · Tindakan untuk semua: vibe update-error-log --similarTo={{fingerprint}} --resolved=true',
      allClear: "Tidak ada kesalahan terbuka yang cocok dengan filter ini.",
      allClearHint: "Hapus filter untuk melihat sisanya.",
      similar: "+{{count}} serupa",
      cliFilters:
        "Filter (gunakan kunci enum yang tertera): --range=analytics.range.last7Days --status=statusFilter.all --level=levelFilter.error --source=sourceFilter.server --endpoint=<text> --search=<text>. Sekaligus: vibe update-error-log --fingerprints=<a>,<b> --resolved=true",
      more: "+{{count}} lainnya",
      doneResolved: "Ditandai selesai: {{label}}",
      doneReopened: "Dibuka kembali: {{label}}",
      doneResolvedMany: "{{count}} kelas ditandai selesai",
      doneReopenedMany: "{{count}} kelas dibuka kembali",
      undo: "Urungkan",
      dismiss: "Tutup",
      bulkResolve: "Tandai selesai semua yang ditampilkan ({{count}})",
      bulkConfirm: "Konfirmasi untuk menandai {{count}} selesai",
      cliHits: "{{period}} pada periode ini / {{total}} total",
      resolveFailed: "Gagal menyimpan. Coba lagi.",
      cliResolve:
        "Tindakan: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliHint:
        "Tandai selesai: vibe update-error-log --fingerprint=<fingerprint> --resolved=true. Detail: --fingerprint=<fingerprint>. Halaman berikutnya: --offset={{next}}",
      title: "Kelas kesalahan",
      subtitle: "{{count}} muncul pada periode ini",
      hitsPeriod: "{{count}} pada periode ini",
      hitsTotal: "Total {{count}}",
      users: "{{count}} pengguna",
      leads: "{{count}} pengunjung",
      firstSeen: "pertama {{date}}",
      lastSeen: "terakhir {{date}}",
      open: "Detail",
      close: "Sembunyikan",
      focus: "Hanya ini",
      affected: "Pengguna terdampak",
      affectedLeads: "Pengunjung terdampak",
      resolving: "Menyimpan…",
    },
    filter: {
      apply: "Terapkan filter",
      more: "Filter",
      moreCount: "Filter ({{count}})",
      moreDescription: "Filter menurut status, tingkat keparahan, atau sumber.",
      fingerprint: "Kelas",
      endpoint: "Endpoint",
      search: "Cari",
      errorType: "Jenis",
      status: "Status",
      level: "Tingkat",
      source: "Sumber",
    },
    emptyFiltered:
      "Tidak ada kelompok yang cocok dengan filter ini. Hapus salah satu filter dan coba lagi.",
    emptyActive:
      "Tidak ada kelompok kesalahan aktif. Pilih Semua untuk melihat kesalahan yang sudah ditandai selesai.",
    severity: {
      error: "Kesalahan",
      warning: "Peringatan",
    },
    title: "Log kesalahan",
    loading: "Memuat log…",
    empty: "Log kesalahan tidak ditemukan",
    header: {
      refresh: "Muat ulang",
      runScan: "Jalankan pemindaian",
      back: "Kembali",
      activeCount: "{{count}} masih terbuka",
    },
    col: {
      message: "Pesan",
      errorType: "Jenis kesalahan",
      occurrences: "Kejadian",
      firstSeen: "Pertama muncul",
      createdAt: "Terakhir muncul",
    },
    status: {
      active: "Belum selesai",
      resolved: "Terselesaikan",
    },
    action: {
      confirm: "Simpan status",
      clear: "Hapus filter",
      resolve: "Tandai selesai",
      reopen: "Buka kembali",
    },
    detail: {
      clearDetails: "Hapus detail tersimpan",
      clearWarning:
        "Menghapus metadata, kejadian terakhir, dan stack trace dari {{fingerprint}}. Ini tidak bisa dibatalkan. Jumlah, waktu, status, dan catatan tetap ada. Grup lain dengan pesan yang sama tetap menyimpan detailnya.",
      clearMessage: "Ganti pesannya juga",
      clearConfirm: "Hapus selamanya",
      clearFailed: "Detail tidak dapat dihapus.",
      detailsCleared: "Detail dihapus pada {{date}} oleh {{by}}",
      editNote: "Edit catatan serah terima",
      saveNote: "Simpan catatan",
      cancelNote: "Batal",
      noteFailed: "Catatan tidak dapat disimpan.",
      resolution: "Penyelesaian terakhir",
      resolutionMeta: "{{date}}, oleh {{by}}",
      resolvedWithoutNote: "Diselesaikan tanpa catatan",
      context: "Konteks kesalahan",
      stackTrace: "Jejak panggilan (stack trace)",
      metadata: "Metadata",
      collapse: "Ciutkan",
      resolved: "Terselesaikan",
    },
    source: {
      client: "Browser",
      server: "Server",
    },
    pagination: {
      matches: "{{count}} kelompok cocok",
      info: "Halaman {{page}} dari {{totalPages}} (total {{total}})",
      prev: "Sebelumnya",
      next: "Berikutnya",
    },
  },
};
