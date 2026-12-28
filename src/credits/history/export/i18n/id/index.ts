import { translations as creditsTranslations } from "@/credits/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Kredit",
  tags: {
    credits: "kredit",
    export: "ekspor",
  },
  get: {
    title: "Ekspor riwayat kredit (CSV)",
    titleShort: "Ekspor CSV",
    description:
      "Unduh riwayat kredit sebagai file CSV. Setiap pemakaian, pembelian, pemberian, dan pengembalian kredit mencantumkan tanggal, jenis, model atau fitur, jumlah, dan saldo akhir. Buka file di Excel, Google Sheets, atau alat pembukuan lain. Rentang tanggal dan filter jenis bersifat opsional. Maksimal 10.000 baris per file.",
    from: {
      label: "Dari",
      description:
        "Tanggal awal yang disertakan, dalam format YYYY-MM-DD. Kosongkan untuk menyertakan riwayat dari awal.",
    },
    to: {
      label: "Sampai",
      description:
        "Tanggal akhir yang disertakan, dalam format YYYY-MM-DD. Kosongkan untuk memakai tanggal hari ini.",
    },
    timeZone: {
      label: "Zona waktu",
      description:
        "Zona waktu IANA untuk tanggal dan jam di dalam file, misalnya Asia/Jakarta. Jika kosong, UTC.",
    },
    typeFilter: {
      label: "Jenis",
      description: "Hanya sertakan baris dengan jenis transaksi ini.",
    },
    targetUserId: {
      label: "ID akun (admin)",
    },
    targetLeadId: {
      label: "ID prospek (admin)",
    },
    response: {
      fileName: { content: "Nama file" },
      csv: { content: "CSV" },
      rowCount: { content: "Baris" },
      truncated: { content: "Terpotong karena batas baris" },
    },
    csv: {
      date: "Tanggal ({{zone}})",
      type: "Jenis",
      detail: "Model atau fitur",
      amount: "Jumlah (kredit)",
      balanceAfter: "Saldo setelah transaksi",
      messageId: "ID pesan",
    },
    widget: {
      intro:
        "Semua transaksi kredit dalam satu file. Buka di Excel, Google Sheets, atau alat pembukuan Anda.",
      button: "Ekspor CSV",
      exporting: "Mengekspor…",
      download: "Unduh CSV",
      rows: "{{count}} baris",
      truncated:
        "File hanya memuat {{max}} baris. Pilih rentang tanggal yang lebih pendek untuk mengambil sisanya.",
      empty: "Tidak ada transaksi kredit dalam rentang ini.",
      failed: "Gagal mengekspor. Coba lagi.",
      saved: "{{fileName}} tersimpan di folder Unduhan.",
    },
    errors: {
      validation: {
        title: "Rentang tidak valid",
        description:
          "Gunakan format YYYY-MM-DD. Tanggal awal harus sebelum tanggal akhir.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengekspor riwayat kredit.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak dapat mengekspor buku besar ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Buku besar akun ini tidak ditemukan.",
      },
      server: {
        title: "Ekspor gagal",
        description: "Riwayat kredit tidak dapat diekspor.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat mengekspor.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Ekspor berbenturan dengan permintaan lain.",
      },
      rangeInverted: "Tanggal awal ({{from}}) melewati tanggal akhir ({{to}}).",
    },
    success: {
      title: "Hasil ekspor siap",
      description: "CSV riwayat kredit siap diunduh.",
    },
  },
};
