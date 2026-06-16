-- ============================================================
-- Luxe State — Schema inicial
-- Ejecutar en Supabase SQL Editor o via MCP execute_sql
-- ============================================================

-- 1. Crear tabla
CREATE TABLE IF NOT EXISTS public.properties (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  location        text NOT NULL,
  price           text NOT NULL,
  price_per_month boolean NOT NULL DEFAULT false,
  beds            numeric(4,1) NOT NULL,
  baths           numeric(4,1) NOT NULL,
  size_sq_m       integer NOT NULL,
  image_url       text NOT NULL,
  image_alt       text NOT NULL DEFAULT '',
  type            text NOT NULL CHECK (type IN ('Sale', 'Rent')),
  tags            text[] NOT NULL DEFAULT '{}',
  is_featured     boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 2. Índices de performance
CREATE INDEX IF NOT EXISTS idx_properties_type        ON public.properties (type);
CREATE INDEX IF NOT EXISTS idx_properties_is_featured ON public.properties (is_featured);
CREATE INDEX IF NOT EXISTS idx_properties_created_at  ON public.properties (created_at DESC);
-- Índice compuesto para la query más común: NOT featured, ordenado por created_at
CREATE INDEX IF NOT EXISTS idx_properties_market      ON public.properties (is_featured, created_at DESC);

-- 3. Habilitar RLS
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- 4. Policies
-- SELECT: público (anon + authenticated)
DROP POLICY IF EXISTS "public read properties" ON public.properties;
CREATE POLICY "public read properties"
  ON public.properties
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- INSERT/UPDATE/DELETE: solo usuarios autenticados
DROP POLICY IF EXISTS "auth write properties" ON public.properties;
CREATE POLICY "auth write properties"
  ON public.properties
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) IS NOT NULL)
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);

-- 5. Seed — Featured properties (4)
INSERT INTO public.properties (title, location, price, price_per_month, beds, baths, size_sq_m, image_url, image_alt, type, tags, is_featured) VALUES
(
  'The Glass Pavilion',
  'Beverly Hills, California',
  '$5,250,000',
  false, 5, 4.5, 4200,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCra-FKp81t0_OM8bWD55m2o9OOSnR_v7D0UilyExMImxyIcr9tIMZ2Py3HcC0ra_MtSsBkduMcwxUNKI9_iSXFFr_YRON1SF9hNM3fcYy-uG7N7uusL0Z367WINi1V7_GwfNQx-gsbUqLtzVi4ivFyqFQGb4qBs79bALeSFb6i3_ZnJnI1VVrN-VeZYHjfYyQI5C6zy90N3uxWZpwzIBhNoUDKKQjQ8EOEYPoyPTzhnh6b6AS3dkkFJ8t4xSDC6qjhMrQUoUPnAeM',
  'Luxury modern villa exterior with pool',
  'Sale', ARRAY['Exclusive'], true
),
(
  'Azure Heights Penthouse',
  'Downtown, Vancouver',
  '$3,800,000',
  false, 3, 3, 2100,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDurAGHzg_fpQxFal-obkFVy1Q3WLPdueAQpz0itcQiRV-WfvulnBEDJbNeV8J06q4mX7PTtXYVJjX4-mHVr_khZLZxQ_s8f6fruGqzeqALyMu8wEHRK1EsOs9f4_jPmS7FxcdzrDkR88Wz0GjaPLXkTZRoJQfur59rxYRLi-WYcW-VU_gKS39CPLOMlftvqGvW0IOk5tXgst5mJ4WQM-ICN4vkdel9ido9YFUQga0OI10i6NSe5W4owt33-2YRi_b_ltdZW2QZC5s',
  'Modern interior living room with view',
  'Sale', ARRAY['New Arrival'], true
),
(
  'The Onyx Penthouse',
  'Dubai Marina, UAE',
  '$8,900,000',
  false, 4, 5, 325,
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1000',
  'Modern luxury apartment interior in Dubai',
  'Sale', ARRAY['Exclusive'], true
),
(
  'Villa Paradiso',
  'Amalfi Coast, Italy',
  '$14,000,000',
  false, 6, 6, 460,
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000',
  'Luxury mansion exterior',
  'Sale', ARRAY['Prestigious'], true
);

-- 6. Seed — New in Market properties (14)
INSERT INTO public.properties (title, location, price, price_per_month, beds, baths, size_sq_m, image_url, image_alt, type, tags, is_featured) VALUES
(
  'Modern Family Home',
  '123 Pine St, Seattle',
  '$850,000',
  false, 3, 2, 120,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDuQ9M7U6euA6_cXmYuXnej-N5IuawAW8ds-4G1mzfqmiBc13qXsPhf9_j_zTB8gfEunrBHo8xMsxYwCw_pl8fsxbxRkmyvLR1N9Tiye5ZJG7fwlLn9MwyBanXYhE0emGwp59es1FEyQTRQbmXLUKO74Yj34ZHqrqIkOtMKhP8CmRFvfoHT5LAe10105vUhKNkxIBvtt530nfLigSUTemOOcJMVNmsgactntRJUwOBU_TZzND7BYtDklr8uZcNYlQOK5U74-ufIf-E',
  'Modern white house facade',
  'Sale', '{}', false
),
(
  'Urban Loft',
  '456 Elm Ave, Portland',
  '$3,200',
  true, 1, 1, 85,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB4zNatD3vePhIZAi6OHHJKmamYSgeBNSKjEt32tvkkf4s6aBXCF8R4LNfDfPa9leA0t6N1OKOcP358WwZrnosbCBxSM7EaY2_P7qkx3MinRgmHQn7RvleNTwy8cLigMoR3iv0u83chBVbZYI6BcNMcqv80W-l1pIUgIWZcDIXEqtUatrsojSGfM0lTNDZpkBntBUkRY6NB4ZUymYNYvTHXKbO8NZ6N6uoyuuHqcaRWKzHCNXkOR3p-_EVFAHR8QwijIY_m1mefPZ4',
  'Stylish apartment living room',
  'Rent', '{}', false
),
(
  'Highland Retreat',
  '789 Mountain Rd, Bend',
  '$620,000',
  false, 2, 2, 98,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuARQWC19e7mleUpjb8CWLztEv_svJeRFOaC2i-9r9GctFuX5Barzhfai9wNM1WW8bcGlqdFM32d3KPf7SItom5ijdHOz5rGGQPeT7PlWs8-y9LkfcsHLQqsLxalhxP94XJo76_mAMp7T2dVj3hPKHNzTDLLiS6ujSdSsyo3onxQthp4ZkVE8op92gyTLUUucaGaxO8vJvyhH3HuWB07EPqT1WsW0lr9Of5lUPonjG9eiqE1XiJXTqzXUZQt5JorfPwCO1MioZA_Zro',
  'Cabin in the woods exterior',
  'Sale', '{}', false
),
(
  'Sea View Penthouse',
  '321 Ocean Dr, Miami',
  '$4,500',
  true, 3, 3, 180,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBGq4Phm0uDzCnjHAsnWpYTBVpOds_M6iOsJuRQQA5eUZHkztGgtc7eh_OE6wBeyW1-iZh7yyhROnvvmqkAZ9tyAWFGXk0FG52zU4kZ_EDLA0U0cRszy7byNXTeWe0_hS53SYmtCTEV8Y1AM-WxiIC38UMa15QwFDjXtCGQOxoh35K0Ol_70vfsxm0VqDbaWkr8tcEbLTLy0NXH_GcpGK4lAXizgxYOIlFWGyau-4OIfPZRpjCBDbz_qu3VlN201UUJGiuM9ajVd-U',
  'Bright bedroom with large window',
  'Rent', '{}', false
),
(
  'Central Studio',
  '555 Main St, Chicago',
  '$550,000',
  false, 1, 1, 50,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA1w-Hb1289NqZKon3VK8bpmMiCDYYiAMT5egzTINo9m9wSZRHv-k-1IGTVoL1NT8YeZXJHa87JPNDIPrtrbP7jChHq0ypXF90uByhC6VA9O788_B4FY8JVg4chbWN9bcrn9-9FvVvfZX8Aj60Iqg_C8CsCA9DEnJqi2rJvzmK5UP5z-9XRTRjBneAPCa8iGgGWBD9yYKsziN6vn0ePBDGo3inieQtmbr46W31p6UfQ649XRxTm7ygOY2J-jxW1r0qWs8i97KGpkTE',
  'Cozy apartment interior',
  'Sale', '{}', false
),
(
  'Garden Villa',
  '999 Oak Ln, Austin',
  '$2,800',
  true, 2, 2, 110,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCfGXdY0g51ojSg0GMeTW9ndLY3mpKK3oMtWxo2nwd_dwi1pgn1Boi_ovaDGIFhUA7nwu3WdBch8ZuHxoHu3QfgM5ceAsp8pglRVyCROWNcy9zeDNP2wqLoevyKGcaEyFYHYpIx2KK46nLWthnHiHugmkKw48kJsL8IjMO1bL3T1Zwt8bvQDTTUHTgB3GqZ2RU2asRzF1jVg0rLw3LWXXTq0YF1CsbhlWpYOuCEpH5bB8zkBlbKXR4At_M46AL8rJqn5c6BrPD5PP8',
  'Modern minimalist home exterior',
  'Rent', '{}', false
),
(
  'Manhattan Skyline Suite',
  'New York, NY',
  '$5,500',
  true, 2, 2, 120,
  'https://images.unsplash.com/photo-1502672260266-1c1e52d1590c?auto=format&fit=crop&q=80&w=1000',
  'New York apartment living room',
  'Rent', '{}', false
),
(
  'Palais Royal Apartment',
  'Paris, France',
  '$4,200,000',
  false, 3, 2, 180,
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=1000',
  'Parisian apartment interior',
  'Sale', '{}', false
),
(
  'Oceanview Villa',
  'Phuket, Thailand',
  '$2,900,000',
  false, 5, 4, 350,
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000',
  'Modern villa with pool',
  'Sale', '{}', false
),
(
  'Tokyo Tower Penthouse',
  'Tokyo, Japan',
  '$6,800,000',
  false, 3, 3, 200,
  'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&q=80&w=1000',
  'Minimalist Tokyo apartment',
  'Sale', '{}', false
),
(
  'Silicon Valley Estate',
  'Palo Alto, CA',
  '$9,500,000',
  false, 6, 5.5, 600,
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000',
  'Modern large estate in California',
  'Sale', '{}', false
),
(
  'Alpine Chalet',
  'Zermatt, Switzerland',
  '$4,100,000',
  false, 4, 3, 250,
  'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&q=80&w=1000',
  'Swiss Alps luxury chalet',
  'Sale', '{}', false
),
(
  'Sydney Harbour Flat',
  'Sydney, Australia',
  '$3,500',
  true, 1, 1, 75,
  'https://images.unsplash.com/photo-1522771731535-6c107127926b?auto=format&fit=crop&q=80&w=1000',
  'Sydney apartment bedroom',
  'Rent', '{}', false
),
(
  'Tropical Modernist',
  'Bali, Indonesia',
  '$1,200,000',
  false, 3, 3, 180,
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1000',
  'Modern tropical home in Bali',
  'Sale', '{}', false
);
