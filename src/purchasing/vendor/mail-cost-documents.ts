/**
 * What a vendor's mailed documents pay for. Kept outside the schema module so
 * client widgets can import it without pulling in the database driver.
 */
export const VENDOR_MAIL_COST_DOCUMENTS = [
  "prepaidFunding",
  "supplierExpense",
] as const;
