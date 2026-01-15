-- Adaugă coloana white_label_active pentru control acces White Label
ALTER TABLE platform_template 
ADD COLUMN IF NOT EXISTS white_label_active BOOLEAN DEFAULT false;

-- Index pentru căutări rapide
CREATE INDEX IF NOT EXISTS idx_platform_white_label ON platform_template(white_label_active);

-- Comentariu
COMMENT ON COLUMN platform_template.white_label_active IS 'Activează funcționalitatea White Label (logo custom, branding personalizat)';

-- Actualizează platformele existente (opțional - setează toate pe false implicit)
UPDATE platform_template 
SET white_label_active = false 
WHERE white_label_active IS NULL;
