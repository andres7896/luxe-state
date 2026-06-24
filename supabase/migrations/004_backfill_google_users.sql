-- ============================================================
-- Migración para actualizar usuarios antiguos de Google
-- ============================================================

-- 1. Eliminar usuarios de GitHub ("como si nunca se hubieran registrado")
-- Al borrar de auth.users, se eliminan en cascada sus identidades y cualquier otro rastro en auth.
DELETE FROM auth.users 
WHERE id IN (
  SELECT user_id 
  FROM auth.identities 
  WHERE provider = 'github'
);

-- 2. Asignar el rol 'user' a todos los usuarios de Google
-- Usamos auth.identities que es 100% seguro para saber qué proveedor usaron.
-- Si el trigger del archivo 003 ya les había asignado el rol, el ON CONFLICT evitará duplicados.
INSERT INTO public.user_roles (user_id, role)
SELECT DISTINCT user_id, 'user'
FROM auth.identities
WHERE provider = 'google'
ON CONFLICT (user_id) DO NOTHING;
