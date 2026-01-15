-- Funcție PostgreSQL pentru insert direct beneficiar
CREATE OR REPLACE FUNCTION insert_beneficiary(
  p_company_name TEXT,
  p_first_name TEXT,
  p_last_name TEXT,
  p_email TEXT,
  p_whatsapp TEXT,
  p_country TEXT,
  p_language TEXT,
  p_beneficiary_id TEXT
)
RETURNS json
LANGUAGE plpgsql
AS $$
DECLARE
  v_result json;
BEGIN
  INSERT INTO beneficiaries (
    company_name,
    first_name,
    last_name,
    email,
    whatsapp,
    country,
    language,
    beneficiary_id
  )
  VALUES (
    p_company_name,
    p_first_name,
    p_last_name,
    p_email,
    p_whatsapp,
    p_country,
    p_language,
    p_beneficiary_id
  )
  RETURNING json_build_object(
    'id', id,
    'beneficiary_id', beneficiary_id,
    'company_name', company_name,
    'email', email
  ) INTO v_result;
  
  RETURN v_result;
END;
$$;
