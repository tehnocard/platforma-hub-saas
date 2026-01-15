-- Tabel pentru modulele platformei
CREATE TABLE IF NOT EXISTS platform_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id VARCHAR(10) NOT NULL,
  module_name VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT false,
  activated_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT fk_platform FOREIGN KEY (platform_id) REFERENCES platform_template(platform_id) ON DELETE CASCADE,
  CONSTRAINT unique_platform_module UNIQUE (platform_id, module_name)
);

-- Index pentru căutări rapide
CREATE INDEX IF NOT EXISTS idx_modules_platform ON platform_modules(platform_id);
CREATE INDEX IF NOT EXISTS idx_modules_active ON platform_modules(is_active);

-- Comentarii
COMMENT ON TABLE platform_modules IS 'Module active pentru fiecare platformă';
COMMENT ON COLUMN platform_modules.module_name IS 'Nume modul: Clienți, Afiliați, Facturi, etc.';
COMMENT ON COLUMN platform_modules.is_active IS 'Modul activ sau inactiv';

-- Inserare module implicite pentru platforme noi (trigger)
CREATE OR REPLACE FUNCTION create_default_modules()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO platform_modules (platform_id, module_name, is_active, activated_at)
  VALUES 
    (NEW.platform_id, 'Clienți', false, NULL),
    (NEW.platform_id, 'Afiliați', false, NULL),
    (NEW.platform_id, 'Facturi', false, NULL);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_default_modules
AFTER INSERT ON platform_template
FOR EACH ROW
EXECUTE FUNCTION create_default_modules();
