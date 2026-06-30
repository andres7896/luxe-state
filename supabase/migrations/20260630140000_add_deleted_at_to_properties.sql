-- Migration to add soft delete support to the properties table
ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- Create an index to improve performance on filtered queries
CREATE INDEX IF NOT EXISTS idx_properties_deleted_at ON public.properties(deleted_at);
