-- إضافة عمود default_language إلى جدول platform_template
ALTER TABLE platform_template
ADD COLUMN IF NOT EXISTS default_language VARCHAR(5) DEFAULT 'ro';

-- إضافة تعليق
COMMENT ON COLUMN platform_template.default_language IS 'اللغة الافتراضية للمنصة (رمز ISO 639-1)';

-- تحديث السجلات الموجودة بلغة افتراضية
UPDATE platform_template
SET default_language = 'ro'
WHERE default_language IS NULL;
