import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hentikan langganan buletin",
  description:
    "Hapus alamat dari daftar langganan tanpa mengirim pemberitahuan.",
  failed: "Langganan tidak dapat dihentikan.",
  missing: "Langganan tidak ditemukan.",
  complete: "Pemeriksaan penghentian langganan selesai.",
  email: "Email pelanggan",
  emailRequired: "Masukkan alamat email pelanggan.",
  subscriptionId: "ID langganan",
  dryRun: "Simulasi",
  dryRunHelp: "Periksa hasilnya tanpa mengubah status langganan.",
  wouldRemove: "Langganan akan dihentikan",
  removed: "Langganan dihentikan",
  widget: {
    check: "Periksa langganan",
    checking: "Memeriksa langganan…",
    confirm: "Hentikan langganan",
    cancel: "Kembali",
    eligible: "Langganan alamat ini dapat dihentikan",
    alreadyRemoved: "Langganan alamat ini sudah dihentikan",
    confirmAddress:
      "Hentikan langganan {{email}} tanpa mengirim pemberitahuan?",
    verifyAgain:
      "Periksa kembali alamat ini sebelum menghentikan langganannya.",
  },
};
