import type { Languages } from "next-vibe/core/i18n/core/config";

export const PAYROLL_CSV_FIELDS = [
  "employeeRef",
  "costCentreCode",
  "gross",
  "employerSocial",
  "employerHealth",
  "employeeSocial",
  "employeeHealth",
  "incomeTax",
  "otherDeductions",
  "netPayable",
] as const;

export type PayrollCsvField = (typeof PAYROLL_CSV_FIELDS)[number];

export const payrollCsvLabels = {
  en: [
    "Employee ID",
    "Cost center",
    "Gross pay",
    "Employer social insurance",
    "Employer health insurance",
    "Employee social insurance",
    "Employee health insurance",
    "Income tax withheld",
    "Other deductions",
    "Net pay",
  ],
  de: [
    "Personalnummer",
    "Kostenstelle",
    "Bruttolohn",
    "Sozialversicherung Arbeitgeber",
    "Krankenversicherung Arbeitgeber",
    "Sozialversicherung Arbeitnehmer",
    "Krankenversicherung Arbeitnehmer",
    "Lohnsteuer",
    "Sonstige Abzüge",
    "Nettolohn",
  ],
  pl: [
    "Numer pracownika",
    "Centrum kosztów",
    "Wynagrodzenie brutto",
    "Składki społeczne pracodawcy",
    "Składka zdrowotna pracodawcy",
    "Składki społeczne pracownika",
    "Składka zdrowotna pracownika",
    "Zaliczka na podatek dochodowy",
    "Pozostałe potrącenia",
    "Wynagrodzenie netto",
  ],
  es: [
    "Número de empleado",
    "Centro de coste",
    "Salario bruto",
    "Seguridad social a cargo de la empresa",
    "Seguro médico a cargo de la empresa",
    "Seguridad social a cargo del empleado",
    "Seguro médico a cargo del empleado",
    "Retención de IRPF",
    "Otras deducciones",
    "Salario neto",
  ],
  fr: [
    "Matricule",
    "Centre de coûts",
    "Salaire brut",
    "Cotisations sociales patronales",
    "Cotisations santé patronales",
    "Cotisations sociales salariales",
    "Cotisations santé salariales",
    "Impôt prélevé à la source",
    "Autres retenues",
    "Net à payer",
  ],
  it: [
    "Matricola dipendente",
    "Centro di costo",
    "Retribuzione lorda",
    "Contributi previdenziali a carico del datore",
    "Contributi sanitari a carico del datore",
    "Contributi previdenziali a carico del dipendente",
    "Contributi sanitari a carico del dipendente",
    "Ritenuta IRPEF",
    "Altre trattenute",
    "Netto a pagare",
  ],
  sk: [
    "Osobné číslo",
    "Nákladové stredisko",
    "Hrubá mzda",
    "Sociálne poistenie zamestnávateľa",
    "Zdravotné poistenie zamestnávateľa",
    "Sociálne poistenie zamestnanca",
    "Zdravotné poistenie zamestnanca",
    "Preddavok na daň",
    "Ostatné zrážky",
    "Čistá mzda",
  ],
  hi: [
    "कर्मचारी संख्या",
    "लागत केंद्र",
    "सकल वेतन",
    "नियोक्ता का सामाजिक बीमा अंश",
    "नियोक्ता का स्वास्थ्य बीमा अंश",
    "कर्मचारी का सामाजिक बीमा अंश",
    "कर्मचारी का स्वास्थ्य बीमा अंश",
    "काटा गया आयकर",
    "अन्य कटौतियाँ",
    "शुद्ध वेतन",
  ],
  id: [
    "Nomor karyawan",
    "Pusat biaya",
    "Gaji bruto",
    "Iuran jaminan sosial pemberi kerja",
    "Iuran jaminan kesehatan pemberi kerja",
    "Iuran jaminan sosial karyawan",
    "Iuran jaminan kesehatan karyawan",
    "Potongan PPh 21",
    "Potongan lain",
    "Gaji bersih",
  ],
  pt: [
    "Matrícula do funcionário",
    "Centro de custo",
    "Salário bruto",
    "Contribuição previdenciária patronal",
    "Contribuição patronal para saúde",
    "Contribuição previdenciária do funcionário",
    "Contribuição do funcionário para saúde",
    "Imposto de renda retido",
    "Outros descontos",
    "Salário líquido",
  ],
} satisfies Record<
  Languages,
  readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ]
>;

const aliases: Partial<Record<PayrollCsvField, readonly string[]>> = {
  employeeRef: [
    "Employee number",
    "Employee name",
    "Personnel number",
    "Mitarbeiternummer",
    "Nº de empleado",
    "Matricule salarié",
    "NIP",
  ],
  costCentreCode: ["Cost centre", "Cost center code", "Centro de costos"],
  gross: [
    "Gross wages",
    "Gross earnings",
    "Total gross",
    "Gesamtbrutto",
    "Bruttobezüge",
    "Bruttoentgelt",
    "Rémunération brute",
    "Sueldo bruto",
    "Total de proventos",
  ],
  employerSocial: ["Employer social security", "Sozialversicherung AG"],
  employerHealth: ["Krankenversicherung AG"],
  employeeSocial: ["Employee social security", "Sozialversicherung AN"],
  employeeHealth: ["Krankenversicherung AN"],
  incomeTax: [
    "PAYE",
    "Federal income tax withheld",
    "Impuesto sobre la renta retenido",
    "Prélèvement à la source",
    "IRRF",
  ],
  netPayable: [
    "Net wages",
    "Take home pay",
    "Net amount",
    "Nettoauszahlung",
    "Auszahlungsbetrag",
    "Sueldo neto",
    "Valor líquido",
  ],
};

function headerKey(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

const columnNames = new Map(
  PAYROLL_CSV_FIELDS.flatMap((field, index) =>
    [
      field,
      ...(aliases[field] ?? []),
      ...Object.values(payrollCsvLabels).map((labels) => labels[index] ?? ""),
    ]
      .filter(Boolean)
      .map((label): [string, PayrollCsvField] => [headerKey(label), field]),
  ),
);

export function matchPayrollCsvFields(
  headers: readonly string[],
): (PayrollCsvField | undefined)[] {
  const matches = headers.map((header) => columnNames.get(headerKey(header)));
  return matches.map((field) =>
    matches.indexOf(field) === matches.lastIndexOf(field) ? field : undefined,
  );
}

export function hasPayrollCsvFields(
  fields: readonly (PayrollCsvField | undefined)[],
): boolean {
  return PAYROLL_CSV_FIELDS.every(
    (field) => field === "costCentreCode" || fields.includes(field),
  );
}
