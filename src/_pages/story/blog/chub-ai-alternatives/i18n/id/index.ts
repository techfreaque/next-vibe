import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif Chub AI untuk Roleplay dan Kartu Karakter",
    description:
      "Bandingkan alternatif Chub AI untuk roleplay di browser, impor kartu karakter, opsi gratis, dan aplikasi yang mendukung model lokal.",
    category: "Perbandingan",
    imageAlt: "Perbandingan alternatif Chub AI untuk roleplay karakter",
    keywords:
      "alternatif Chub AI, Chub AI alternative, situs seperti Chub AI, alternatif chub.ai, alternatif Chub Venus, chat kartu karakter, AI karakter tanpa sensor, roleplay lorebook, alternatif aplikasi Chub AI, Janitor AI vs Chub, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Perbandingan",
    readTime: "9 menit baca",
    title: "Alternatif Chub AI untuk roleplay karakter",
    subtitle:
      "{{count}} alternatif plus {{appName}}, dicek di halaman harga, filter dan bantuan masing-masing pada {{date}}.",
  },
  intro: {
    lead: "Coba Janitor AI atau Character Tavern kalau ingin mencari karakter dan langsung mengobrol. Kalau sudah punya kartu Chub dalam format PNG atau JSON, Anda bisa mengimpornya ke SillyTavern atau RisuAI dan memilih model sendiri.",
    p2: "Jadi, ke mana karakter Anda dibawa? Setiap opsi di bawah dicek di halamannya sendiri pada {{date}}. Kami salah satunya, dan kami sebut juga di mana Chub masih unggul.",
  },
  subject: {
    title: "Chub AI saat ini",
    intro:
      "Isi dokumentasi Chub sendiri, plus laporan reviewer independen soal paywall-nya.",
    plans:
      "Harga: {{plans}} untuk model milik Chub dengan pesan tanpa batas, menurut dokumentasi Chub. Reviewer melaporkan pembayaran kartu dihapus pada 2026 dan paketnya dibayar dengan kripto.",
    filter:
      "Filter: Chub menyebut dirinya tanpa sensor dan tidak membatasi karakter. Kartu diberi tag SFW atau NSFW, dan pencarian NSFW diblokir di beberapa wilayah.",
    privacy:
      "Privasi: Chub menyatakan model Mars tidak dilatih dengan chat Chub. Kalau Anda memakai backend sendiri, kebijakan penyedia itu berlaku untuk semua yang Anda kirim.",
    extra:
      "Jalur gratis: beberapa pesan uji coba dan jatah harian kecil di model dasar, atau sambungkan API key atau model lokal Anda sendiri.",
  },
  why: {
    title: "Kenapa orang mencari yang lain",
    intro: "Tiga alasan ini muncul terus.",
    paywall:
      "Paywall-nya bergeser. Paket Mercury yang lebih murah dihapus, chat gratis dibatasi per hari dengan swipe ikut dihitung, dan checkout jadi khusus kripto.",
    mobile:
      "Tidak ada aplikasi resmi. Listing iOS Chub sudah hilang dan kini aplikasi tiruan memakai namanya.",
    setup:
      "Ribet di awal. Sesi yang bagus masih menuntut Anda paham preset, model dan pengaturan konteks.",
  },
  criteria: {
    title: "Yang perlu dicek sebelum pindah",
    intro: "Lima pertanyaan menentukan ke mana karakter Anda berlabuh.",
    one: "Kartu: bisakah kartu PNG atau JSON dari Chub diimpor, atau harus dibuat ulang?",
    two: "Memori: lorebook, fakta yang disematkan atau ringkasan yang menjaga cerita panjang tetap konsisten.",
    three:
      "Filter: konten dewasa apa yang diizinkan tiap paket, dan apakah ada verifikasi usia.",
    four: "Harga: jatah gratis, paket tetap atau bayar per pesan, dan cara bayarnya.",
    five: "Perangkat: browser, aplikasi ponsel atau instalasi lokal yang Anda rawat sendiri.",
  },
  table: {
    title: "Semuanya dalam satu tabel",
  },
  us: {
    title: "{{appName}}: karakter di model mana pun",
    intro:
      "{{modelCount}} model chat dalam satu chat. Karakter Anda tetap, model di baliknya bisa berganti per pesan.",
    models:
      "Katalog saat ini memuat {{totalModels}} model: {{modelCount}} untuk chat ({{uncensored}} tanpa sensor, {{mainstream}} arus utama, dan {{open}} terbuka) serta {{mediaCount}} untuk gambar, video, musik, sintesis suara, dan transkripsi. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan opini politik yang berlawanan.",
    fit: "Karakter: mulai skill roleplay atau buat karakter sendiri sebagai skill, lalu bagikan atau simpan secara privat. Memori membawa fakta lintas chat.",
    privacy:
      "Privasi: chat incognito tersimpan di penyimpanan lokal browser Anda, tanpa akun.",
    price:
      "Harga: {{guestCredits}} kredit gratis per bulan tanpa akun, {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter. Paket: {{planList}}, bayar dengan kartu atau kripto. Paket kredit menambah saldo langganan aktif.",
    api: "API: model yang sama lewat endpoint yang kompatibel dengan OpenAI dan Anthropic. Pembelian apa pun membukanya.",
    weak: "Keunggulan Chub ada pada koleksi kartunya yang jauh lebih besar dan lorebook yang aktif lewat kata kunci. Impor kartu kami memindahkan karakternya saja. Masukkan sendiri latar cerita yang penting ke deskripsi.",
    ownLink: "Lihat {{ownModel}}",
    skillLink: "Mulai skill roleplay",
  },
  list: {
    title: "Alternatif yang terdokumentasi, satu per satu",
    intro:
      "Platform dengan profil lengkap di data perbandingan kami, dicek di halaman masing-masing. Sisanya ada di tabel di atas.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Model:",
    filter: "Filter:",
    price: "Harga:",
    priceValue: "Paket gratis: {{free}}. Berbayar: {{plans}}.",
    pro: "Kelebihan:",
    con: "Kekurangan:",
    forWho: "Pilih ini jika:",
    versusLink: "{{appName}} vs {{name}}: perbandingan lengkap",
    visit: "Kunjungi {{name}}",
  },
  stay: {
    title: "Kapan Chub masih pilihan tepat",
    intro: "Kadang yang asli memang lebih menguntungkan.",
    one: "Anda ingin perpustakaan publik terbesar berisi kartu dan lorebook komunitas di satu tempat.",
    two: "Anda sudah menjalankan backend sendiri. Chub bisa jadi front end gratis untuknya.",
    three:
      "Anda memang bayar pakai kripto dan ingin pesan tanpa batas dalam satu paket tetap.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Apa alternatif Chub AI terbaik?",
      a: "Tergantung apa yang Anda rindukan. Perpustakaan karakter besar di browser: Janitor AI atau Character Tavern. Kendali penuh dengan kartu dan lorebook sendiri: SillyTavern atau RisuAI. Teman AI yang mengingat Anda: Kindroid atau Nomi. Karakter di model tanpa sensor, terbuka dan mainstream dari satu saldo: {{appName}}.",
    },
    free: {
      q: "Adakah alternatif Chub AI yang gratis?",
      a: "Ada. Perchance dan Character Tavern gratis di browser. SillyTavern, RisuAI dan KoboldCpp adalah software gratis, Anda hanya bayar modelnya atau menjalankannya secara lokal. {{appName}} memberi {{guestCredits}} kredit gratis per bulan tanpa akun dan {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter.",
    },
    filter: {
      q: "Alternatif Chub mana yang mengizinkan roleplay NSFW?",
      a: "Janitor AI, CrushOn, SpicyChat dan Venice mengizinkan teks dewasa sesuai ketentuan masing-masing, biasanya setelah verifikasi usia. Character.AI tidak. Di {{appName}}, model tanpa sensor terbuka setelah konfirmasi 18+ satu kali. Semua layanan tetap melarang konten yang melibatkan anak di bawah umur.",
    },
    privacy: {
      q: "Alternatif mana yang menjaga roleplay saya tetap privat?",
      a: "Setup lokal: SillyTavern atau KoboldCpp dengan model di PC Anda sendiri tidak pernah mengirim satu kata pun keluar. Untuk yang di-hosting, chat incognito {{appName}} tersimpan di penyimpanan lokal browser Anda. Model yang di-hosting tetap melihat pesan yang dijawabnya.",
    },
    move: {
      q: "Bisakah karakter Chub saya dipindahkan?",
      a: "Bisa, kalau Anda sudah punya file kartu (.png atau .json). Dokumentasi Chub tidak menjelaskan cara mengunduhnya. Coba cari di halaman karakter. SillyTavern, RisuAI dan Agnaistic bisa langsung mengimpor file itu. Di {{appName}}, masuk ke akun, buat skill, lalu pilih Impor kartu. Kartu V1, V2 dan V3 membawa nama, deskripsi, kepribadian, skenario, pesan pertama, contoh dialog dan tag. Gambar PNG jadi avatar. Lorebook, sapaan alternatif dan skrip tetap di file asal. Semua karakter bisa diekspor sebagai kartu V2.",
    },
  },
  cta: {
    title: "Karakter Anda. Model apa pun.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Mulai roleplay dan ganti model saat cerita membutuhkannya.",
    start: "Mulai roleplay",
    chat: "Buka chat incognito",
  },
};
