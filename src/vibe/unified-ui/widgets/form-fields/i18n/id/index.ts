import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Bulan",
  year: "Tahun",
  numberFormat: "Masukkan angka dengan format {{example}}.",
  choosePercent: "Berapa persen yang Anda maksud?",
  percentEntry: "Masukkan 19 untuk 19%.",
  jsonSyntax: "Masukkan JSON yang valid.",
  companyCurrency: "Mata uang perusahaan",
  ibanWrong:
    "IBAN ini salah ketik. Salin dari rekening koran atau faktur, misalnya {{example}}.",
  emailWrong: "Alamat email berbentuk seperti {{example}}.",
  phoneNoNumber: "Nomor telepon berisi angka, misalnya {{example}}.",
  phoneOdd: "Periksa nomor ini. Nomor telepon berbentuk seperti {{example}}.",
  postcodeOdd:
    "Kode pos di {{country}} berbentuk seperti {{example}}. Periksa, Anda tetap bisa menyimpan.",
  vatWrong: "Ini bukan nomor PPN. Bentuknya seperti {{example}}.",
  vatOdd: "Nomor PPN dari {{country}} berbentuk seperti {{example}}. Periksa.",
  vatNoPrefix:
    "Nomor PPN diawali huruf negara, misalnya {{example}}. Nomor pajak itu hal lain.",
  taxIdName: "Nomor pajak (Tax ID)",
  taxIdHelp: "Seperti yang tertera pada dokumen, misalnya EIN.",
  secondTaxIdHelp: "Nomor pajak kedua, jika ada.",
  zipCode: "Kode ZIP",
  stateName: "Negara bagian",
};
