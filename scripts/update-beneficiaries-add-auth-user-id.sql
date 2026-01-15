-- Actualizare tabela beneficiaries existenta

-- Adaugare coloana auth_user_id daca nu exista
ALTER TABLE beneficiaries ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Index pentru performanta
CREATE INDEX IF NOT EXISTS idx_beneficiaries_auth_user_id ON beneficiaries(auth_user_id);

-- RLS Policy pentru beneficiaries
ALTER TABLE beneficiaries ENABLE ROW LEVEL SECURITY;

-- Sterge policy-urile vechi daca exista
DROP POLICY IF EXISTS "Users can view own beneficiary data" ON beneficiaries;
DROP POLICY IF EXISTS "Users can update own beneficiary data" ON beneficiaries;
DROP POLICY IF EXISTS "Admins can view all beneficiaries" ON beneficiaries;
DROP POLICY IF EXISTS "Admins can manage all beneficiaries" ON beneficiaries;

-- Policy: Utilizatorii pot vedea propriile date
CREATE POLICY "Users can view own beneficiary data"
  ON beneficiaries FOR SELECT
  USING (auth.uid() = auth_user_id);

-- Policy: Utilizatorii pot updata propriile date
CREATE POLICY "Users can update own beneficiary data"
  ON beneficiaries FOR UPDATE
  USING (auth.uid() = auth_user_id);

-- Policy: Admini pot vedea toti beneficiarii
CREATE POLICY "Admins can view all beneficiaries"
  ON beneficiaries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Admini pot manage toti beneficiarii
CREATE POLICY "Admins can manage all beneficiaries"
  ON beneficiaries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
