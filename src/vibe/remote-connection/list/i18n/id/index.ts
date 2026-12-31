import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  enums: {
    fleetStatus: {
      all: "Semua",
      unhealthy: "Bermasalah",
      critical: "Kritis",
      warning: "Peringatan",
      disconnected: "Terputus",
      healthy: "Normal",
    },
  },
  fleet: {
    reasonPart: {
      register: "pendaftaran",
      bridge: "bridge",
      sync: "sinkronisasi",
      notPaid: "tidak ada paket berbayar",
      noConnection: "tidak ada koneksi",
      connectionLimit: "batas koneksi",
    },
    title: "Kondisi koneksi",
    subtitle:
      "Semua instans yang tertaut ke server ini. Kondisi ditentukan dari aktivitas terakhir yang tercatat.",
    kpi: {
      attention: "Koneksi yang perlu perhatian",
      total: "Koneksi",
      healthy: "Koneksi tanpa masalah",
      unhealthy: "Bermasalah",
      disconnected: "Terputus",
      totalHint: "{{active}} aktif, {{inactive}} nonaktif",
      healthyHint: "Sudah disinkronkan, tidak ada masalah terbuka",
      unhealthyHint: "{{critical}} kritis · {{warning}} peringatan",
      disconnectedHint: "Nonaktif, tanpa kegagalan",
    },
    status: {
      healthy: "Normal",
      warning: "Peringatan",
      critical: "Kritis",
      disconnected: "Terputus",
    },
    issue: {
      reauthRequired:
        "Nonaktif: instans lain menolak akses masuk yang tersimpan",
      inactive: "Nonaktif",
      accessDenied: "Akses ditolak sejak kontak terakhir",
      disconnectedAt: "Koneksi tercatat putus pada {{at}}",
      noToken:
        "Token tidak tersimpan, sehingga panggilan tidak bisa diautentikasi",
      neverSynced: "Belum pernah disinkronkan, ditautkan pada {{at}}",
      staleSync: "Sinkronisasi terlambat. Terakhir disinkronkan pada {{at}}",
      transportDrift:
        "Konfigurasi memakai {{configured}}, tetapi panggilan terakhir memakai {{used}}",
      transportMismatch:
        "Kedua instans memakai pengaturan transpor yang berbeda",
      mismatch:
        "{{sender}} mengirim {{sent}}, sedangkan {{receiver}} mengharapkan {{expected}}",
      denial: "{{action}} oleh server ini pada {{at}}: {{reason}}",
      peerToolsStale: "Instans lain masih menyimpan salinan lama alat kita",
    },
    table: {
      instance: "Koneksi",
      trustTools: "Hak akses dan alat",
      title: "Koneksi",
      subtitle:
        "Koneksi bermasalah tampil dulu, lalu diurutkan menurut kontak terbaru.",
      empty: "Tidak ada koneksi yang cocok dengan filter ini.",
      clearFilters: "Hapus filter",
      emptyAll: "Belum ada instans yang tertaut ke server ini.",
      count: "{{shown}} dari {{total}}",
    },
    direction: {
      incoming: "Ditautkan oleh instans lain",
      outgoing: "Ditautkan dari sini",
      mine: "Milik Anda",
    },
    trust: {
      standard: "Standar: hak akses pelanggan, AI di instans lain",
      tools: "{{count}} alat",
      peerBuild: "Build instans lain: {{version}}",
      noBuild: "Build belum dilaporkan",
      syncsAll: "Menyinkronkan semuanya",
      syncsNone: "Tidak ada yang disinkronkan",
      syncsAllBut: "Menyinkronkan semua kecuali {{missing}}",
      syncsOnly: "Hanya menyinkronkan {{list}}",
      admin: "Bertindak sebagai admin",
      noTools: "Alat instans lain belum tersimpan",
      loopHere: "AI berjalan di sini",
    },
    meta: {
      out: "Server ini → instans lain",
      in: "Instans lain → server ini",
      lastCall: "Panggilan terakhir dari sini",
      none: "belum ada",
      capabilities: "Kemampuan",
      owner: "Pemilik",
      trust: "Hak akses",
    },
    lastCallNone: "belum ada panggilan keluar",
    earlier: "Sebelumnya: {{text}}",
    yours: "milik Anda",
    otherEnd: "ujung lain {{peer}}",
    lastCall: "panggilan terakhir dari sini: {{used}}",
    transportPair:
      "server ini → instans lain {{out}} · instans lain → server ini {{in}}",
    transport: {
      reverseWs: "WS",
      directHttp: "HTTP",
    },
    detail: {
      lastContact: "Kontak terakhir",
      lastSynced: "Sinkronisasi terakhir",
      socket: "Soket terbuka sejak",
      socketNone: "Tidak ada soket",
      lastUsed: "Panggilan terakhir",
      lastUsedValue: "{{transport}}, {{at}}",
      outMode: "Cara server ini menghubungi instans lain",
      inMode: "Cara instans lain menghubungi server ini",
      capabilities: "Alat di instans lain",
      capabilitiesValue: "{{count}} alat · {{version}}",
      ourTools: "Alat dari server ini di instans lain",
      ourToolsCurrent: "{{sent}} (terkini)",
      ourToolsStale: "{{sent}}, versi terkini {{current}}",
      inference: "Penyedia inferensi",
      forced: "Penyedia yang ditetapkan sistem",
      syncScope: "Data yang disinkronkan",
      loop: "Loop AI berjalan di",
      loopTarget: "Instans lain",
      loopCaller: "Server ini",
      created: "Ditautkan",
      remoteUrl: "URL instans lain",
      owner: "Pemilik",
      yes: "Ya",
      no: "Tidak",
      none: "Tidak ada",
      unknown: "Tidak diketahui",
      openOwner: "Lihat akun pemilik",
      openDetail: "Pengaturan koneksi",
      showDetails: "Lihat diagnostik",
      hideDetails: "Sembunyikan diagnostik",
    },
    scope: {
      memories: "Memori",
      documents: "Dokumen",
      skills: "Keahlian",
      favorites: "Favorit",
      threads: "Chat",
    },
    never: "Belum pernah",
    audit: {
      unknownPeer: "Koneksi tidak tersedia",
      allEvents: "Semua peristiwa audit",
      eventsShown: "({{first}}–{{last}} dari {{total}})",
      previous: "Peristiwa lebih baru",
      next: "Peristiwa lebih lama",
      peer: "Audit untuk {{peer}}",
      title: "Riwayat audit",
      subtitle: "Pendaftaran, pemutusan, dan penolakan koneksi di server ini.",
      events: "Peristiwa audit",
      failures: "Ditolak atau terkena batas laju",
      trend: "Peristiwa dari waktu ke waktu",
      byReason: "Per tindakan dan alasan",
      reason: "Tindakan dan alasan",
      count: "Peristiwa",
      recent: "Peristiwa terbaru",
      empty: "Tidak ada peristiwa audit pada periode ini.",
      openRecent: "Lihat aktivitas koneksi",
    },
    action: {
      registered: "Terdaftar",
      reregistered: "Didaftarkan ulang",
      disconnected: "Terputus",
      denied: "Ditolak",
      rate_limited: "Terkena batas laju",
    },
    cli: {
      counts:
        "{{total}} koneksi: {{healthy}} normal, {{unhealthy}} bermasalah, {{disconnected}} terputus",
      attention: "Perlu perhatian",
      ok: "Normal",
      none: "Tidak ada",
      audit:
        "Audit {{period}}: {{events}} peristiwa, {{failures}} ditolak atau terkena batas laju",
      lastContact: "kontak terakhir {{at}}",
    },
  },
  get: {
    title: "Koneksi jarak jauh",
    titleShort: "Koneksi",
    description:
      "Lihat instans yang Anda tautkan. Admin juga bisa melihat kondisi semua koneksi di server ini.",
    fields: {
      fleetSearch: {
        label: "Cari koneksi",
        description: "Cari berdasarkan ID instans atau pemilik",
      },
      activeOnly: {
        label: "Hanya yang aktif",
        description: "Tampilkan hanya koneksi aktif",
      },
      auditOffset: {
        label: "Offset audit",
        description: "Jumlah peristiwa audit yang dilewati.",
      },
      auditConnection: {
        label: "Koneksi",
        description: "Batasi peristiwa audit ke satu koneksi.",
      },
      fleetStatus: {
        label: "Kondisi koneksi",
        description: "Tampilkan hanya koneksi dengan kondisi ini",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat koneksi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil daftar koneksi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
    },
    success: {
      title: "Daftar koneksi berhasil diambil",
      description: "Koneksi jarak jauh berhasil diambil",
    },
  },
  widget: {
    cloudSync: "Sinkronisasi cloud",
    loading: "Memuat koneksi…",
    refresh: "Muat ulang koneksi",
    back: "Kembali",
    socketSince: "WebSocket terbuka sejak",
    transportLabel: "Transpor",
    viewConnection: "Buka koneksi {{instance}}",
    pickConnection: "Pilih",
    title: "Koneksi jarak jauh",
    addButton: "Tambahkan koneksi",
    emptyState:
      "Belum ada instans yang tertaut. Tautkan instans untuk berbagi data dan alat pilihan Anda.",
    emptyStateCloud: "Belum ada instans tertaut.",
    connectedBadge: "Terhubung",
    registeredBadge: "Terdaftar",
    selfBadge: "Instans ini",
    lastSynced: "Pertukaran data terakhir",
    never: "Belum pernah",
    connectButton: "Tautkan instans lokal",
    connectButtonLocal: "Hubungkan ke cloud",
    incomingBadge: "Masuk",
    inactiveBadge: "Nonaktif",
    inferenceProviderBadge: "Inferensi",
    transportBadge: "keluar {{out}} · masuk {{in}}",
    transport: {
      unknown: "Tidak diketahui",
      reverseWs: "WS",
      directHttp: "HTTP",
    },
    instanceId: "Nama instans",
    remoteUrl: "URL jarak jauh",
    viewButton: "Lihat",
    editButton: "Edit",
    deleteButton: "Putuskan koneksi",
    // ── Health status labels ───────────────────────────────────────────────────
    health: {
      socketOpen: "WebSocket terbuka",
      noSyncRecorded: "Sinkronisasi belum tercatat",
      overdue: "Sinkronisasi terlambat",
      syncRecorded: "Sinkronisasi tercatat",
      tunnelOpen: "Tunnel terbuka",
      bridgeActive: "Terhubung",
      tunnelWarning: "Menyambungkan tunnel",
      bridgeWarning: "Menyinkronkan",
      tunnelLost: "Tunnel terputus",
      bridgeFailed: "Koneksi gagal",
      disconnected: "Terputus",
      reauthRequired: "Perlu masuk",
      incomingActive: "Aktif",
    },
    // ── Reconnect button labels ────────────────────────────────────────────────
    reconnectButton: {
      reauth: "Masuk lagi",
      reconnect: "Hubungkan kembali",
      retry: "Coba lagi",
      resync: "Sinkronkan ulang",
    },
    // Cloud marketing panel
    cloud: {
      connectAnother: "Hubungkan instans lain",
      heroTitle: "Gunakan instans sendiri",
      heroSubtitle:
        "Jalankan next-vibe di perangkat Anda dan tautkan ke akun ini. Chat, memori, dan keahlian ikut tersinkron. Alat tetap berjalan di perangkat Anda.",
      stepsTitle: "Hubungkan dalam tiga langkah",
      step1Title: "Instal next-vibe",
      step1Body:
        "Kode sumber terbuka. Bisa berjalan di laptop, server rumah, atau VPS.",
      step2Title: "Tautkan dari instans Anda",
      step2Body:
        "Di instans Anda, buka menu Pengaturan, pilih Sinkronisasi cloud, lalu Hubungkan ke cloud. Masukkan {{appUrl}} dan informasi masuk akun ini.",
      step3Title: "Pilih yang ingin disinkronkan",
      step3Body:
        "Memori, dokumen, keahlian, favorit, dan chat bisa diaktifkan satu per satu. Ubah kapan saja dari instans Anda.",
      githubCta: "Lihat di GitHub",
      quickstartCta: "Panduan mulai cepat",
      trustTitle: "Akses yang dimiliki instans tertaut",
      trust1:
        "Instans bertindak atas nama Anda. Ia bisa membaca dan menulis chat, memori, dan keahlian di akun Anda saja.",
      trust2:
        "Alat admin tetap terkunci. Hak akses instans sama persis dengan hak akses akun Anda.",
      trust3:
        "Pemrosesan AI yang dikirim ke sini memakai kredit Anda dengan tarif biasa: biaya penyedia ditambah 30%.",
      trust4:
        "Maksimal {{max}} instans. Putuskan koneksi salah satunya di bawah untuk langsung menghentikan tautannya.",
      paidTitle: "Khusus akun berbayar",
      paidBody:
        "Untuk menautkan instans sendiri, beli paket kredit apa saja atau mulai langganan.",
      paidCta: "Lihat paket kredit dan langganan",
      alreadyHaveLocal: "Instans yang Anda tautkan",
      alreadyHaveLocalSub:
        "Setiap instans bertindak atas nama akun ini. Buka salah satu untuk memeriksa status atau memutuskan koneksinya.",
    },
    // Local panel
    local: {
      cloudTitle: "Hubungkan ke cloud",
      cloudSubtitle:
        "Tautkan instans ini ke instans cloud untuk menyinkronkan data pilihan dan menjalankan alat lokal dari cloud.",
      benefit1: "Memori otomatis tersinkron dua arah",
      benefit2: "AI di cloud menemukan dan menjalankan alat lokal Anda",
      benefit3: "Kirim tugas dari cloud ke perangkat ini",
      noConnectionsYet: "Belum ada yang tertaut",
      connectionsTitle: "Koneksi tertaut",
    },
    // Self-identity
    selfIdentity: {
      title: "Nama instans Anda",
      description:
        "Instans lain mengenali server ini dari nama tersebut. Gunakan nama yang unik di antara semua instans terhubung.",
    },
    // Sync settings (admin only)
    syncSettings: {
      title: "Sinkronisasi otomatis",
      description:
        "Sinkronkan tugas dan memori dengan semua instans terhubung setiap menit",
      enabledBadge: "Aktif",
      disabledBadge: "Nonaktif",
      toggleLabel: "Aktifkan atau nonaktifkan sinkronisasi otomatis",
    },
  },
};
