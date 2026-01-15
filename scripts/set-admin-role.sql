-- Seteaza primul utilizator admin (INLOCUIESTE EMAIL-UL!)
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'INLOCUIESTE_CU_EMAIL_TAU@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
