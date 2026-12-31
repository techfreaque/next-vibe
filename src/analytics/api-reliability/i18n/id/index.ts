import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} gagal melalui {{provider}}",
    outageEvidence:
      "Dalam {{hours}} jam tercatat {{count}} permintaan gagal dan tidak ada penyelesaian yang terkonfirmasi pada rute ini.",
    outageConcurrency:
      "HTTP 429 dari layanan hulu. Batas permintaan serentak tercapai.",
    outageContext: "HTTP 400. Permintaan melampaui jendela konteks penyedia.",
    outageWorker: "HTTP 546. Penyedia mencapai batas proses pekerja.",
    outageStream: "Respons penyedia berakhir dengan kesalahan streaming.",
    outageHttp: "Penyedia mengembalikan HTTP {{status}}.",
    action: "Yang perlu dilakukan",
    dailySpend: "Pengeluaran hari ini",
    dailyCap: "Batas harian",
    remaining: "Sisa",
    impact: "Dampak",
    zone: "Zona waktu",
    creditAmount: "{{amount}} kredit",
    capHit: "Kunci {{provider}} mencapai batas harian",
    lowBalance: "Saldo {{provider}} tidak cukup untuk satu permintaan",
    reached:
      "Kunci {{provider}} telah memakai {{percent}} dari batas harian {{cap}}",
    statusCap:
      "Pada {{date}}, satu permintaan mencapai batas pengeluaran penyedia (429, api_key_usd_limit).",
    statusPayment:
      "Pada {{date}}, penyedia menolak reservasi kredit untuk satu permintaan (402, insufficient_balance).",
    spent: "Pengeluaran hari ini di {{provider}} menurut catatan: {{amount}}.",
    recorded: "Penggunaan kuota Gab yang tercatat hari ini: {{credits}}.",
    gab: "Gab /v1/credits saat peringatan: total {{total}} ({{plan}} bulanan + {{purchased}} dibeli).",
    gabUnknown: "Gab /v1/credits tidak tersedia saat peringatan.",
    reported:
      "Saldo yang dilaporkan {{provider}}: tersedia {{available}}{{required}}.",
    required: " (permintaan memerlukan hingga {{amount}})",
    unavailable: "tidak tersedia",
    consequence:
      "Saat batas tercapai, penyedia mengembalikan 429 hingga 00:00 UTC. Permintaan /v1 mengembalikan 503 model_overloaded, dan percakapan pada model terdampak gagal.",
    unexpected:
      "Tidak ada batas harian untuk kunci ini dalam PROVIDER_DAILY_CAPS. Hapus batas di dasbor penyedia.",
    raiseCap:
      "Naikkan batas di dasbor penyedia, lalu perbarui PROVIDER_DAILY_CAPS (saat ini {{cap}} per hari) di {{file}}.",
    compare:
      "Bandingkan reservasi permintaan dengan saldo akun. Periksa kredit yang memenuhi syarat dan reservasi lain yang masih berlangsung.",
    retry:
      "Permintaan baru melewati {{provider}} untuk sementara, lalu mencobanya kembali. Model dengan jalur lain beralih, sedangkan permintaan terdampak lainnya gagal tanpa biaya.",
    topup:
      "Naikkan ambang dan jumlah isi ulang otomatis di atas reservasi terbesar, atau isi ulang sekarang.",
    checked: "Diperiksa pada {{date}}.",
    usage:
      "Pengeluaran hari ini di {{provider}} menurut catatan: {{spent}} dari {{cap}} ({{percent}}).",
    ledger:
      "Catatan memakai biaya penyedia atau harga katalog tanpa tambahan bila biaya tersebut belum tersedia. Penghitung penyedia mungkin menunjukkan angka lebih tinggi.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Keandalan",
  },

  get: {
    title: "Keandalan API",
    titleShort: "Keandalan API",
    description:
      "Tingkat keberhasilan, latensi, dan jenis kegagalan permintaan /v1, per model dan per kunci API.",
    hours: "Rentang (jam)",
    since: "Sejak",
    empty: "Tidak ada permintaan /v1 dalam rentang ini.",
    successRateHint:
      "Tingkat keberhasilan tidak menghitung error dari sisi klien (permintaan salah, kunci tidak ada, kredit habis).",
    totals: {
      requests: "Permintaan",
      ok: "Berhasil",
      successRate: "Tingkat keberhasilan",
      p50Ms: "p50 total",
      p95Ms: "p95 total",
      ttftP50Ms: "p50 token pertama",
      ttftP95Ms: "p95 token pertama",
      latency: "p50 / p95 total",
      firstToken: "p50 / p95 token pertama",
      credits: "Kredit ditagih",
    },
    sections: {
      models: "Per model",
      keys: "Per kunci API",
      errors: "Kegagalan per jenis",
    },
    columns: {
      model: "Model",
      provider: "Penyedia",
      key: "Kunci API",
      user: "Akun",
      requests: "Permintaan",
      successRate: "Berhasil",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 token pertama",
      ttftP95Ms: "p95 token pertama",
      retries: "Coba ulang",
      topErrorClass: "Kegagalan terbanyak",
      status: "Status",
      errorClass: "Jenis",
      errorCode: "Kode",
      count: "Jumlah",
      credits: "Kredit",
    },
    success: {
      title: "Laporan dimuat",
      description: "Hasil /v1 untuk rentang yang dipilih.",
    },
  },

  cleanup: {
    title: "Hapus baris hasil /v1 lama",
    titleShort: "Pembersihan hasil",
    description:
      "Menghapus baris hasil permintaan /v1 yang lebih lama dari masa simpan.",
    taskName: "Pembersihan hasil /v1",
    taskDescription:
      "Setiap hari: menghapus baris hasil /v1 yang sudah melewati masa simpan.",
    deleted: "Baris dihapus",
    retentionDays: "Masa simpan (hari)",
    success: {
      title: "Pembersihan selesai",
      description: "Baris hasil lama sudah dihapus.",
    },
  },

  capAlert: {
    title: "Peringatan batas harian penyedia",
    titleShort: "Peringatan batas",
    description:
      "Mengirim email ke tim ops saat kunci penyedia mencapai 80% atau 100% dari batas belanja hariannya. Satu email per penyedia, ambang, dan hari UTC.",
    taskName: "Peringatan batas harian penyedia",
    taskDescription:
      "Setiap 15 menit: membandingkan belanja hari ini di ledger untuk tiap penyedia dengan batas harian kuncinya.",
    alertsSent: "Peringatan terkirim",
    providersChecked: "Penyedia diperiksa",
    success: {
      title: "Batas diperiksa",
      description: "Belanja penyedia sudah dibandingkan dengan batas harian.",
    },
  },

  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa nilainya lalu coba lagi.",
    },
    network: {
      title: "Error jaringan",
      description: "Permintaan tidak sampai ke server.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk sebagai admin untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Khusus admin.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada yang ditemukan.",
    },
    server: {
      title: "Error server",
      description: "Data hasil tidak bisa dimuat atau diubah.",
    },
    unknown: {
      title: "Error tidak dikenal",
      description: "Terjadi sesuatu yang tidak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description: "Datanya sudah berubah sementara itu.",
    },
  },
  figures: {
    title: "Keandalan API",
    description:
      "Berapa permintaan API yang masuk, berapa yang berhasil, dan berapa lama prosesnya.",
    requests: "Permintaan API",
    successRate: "Permintaan API yang berhasil",
    slowRequests: "95% permintaan API selesai dalam",
    firstToken: "95% jawaban API dimulai dalam",
    overTime: "Permintaan API dari waktu ke waktu",
    byModel: "Permintaan API menurut model",
    succeeded: "Berhasil",
    failed: "Gagal",
    callerError: "Kesalahan pemanggil",
  },
};
