-- Tabel pentru platforme (șabloane platformă pentru beneficiari)
CREATE TABLE IF NOT EXISTS platform_template (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expiry_date TIMESTAMP WITH TIME ZONE,
  beneficiary_id VARCHAR(10) NOT NULL,
  domain_name VARCHAR(255) NOT NULL UNIQUE,
  domain_id VARCHAR(2) NOT NULL,
  platform_id VARCHAR(10) NOT NULL UNIQUE,
  language VARCHAR(5) DEFAULT 'ro',
  logo_url TEXT,
  status VARCHAR(20) DEFAULT 'Așteptare' CHECK (status IN ('Activ', 'Așteptare', 'Expirat', 'Renunțare')),
  CONSTRAINT fk_beneficiary FOREIGN KEY (beneficiary_id) REFERENCES clients(beneficiary_id) ON DELETE CASCADE
);

-- Index pentru căutări rapide
CREATE INDEX IF NOT EXISTS idx_platform_beneficiary ON platform_template(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_platform_status ON platform_template(status);
CREATE INDEX IF NOT EXISTS idx_platform_domain ON platform_template(domain_name);

-- Comentarii pentru claritate
COMMENT ON TABLE platform_template IS 'Platforme create pentru beneficiari';
COMMENT ON COLUMN platform_template.expiry_date IS 'Data la care platforma expiră';
COMMENT ON COLUMN platform_template.domain_id IS 'Prefix din domeniu (2 litere majuscule)';
COMMENT ON COLUMN platform_template.platform_id IS 'ID platformă format: DomainID-BeneficiaryNumber (ex: HA-01)';
COMMENT ON COLUMN platform_template.status IS 'Starea platformei: Activ/Așteptare/Expirat/Renunțare';
