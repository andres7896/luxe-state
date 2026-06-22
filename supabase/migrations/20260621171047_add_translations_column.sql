-- Add translations JSONB column to properties table
-- This column stores translations for dynamic content (title, location)
-- in a format like: {"en": {"title": "...", "location": "..."}, "de": {"title": "...", "location": "..."}}
-- The base language (Spanish) uses the existing title/location columns directly.

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS translations jsonb DEFAULT '{}';

-- Add a GIN index for efficient JSONB queries
CREATE INDEX IF NOT EXISTS idx_properties_translations ON public.properties USING gin (translations);

COMMENT ON COLUMN public.properties.translations IS 'JSONB column for multi-language translations. Structure: {"locale": {"title": "...", "location": "..."}}. Base language (es) uses the main title/location columns.';
