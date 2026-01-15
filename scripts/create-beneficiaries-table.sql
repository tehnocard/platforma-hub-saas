-- Creare tabel beneficiaries pentru hub-saas-factory
CREATE TABLE IF NOT EXISTS beneficiaries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  admin_first_name TEXT NOT NULL,
  admin_last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  whatsapp_phone TEXT,
  country TEXT NOT NULL,
  language TEXT NOT NULL,
  beneficiary_custom_id TEXT UNIQUE,
  platform_name TEXT,
  platform_custom_id TEXT,
  platform_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pentru performanță
CREATE INDEX IF NOT EXISTS idx_beneficiaries_email ON beneficiaries(email);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_custom_id ON beneficiaries(beneficiary_custom_id);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_company ON beneficiaries(company_name);

-- Comentarii pentru documentație
COMMENT ON TABLE beneficiaries IS 'Tabel pentru înregistrarea beneficiarilor în hub-saas-factory';
COMMENT ON COLUMN beneficiaries.beneficiary_custom_id IS 'ID generat automat format din primele 2 litere majuscule + număr consecutiv (ex: BI01)';
