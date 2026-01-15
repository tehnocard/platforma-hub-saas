-- Adăugare coloane noi pentru gestionarea ID-ului beneficiarului
ALTER TABLE clients
ADD COLUMN IF NOT EXISTS company_id_prefix TEXT,
ADD COLUMN IF NOT EXISTS beneficiary_number INTEGER;

-- Populare coloane existente cu date din beneficiary_id actual
-- Extrage prefixul (ex: "AC-01" -> "AC")
UPDATE clients
SET company_id_prefix = SPLIT_PART(beneficiary_id, '-', 1)
WHERE company_id_prefix IS NULL AND beneficiary_id IS NOT NULL;

-- Extrage numărul (ex: "AC-01" -> 1)
UPDATE clients
SET beneficiary_number = CAST(SPLIT_PART(beneficiary_id, '-', 2) AS INTEGER)
WHERE beneficiary_number IS NULL AND beneficiary_id IS NOT NULL;

-- Creare index pentru performanță
CREATE INDEX IF NOT EXISTS idx_beneficiary_number ON clients(beneficiary_number);
CREATE INDEX IF NOT EXISTS idx_company_id_prefix ON clients(company_id_prefix);
