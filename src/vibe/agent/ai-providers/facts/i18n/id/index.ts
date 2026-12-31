import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lokasi dan perjanjian",
  description:
    "Catat di mana penyedia memproses data dan apakah perjanjian pemrosesan data sudah ditandatangani. Ini catatan Anda sendiri.",
  hint: "Isi yang sudah dikonfirmasi penyedia secara tertulis. Tidak ada yang diperiksa atau diisi otomatis di sini.",
  submit: "Simpan",
  saved: "Tersimpan.",
  provider: "Penyedia",
  providerHint:
    "Pengaturan kunci, seperti OPENROUTER_API_KEY, atau id server sendiri.",
  country: "Negara tempat data diproses",
  notEntered: "Belum diisi",
  agreement: "Perjanjian pemrosesan data",
  agreementStates: {
    none: "Tidak ada",
    requested: "Sudah diminta",
    signed: "Ditandatangani",
  },
  agreementShort: {
    none: "Tidak ada perjanjian pemrosesan data",
    requested: "Perjanjian pemrosesan data sudah diminta",
    signed: "Perjanjian pemrosesan data ditandatangani",
    signedOn: "Perjanjian pemrosesan data ditandatangani pada {{date}}",
  },
  agreementDate: "Tanggal tanda tangan",
  agreementUrl: "Tautan ke perjanjian",
  agreementUrlHint: "Tempat organisasi Anda menyimpannya.",
  note: "Catatan",
  noteHint: "Misalnya narahubung atau akhir kontrak.",
  openAgreement: "Buka perjanjian",
  edit: "Lokasi dan perjanjian",
  back: "Kembali",
  errors: {
    invalid: "Periksa isian Anda.",
    failed: "Catatan tidak dapat disimpan. Coba lagi.",
    adminsOnly: "Hanya admin yang dapat mengubah ini.",
    unknownProvider: "Penyedia ini tidak ada di sini.",
    unsaved: "Ada perubahan yang belum disimpan.",
  },
};
