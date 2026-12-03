import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Bersihkan data pengunjung lama",
    titleShort: "Bersihkan data pengunjung lama",
    description:
      "Hapus data pengunjung (IP, agen pengguna, perangkat) dan sesinya setelah 12 bulan tidak aktif jika pengunjung itu belum pernah punya akun. Data pelanggan buletin, kredit berbayar, kontak CRM, dan konten terbit selalu disimpan.",
    container: {
      title: "Bersihkan data pengunjung lama",
      description: "Pratinjau pembersihan terjadwal",
    },
    fields: {
      batchSize: {
        label: "Batas penghapusan",
        description:
          "Jumlah maksimum data pengunjung yang dihapus per proses. Sisanya menunggu proses berikutnya.",
      },
      dryRun: {
        label: "Simulasi",
        description:
          "Hitung data pengunjung yang memenuhi syarat tanpa menghapusnya",
      },
    },
    response: {
      cutoff: "Tanggal batas",
      leadsScanned: "Data pengunjung diperiksa",
      eligibleLeads: "Data pengunjung memenuhi syarat",
      leadsDeleted: "Data pengunjung dihapus",
      sessionsDeleted: "Sesi dihapus",
      relatedRowsDeleted: "Baris terkait dihapus",
      skippedAccountLinked: "Disimpan karena tertaut ke akun",
      skippedNotGuest: "Disimpan karena bukan sekadar data pengunjung",
      skippedNewsletter: "Disimpan karena berlangganan buletin",
      skippedPaidCredits: "Disimpan karena memiliki kredit berbayar",
      skippedCrm: "Disimpan karena tercatat sebagai kontak CRM",
      skippedPublished: "Disimpan karena memiliki konten terbit",
      skippedRecentActivity: "Disimpan karena aktif dalam 12 bulan terakhir",
      skippedComponentTooLarge: "Disimpan karena grup pengunjung terlalu besar",
      skippedChanged: "Disimpan karena berubah saat proses berjalan",
      deferred: "Ditunda ke proses berikutnya",
      failed: "Gagal",
      scanComplete: "Pemeriksaan selesai",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Pembersihan selesai",
      description: "Pemeriksaan masa simpan data pengunjung selesai",
    },
  },
  errors: {
    scheduledOnly:
      "Hanya tugas cron retensi pengunjung di produksi yang dapat menghapus data pengunjung.",
    failed: "Gagal membersihkan data pengunjung lama: {{error}}",
    server: {
      title: "Kesalahan pembersihan",
      description: "Gagal membersihkan data pengunjung lama",
    },
  },
  task: {
    name: "Bersihkan data pengunjung lama",
    description:
      "Setiap hari, hapus data pengunjung yang sudah 12 bulan tidak aktif dan belum pernah membuat akun",
  },
};
