import { createClient } from "./server";
import { mapRowToProperty, type Property } from "./types";

const PAGE_SIZE = 6;

interface GetPropertiesOptions {
  page?: number;
  pageSize?: number;
  featured?: boolean;
  location?: string;
  type?: string;
  style?: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  minBaths?: number;
  amenities?: string[];
}

interface PaginatedResult {
  properties: Property[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

/**
 * Fetches paginated properties from Supabase.
 * Uses server-side client (SSR) — call only from Server Components or Route Handlers.
 */
export async function getProperties(
  options: GetPropertiesOptions = {}
): Promise<PaginatedResult> {
  const { page = 1, pageSize = PAGE_SIZE, featured, location, type, style, minPrice, maxPrice, minBeds, minBaths, amenities } = options;
  const supabase = await createClient();

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (typeof featured === "boolean") {
    query = query.eq("is_featured", featured);
  }
  
  if (location) {
    query = query.or(`location.ilike.%${location}%,title.ilike.%${location}%`);
  }
  
  if (type && type !== "All") {
    query = query.eq("type", type);
  }

  if (style && style !== "Any Type") {
    query = query.eq("property_style", style);
  }

  if (minPrice) {
    query = query.gte("price_numeric", minPrice);
  }

  if (maxPrice) {
    query = query.lte("price_numeric", maxPrice);
  }
  
  if (minBeds) {
    query = query.gte("beds", minBeds);
  }
  
  if (minBaths) {
    query = query.gte("baths", minBaths);
  }

  if (amenities && amenities.length > 0) {
    query = query.contains("tags", amenities);
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    console.error("[getProperties] Supabase error:", error.message);
    return { properties: [], totalCount: 0, totalPages: 0, currentPage: page };
  }

  const totalCount = count ?? 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    properties: (data ?? []).map(mapRowToProperty),
    totalCount,
    totalPages,
    currentPage: page,
  };
}

/**
 * Fetches all featured properties (no pagination).
 */
export async function getFeaturedProperties(): Promise<Property[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("is_featured", true)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[getFeaturedProperties] Supabase error:", error.message);
    return [];
  }

  return (data ?? []).map(mapRowToProperty);
}

/**
 * Fetches a single property by its slug, including its images.
 */
export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("properties")
    .select(`
      *,
      property_images (
        id,
        property_id,
        image_url,
        image_alt,
        sort_order
      )
    `)
    .eq("slug", slug)
    .is("deleted_at", null)
    .single() as any;

  if (error) {
    console.error(`[getPropertyBySlug] Supabase error for slug ${slug}:`, error.message);
    return null;
  }

  if (!data) return null;

  const property = mapRowToProperty(data);
  property.images = data.property_images?.map((img: any) => ({
    id: img.id,
    propertyId: img.property_id,
    imageUrl: img.image_url,
    imageAlt: img.image_alt,
    sortOrder: img.sort_order,
  })).sort((a: any, b: any) => a.sortOrder - b.sortOrder) || [];

  return property;
}
