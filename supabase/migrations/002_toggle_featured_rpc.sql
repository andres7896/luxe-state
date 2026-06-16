-- Create a SECURITY DEFINER function to allow public users to toggle the featured flag
CREATE OR REPLACE FUNCTION toggle_property_featured(p_property_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.properties
  SET is_featured = NOT is_featured
  WHERE id = p_property_id;
END;
$$;

-- Grant execute permission to both anon and authenticated roles
GRANT EXECUTE ON FUNCTION toggle_property_featured(uuid) TO anon, authenticated;
