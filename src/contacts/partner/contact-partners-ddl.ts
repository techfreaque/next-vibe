/**
 * contact_partners DDL for PGlite unit tests that build their own schema.
 * Mirrors src/contacts/db.ts (without foreign keys). Vendors are rows with
 * is_vendor = true, so tests insert suppliers here.
 */
export const CONTACT_PARTNERS_TEST_DDL = `
  CREATE TABLE IF NOT EXISTS contact_partners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL,
    kind text DEFAULT 'enums.partnerKind.company' NOT NULL,
    parent_id uuid,
    address_type text DEFAULT 'enums.partnerAddressType.contact' NOT NULL,
    name text NOT NULL,
    salutation text,
    first_name text,
    last_name text,
    code text,
    job_title text,
    email text,
    phone text,
    website text,
    vat_number text,
    tax_id text,
    registration_number text,
    e_invoice_reference text,
    address_line1 text,
    address_line2 text,
    city text,
    region text,
    postal_code text,
    country text,
    language text,
    is_customer boolean DEFAULT false NOT NULL,
    is_vendor boolean DEFAULT false NOT NULL,
    default_currency text,
    customer_payment_terms_days integer,
    vendor_payment_terms_days integer,
    customer_payment_terms_id uuid,
    vendor_payment_terms_id uuid,
    pricelist_id uuid,
    iban text,
    bic text,
    default_tax_rate_id uuid,
    reverse_charge_services boolean DEFAULT false NOT NULL,
    bank_counterparty_names jsonb DEFAULT '[]'::jsonb NOT NULL,
    tags jsonb DEFAULT '[]'::jsonb NOT NULL,
    notes text,
    is_active boolean DEFAULT true NOT NULL,
    user_id uuid,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
`;
