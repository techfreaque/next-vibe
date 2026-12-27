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
