// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "Alamat email",
  missing: "Mohon isi alamat email Anda.",
  invalid: "Mohon isi alamat email yang benar.",
};
const passwordMissing = "Mohon isi kata sandi Anda.";
const checkInput = "Mohon periksa isian Anda lalu coba lagi.";
const unsaved = "Perubahan Anda belum tersimpan.";

export const translations = {
  env: {
    appDescription:
      "Platform AI untuk usaha dan kantor pemerintah. Buat alat sendiri dengan kata-kata Anda, di server kami atau server Anda.",
    group: { name: "Vibewerk" },
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Sebutkan kebutuhan Anda. AI membuatkan alatnya.",
        footer: {
          feedbackBody:
            "Menemukan kesalahan, ada fitur yang kurang, atau punya saran? Tulis kepada kami.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Sudah dicek di program",
        usedTools_other: "Sudah dicek di program",
        usedToolsIn_one: "Sudah dicek di program",
        usedToolsIn_other: "Sudah dicek di program",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Selesai" } } },
  },
  "messenger/greeting": {
    hey: "Halo,",
    heyNamed: "Halo {{fullName}},",
    hi: "Halo,",
    hiNamed: "Halo {{fullName}},",
    hello: "Halo,",
    helloNamed: "Halo {{fullName}},",
  },
  "user/public/login": {
    title: "Masuk",
    description:
      "Di akun Anda terlihat sudah sejauh mana pemasangan Anda, dan faktur Anda ada di sana.",
    actions: { submit: "Masuk", submitting: "Sedang masuk…" },
    fields: {
      email: {
        label: email.label,
        description: "Alamat yang Anda pakai saat membuat akun.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "Kata sandi",
        description: "Kata sandi yang Anda pilih saat membuat akun.",
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "Biarkan saya tetap masuk" },
    },
    footer: { createAccount: "Belum punya akun? Buat sekarang" },
    twoFactorStep: {
      helper: "Masukkan kode 6 angka dari aplikasi autentikator Anda.",
      recoveryHelper:
        "Masukkan salah satu kode pemulihan. Tiap kode hanya berlaku sekali.",
    },
    errors: {
      pendingEmail: "Mohon konfirmasi alamat email Anda sebelum masuk.",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: { description: "Anda sudah masuk.", message: "Anda sudah masuk." },
  },
  "user/public/signup": {
    form: {
      title: "Buat akun",
      description: "Satu akun untuk pesanan, faktur, dan pemasangan Anda.",
    },
    fields: {
      privateName: {
        label: "Nama Anda",
        description: "Begini kami akan menyapa Anda.",
        placeholder: "Nama lengkap",
        validation: {
          required: "Mohon isi nama Anda.",
          maxLength: "Maksimal 100 karakter.",
        },
      },
      email: {
        label: email.label,
        description:
          "Dipakai untuk masuk. Kami kirim kode untuk mengonfirmasinya.",
        placeholder: "name@example.com",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description:
          "Minimal 8 karakter, dengan huruf besar, huruf kecil, dan angka.",
        placeholder: "Pilih kata sandi",
        validation: { required: passwordMissing },
      },
      confirmPassword: {
        validation: { required: "Mohon ulangi kata sandi Anda." },
      },
      acceptTerms: {
        descriptionPrefix: "Mohon baca",
        validation: {
          required:
            "Mohon setujui Ketentuan Layanan dan nyatakan bahwa Anda berusia minimal 13 tahun.",
        },
      },
    },
    confirmation: {
      title: "Silakan cek email Anda",
      description:
        "Selesaikan pembuatan akun dengan kode atau tautan di email kami.",
      invalid:
        "Kode atau tautannya salah atau sudah kedaluwarsa. Silakan minta kode baru.",
      expired:
        "Pendaftaran ini sudah kedaluwarsa. Silakan mulai lagi untuk mendapat kode baru.",
      microsoftDelay:
        "Saat ini Outlook dan Hotmail terlambat mengantar email kami. Mohon cek folder spam atau pakai alamat lain. Kode baru menggantikan yang lama.",
      bouncePolicy:
        "Penyedia email Anda menolak pesan kami. Silakan pakai alamat lain.",
    },
    reminder: {
      subject: "Mohon konfirmasi alamat email Anda untuk {{appName}}",
      hint: "Anda sudah mulai membuat akun di {{appName}}. Tinggal konfirmasi alamat email Anda. Setelah itu Anda bisa memesan dan melihat sudah sejauh mana pemasangan Anda.",
      button: "Konfirmasi alamat email",
    },
    errors: {
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
  },
  "user/public/verify-email": {
    creditsPrompt: {
      description:
        "Buka tautan di email kami. Sementara itu akun Anda tetap bisa dipakai.",
    },
    accountChallenge: {
      notice:
        "Konfirmasi alamat email {{email}}. Sementara itu akun Anda tetap bisa dipakai.",
    },
    email: {
      body: "Mohon konfirmasi alamat ini. Ke sinilah kami mengirim faktur dan kabar soal pemasangan Anda.",
      subject: "Konfirmasi email Anda untuk {{appName}}",
      newsletter:
        "Tautan ini juga mengonfirmasi langganan buletin Anda. Setelah masuk, Anda bisa mengecek apakah bonusnya sudah masuk ke akun.",
      reminder: {
        body: "Mohon konfirmasi alamat akun {{appName}} Anda lewat tautan di bawah.",
        subject: "Email Anda belum dikonfirmasi?",
        previewText: "Gunakan tautan untuk mengonfirmasi alamat email Anda.",
      },
    },
  },
  "vibe/ui/locale-picker": {
    description: "Pilih bahasa Anda, dan negara Anda untuk pajak dan faktur.",
    regionHint: "Menampilkan yang cocok untuk negara Anda.",
    noResults: "Negara tidak ditemukan. Silakan coba nama lain.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "Yang perlu diketahui pelanggan" },
      purchasePrice: {
        description:
          "Isi jumlah yang Anda bayar per satuan sebelum pajak. Harga ini dipakai untuk memperkirakan biaya yang belum tercatat.",
      },
    },
  },
  "chart-of-accounts/datev": {
    numbersTitle: "Nomor dari akuntan Anda",
    numbersHint:
      "Minta kedua nomor ke konsultan pajak Anda. Cukup diisi sekali.",
    accountLengthHint:
      "Biasanya 4. Pilih lebih banyak hanya jika akuntan Anda memintanya.",
    accountsTitle: "Akun yang tidak dikenal akuntan Anda",
    accountsHint:
      "Pembukuan Anda punya beberapa akun sendiri. Tentukan sekali akun DATEV untuk masing-masing. Kalau ragu, tanyakan ke akuntan Anda.",
    missingNumbers: "Kedua nomor dari akuntan Anda belum ada.",
    billsWithoutFile:
      "Tagihan tanpa dokumen: {{count}}. Akuntan Anda akan memintanya.",
    separateTax:
      "Entri yang pajaknya tidak cocok dengan jumlahnya: {{count}}. Diserahkan baris demi baris. Beri tahu akuntan Anda.",
    ready: "File sudah siap. Simpan lalu kirim ke konsultan pajak Anda.",
    importSection: "Jurnal dari akuntan Anda",
    importSectionHint:
      "Akuntan Anda mengirim file DATEV berisi jurnal penutup atau gaji? Periksa di sini, lalu catat.",
  },
  contacts: {
    widget: {
      mainAddressHint:
        "Faktur pelanggan memakai alamat ini, kecuali Anda menambahkan alamat penagihan terpisah.",
      nextFirstSale:
        "Kontak sudah tersimpan. Sekarang Anda bisa membuat penawarannya.",
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Total mencakup seluruh perusahaan. Pencarian dan penyaring tidak mengubahnya.",
    },
  },
  expenses: {
    enums: { reportScope: { toApprove: "Menunggu persetujuan Anda" } },
    widget: {
      approvalQueue:
        "Daftar ini berisi klaim yang bisa Anda setujui. Klaim Anda sendiri ada di bagian “{{mine}}”.",
      unnamedApprover:
        "Orang yang berwenang dapat memeriksa klaim ini. Tanyakan siapa yang mengurus pengeluaran di perusahaan Anda.",
    },
    create: { widget: { titleHelp: "Tulis untuk apa Anda membayar." } },
    submit: {
      success: { description: "Klaim Anda menunggu persetujuan." },
      widget: {
        consequence:
          "Kirim klaim untuk diperiksa. Jika dikembalikan, Anda bisa mengubahnya.",
      },
    },
    repayment: {
      explain:
        "Tandai setelah Anda membayar jumlah yang tertera. Tanggal pembayaran akan disimpan. Pencatatan di pembukuan bisa Anda lakukan terpisah.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Pemberitahuan tentang pekerjaan dan akun Anda. Yang terbaru dan belum dibaca ada di atas.",
      },
    },
  },
  "contact/tickets": {
    email: { reply: { notice: "Tim dukungan sudah membalas tiket Anda." } },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextSend:
        "Penawaran sudah disimpan. Kirim lewat email, atau catat bahwa Anda sudah mengirimnya dengan cara lain.",
      nextAcceptDraft:
        "Penawaran sudah disimpan. Kalau pelanggan sudah setuju, Anda bisa langsung membuat pesanan.",
    },
  },
  projects: {
    widget: {
      minutesHelp: "Isi jumlah menit yang Anda kerjakan, misalnya 45.",
      emptyTasksHint:
        "Beri nama tugas pertama Anda. Tenggat tersendiri bisa diatur di rincian tambahan.",
    },
    projectCreate: {
      description:
        "Beri nama proyek Anda dan isi tanggal selesai kalau sudah tahu.",
      success: {
        description: "Sekarang Anda bisa menambahkan tugas untuk proyek ini.",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      saved:
        "{{count}} ukuran tersimpan dengan harga jual masing-masing. Sekarang Anda bisa mengisi stok tiap ukuran.",
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
