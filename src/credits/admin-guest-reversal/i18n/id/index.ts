import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Kredit", admin: "Administrasi" },
  title: "Batalkan pemotongan kredit tamu",
  description:
    "Kembalikan satu pemotongan kredit tamu ke kuota bulanan awalnya.",
  fields: {
    debitId: "ID pemotongan",
    spendingLeadId: "ID tamu yang menggunakan kredit",
    caseReference: "Referensi kasus",
  },
  submit: "Batalkan pemotongan",
  result: {
    restored: "Kredit gratis yang dikembalikan",
    periodId: "Bulan kuota",
    replayed: "Pemotongan sudah dibatalkan",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa ID pemotongan dan ID tamu.",
    },
    unauthorized: {
      title: "Belum masuk",
      description:
        "Kembalikan satu pemotongan kredit tamu ke kuota bulanan awalnya.",
    },
    forbidden: {
      title: "Khusus admin",
      description:
        "Kembalikan satu pemotongan kredit tamu ke kuota bulanan awalnya.",
    },
    notFound: {
      title: "Pemotongan tidak ditemukan",
      description: "Periksa ID pemotongan dan ID tamu.",
    },
    conflict: {
      title: "Pemotongan tidak dapat dibatalkan",
      description:
        "Dompet tamu, kuota bersama, atau bulan aktif semula tidak dapat diverifikasi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Pemotongan gagal dibatalkan.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi masalah yang tidak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu",
    },
  },
  success: {
    title: "Pemotongan dibatalkan",
    description: "Pembatalan dicatat dalam log audit.",
  },
};
