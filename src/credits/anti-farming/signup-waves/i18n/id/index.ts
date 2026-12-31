import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Gelombang pendaftaran otomatis",
  titleShort: "Gelombang pendaftaran",
  description:
    "Akun dari satu gelombang pendaftaran otomatis berbagi satu jatah gratis bulanan. Kredit yang dibeli tetap di akun masing-masing dan tidak ada yang diblokir.",
  submit: "Jalankan",
  fields: {
    dryRun: {
      label: "Pratinjau saja",
      description: "Menampilkan apa yang akan berubah tanpa mengubah apa pun",
    },
    lookbackDays: {
      label: "Berapa hari ke belakang",
      description: "Gelombang yang lebih lama dibiarkan apa adanya",
    },
    undo: {
      label: "Batalkan gelombang",
      description:
        "ID gelombang. Akunnya mendapat kembali jatah gratis sendiri dan aturan ini tidak menyentuh gelombang itu lagi",
    },
  },
  result: {
    wave: "Gelombang",
    accounts: "Akun",
    inUse: "Benar-benar dipakai",
    alreadyShared: "Sudah berbagi",
    toPool: "Akan digabung",
    none: "Tidak ada gelombang pendaftaran otomatis pada periode ini.",
    preview: "Pratinjau, tidak ada yang berubah",
    pooled: "Akun digabung",
    released: "Akun dilepas",
    undone: "Akun dikembalikan",
  },
  success: {
    title: "Selesai",
    description:
      "Akun dari satu gelombang pendaftaran otomatis berbagi satu jatah gratis bulanan. Kredit yang dibeli tetap di akun masing-masing dan tidak ada yang diblokir.",
  },
  mail: {
    subject: "{{count}} pendaftaran otomatis: {{wave}}",
    summary:
      "Sejauh ini {{count}} akun dari satu gelombang otomatis. Hanya email ini yang membahasnya, akun berikutnya muncul di alat dan laporan harian.",
    effect:
      "Semuanya berbagi satu jatah gratis bulanan. Mereka hanya menerima kode pendaftaran, tanpa email lain: tanpa sambutan, tanpa newsletter, tanpa pemberitahuan per pendaftaran. Akun yang membayar atau dipakai dua hari keluar dari gelombang.",
    action:
      "Pastikan tidak ada orang sungguhan di dalamnya. Jika ada, batalkan gelombang itu di sana.",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa jumlah hari dan ID gelombang.",
    },
    access: { title: "Khusus admin", description: "Masuk dengan akun admin." },
    notFound: {
      title: "Tidak ada gelombang gabungan dengan ID ini",
      description: "Pratinjau menampilkan ID gelombang.",
    },
    server: {
      title: "Gelombang pendaftaran tidak dapat diproses",
      description: "Penyebabnya tercatat di log server.",
    },
  },
};
