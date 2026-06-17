// Script para ejecutar el SQL en Supabase via Management API
// Necesita SUPABASE_ACCESS_TOKEN (personal access token)
const https = require('https');
const fs = require('fs');

const projectId = 'anugeeeodtxqfzwjwqtb';

const sql = `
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

ALTER TABLE public.properties 
  ADD COLUMN IF NOT EXISTS slug text UNIQUE,
  ADD COLUMN IF NOT EXISTS lat numeric(10,6),
  ADD COLUMN IF NOT EXISTS lng numeric(10,6);

UPDATE public.properties 
  SET slug = lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')) 
  WHERE slug IS NULL;

CREATE TABLE IF NOT EXISTS public.property_images (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id     uuid REFERENCES public.properties(id) ON DELETE CASCADE,
  image_url       text NOT NULL,
  image_alt       text NOT NULL DEFAULT '',
  sort_order      integer NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Seed some default images for properties that don't have any in property_images
INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, image_url, image_alt, 0
FROM public.properties
WHERE NOT EXISTS (
  SELECT 1 FROM public.property_images WHERE property_images.property_id = properties.id
);
`;

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('ERROR: SUPABASE_ACCESS_TOKEN env var not set');
  console.log('Get your personal access token from: https://supabase.com/dashboard/account/tokens');
  process.exit(1);
}

const data = JSON.stringify({ query: sql });

const options = {
  hostname: 'api.supabase.com',
  path: `/v1/projects/${projectId}/database/query`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', body);
  });
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
