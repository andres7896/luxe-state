-- ============================================================
-- Migración para Roles de Usuario
-- ============================================================

-- 1. Crear tabla user_roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'user', 'agent', 'broker', 'viewer')) DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Habilitar RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Crear función de validación de administrador para usar en políticas
-- Esta función chequea si el usuario que ejecuta la consulta es admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

-- 4. Policies
-- Users can read their own role
DROP POLICY IF EXISTS "Users can read own role" ON public.user_roles;
CREATE POLICY "Users can read own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can read all roles
DROP POLICY IF EXISTS "Admins can read all roles" ON public.user_roles;
CREATE POLICY "Admins can read all roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Admins can insert/update/delete all roles
DROP POLICY IF EXISTS "Admins can modify all roles" ON public.user_roles;
CREATE POLICY "Admins can modify all roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. Trigger para asignar rol por defecto a nuevos usuarios
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user');
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- IMPORTANTE: Para que el primer admin sea creado, se debe actualizar manualmente
-- en la base de datos o ejecutar:
-- INSERT INTO public.user_roles (user_id, role) VALUES ('ID_DEL_USUARIO', 'admin') ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- 6. Función para obtener usuarios con sus roles (Solo Admins)
CREATE OR REPLACE FUNCTION public.get_users_with_roles()
RETURNS TABLE (
  id uuid,
  email varchar,
  raw_user_meta_data jsonb,
  role text,
  created_at timestamptz
)
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT 
    u.id, 
    u.email::varchar, 
    u.raw_user_meta_data, 
    COALESCE(ur.role, 'user') as role, 
    u.created_at
  FROM auth.users u
  LEFT JOIN public.user_roles ur ON u.id = ur.user_id
  WHERE public.is_admin();
$$;
