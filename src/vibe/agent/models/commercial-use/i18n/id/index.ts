import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    status: {
      allowed: "Penggunaan komersial diizinkan",
      restricted: "Penggunaan komersial dibatasi",
      unclear: "Izin penggunaan komersial belum jelas",
    },
    reason: {
      openLicense: "Lisensi terbuka mengizinkan penggunaan komersial.",
      providerTerms:
        "Ketentuan penyedia mengizinkan penggunaan hasil untuk tujuan komersial.",
      nonCommercialLicense:
        "Lisensi model hanya mengizinkan penggunaan nonkomersial.",
      separateLicense:
        "Penggunaan komersial memerlukan lisensi terpisah dari pembuat model.",
      useLimits:
        "Penyedia melarang beberapa penggunaan komersial, seperti untuk film, TV, gim, dan penjualan kembali.",
      communityLicense:
        "Lisensi komunitas menetapkan batasan tambahan. Izin penggunaan komersial belum terkonfirmasi.",
      hostPersonalUse:
        "Ketentuan penyedia hosting hanya mencakup penggunaan pribadi.",
      vendorApproval:
        "Pembuat model hanya memberi izin penggunaan komersial melalui permohonan.",
      termsUnconfirmed: "Kami belum bisa memastikan ketentuan penyedia.",
    },
  },
  label: "Penggunaan komersial",
  checkLicense:
    "Pastikan lisensi model mengizinkan penggunaan yang Anda rencanakan.",
  termsLink: "Hak atas hasil AI",
};
