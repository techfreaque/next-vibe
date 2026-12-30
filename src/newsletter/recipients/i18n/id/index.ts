import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Simpan pilihan pembaca",
  email: "Alamat email",
  consent: "Orang ini setuju menerima buletinmu",
  preferenceHelp:
    "Centang hanya jika mereka sudah memberi izin. Kosongkan untuk menghentikan buletin ke alamat ini.",
  preferenceSaved: "Pilihan untuk {{email}} disimpan.",
  companyRequired: "Pilih perusahaan dulu.",
  companyReadersUnavailable:
    "Kamu bisa menyimpan pilihan pembaca perusahaan setelah pembaruan buletin selesai.",
  companyDescription:
    "Orang-orang ini setuju menerima buletin dari perusahaanmu.",
  title: "Penerima buletin",
  description: "Lihat siapa yang setuju menerima buletin.",
  search: "Cari alamat email",
  loading: "Memuat penerima…",
  total: "Alamat yang menyetujui: {{total}}",
  matches: "{{matches}} dari {{total}} alamat yang menyetujui",
  empty: "Belum ada alamat yang menyetujui.",
  noMatches: "Tidak ada alamat yang cocok",
  failed: "Daftar penerima gagal dimuat. Coba lagi.",
};
