import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Batas harian paket gratis terpakai {{percent}}",
    hourly: "Paket gratis: {{trigger}}",
    full: "Kuota per jam habis",
    refused: "Permintaan ditolak karena batas per jam",
    step: "Kuota tahap ini habis",
    reopen: "Permintaan menunggu jam berikutnya",
    usage:
      "{{used}} dari {{cap}} kredit harian bersama terpakai ({{percent}}).",
    checked: "Diperiksa pukul {{time}} UTC.",
    reset: "Kuota harian diatur ulang pukul {{time}} UTC.",
    cost: "Perkiraan biaya penyedia: {{used}} terpakai, {{cap}} saat batas tercapai.",
    coverage:
      "Harga penyedia tercatat untuk {{priced}} dari {{total}} kredit. Sisanya diperkirakan dengan tarif standar sebelum markup.",
    raise: "Untuk menaikkan batas harian, jalankan {{command}}.",
    top: "Pemakai kredit terbanyak",
    pools: "Grup",
    users: "Akun yang sudah masuk",
    leads: "Pengunjung",
    consumers: "{{group}} dengan penggunaan tercatat: {{count}}",
    effect:
      "Saat kuota harian habis, pengunjung dan akun tanpa kredit berbayar dapat menggunakan sisa saldo gratis setelah pengaturan ulang. Kredit berbayar tetap berlaku.",
    early:
      "Permintaan dapat ditolak lebih awal jika perkiraan biayanya melebihi sisa kuota.",
    slots: "Kuota per jam (UTC) dibagikan dalam {{steps}} tahap",
    elapsed:
      "Pertama kali tercatat melampaui batas atau ditolak setelah {{minutes}} menit",
    refusals: "Penolakan",
    stepWait: "Menunggu tahap berikutnya",
    reopenWait: "Menunggu jam berikutnya",
  },
  quotaAlertTitle: "Peringatan kuota gratis",
  action: "Periksa kuota",
  description:
    "Thea mengirim email ke tim operasional saat pengeluaran untuk layanan gratis mencapai 80% atau 100% dari batas harian.",
  alertsSent: "Peringatan terkirim",
  success: {
    title: "Pemeriksaan kuota selesai",
    description: "Kuota berhasil diperiksa.",
  },
  errors: {
    failed: {
      title: "Gagal memeriksa kuota",
      description: "Lihat log server untuk mengetahui penyebabnya.",
    },
  },
};
