-- Clean up duplicate properties (if any exist) keeping only the first one inserted
DELETE FROM public.properties p1
USING public.properties p2
WHERE p1.id > p2.id
  AND p1.title = p2.title
  AND p1.location = p2.location;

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
