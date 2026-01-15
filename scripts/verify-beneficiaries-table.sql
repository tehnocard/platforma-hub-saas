-- Script pentru verificarea și recrearea tabelei beneficiaries
-- Rulează acest script în Supabase SQL Editor pentru a rezolva problema de schema cache

-- Verifică dacă tabela există și șterge-o (opțional, folosește doar dacă vrei să o recreezi)
-- DROP TABLE IF EXISTS beneficiaries;

-- Creează tabela beneficiaries cu structura corectă
CREATE TABLE IF NOT EXISTS beneficiaries (
  id BIGSERIAL PRIMARY KEY,
  company_name TEXT NOT NULL,
  admin_first_name TEXT NOT NULL,
  admin_last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  country TEXT NOT NULL,
  language TEXT NOT NULL,
  beneficiary_custom_id TEXT UNIQUE NOT NULL,
  platform_name TEXT,
  platform_custom_id TEXT,
  platform_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Verifică coloanele existente
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'beneficiaries'
ORDER BY ordinal_position;
