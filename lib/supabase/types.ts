export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      properties: {
        Row: {
          id: string;
          title: string;
          location: string;
          price: string;
          price_per_month: boolean;
          beds: number;
          baths: number;
          size_sq_m: number;
          image_url: string;
          image_alt: string;
          type: "Sale" | "Rent";
          tags: string[];
          is_featured: boolean;
          slug: string | null;
          lat: number | null;
          lng: number | null;
          created_at: string;
          translations: Json | null;
        };
        Insert: {
          id?: string;
          title: string;
          location: string;
          price: string;
          price_per_month?: boolean;
          beds: number;
          baths: number;
          size_sq_m: number;
          image_url: string;
          image_alt: string;
          type: "Sale" | "Rent";
          tags?: string[];
          is_featured?: boolean;
          slug?: string | null;
          lat?: number | null;
          lng?: number | null;
          created_at?: string;
          translations?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["properties"]["Insert"]>;
      };
      property_images: {
        Row: {
          id: string;
          property_id: string;
          image_url: string;
          image_alt: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          property_id: string;
          image_url: string;
          image_alt?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["property_images"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      toggle_property_featured: {
        Args: {
          p_property_id: string;
        };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
  };
}

// Convenience type matching the existing Property interface shape
export type PropertyRow =
  Database["public"]["Tables"]["properties"]["Row"];

// Translation structure for dynamic property content
export interface PropertyTranslations {
  [locale: string]: {
    title?: string;
    location?: string;
  };
}

// Mapped type for use in components (camelCase, matching existing interface)
export interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  pricePerMonth: boolean;
  beds: number;
  baths: number;
  sizeSqM: number;
  imageUrl: string;
  imageAlt: string;
  type: "Sale" | "Rent";
  tags: string[];
  isFeatured: boolean;
  slug: string | null;
  lat: number | null;
  lng: number | null;
  createdAt: string;
  translations: PropertyTranslations | null;
  images?: PropertyImage[];
}

export interface PropertyImage {
  id: string;
  propertyId: string;
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
}

export function mapRowToProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    price: row.price,
    pricePerMonth: row.price_per_month,
    beds: row.beds,
    baths: row.baths,
    sizeSqM: row.size_sq_m,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    type: row.type,
    tags: row.tags ?? [],
    isFeatured: row.is_featured,
    slug: row.slug,
    lat: row.lat,
    lng: row.lng,
    createdAt: row.created_at,
    translations: row.translations as PropertyTranslations | null,
  };
}

/**
 * Returns the localized title and location for a property.
 * Falls back to the base fields (Spanish) if no translation exists for the locale.
 */
export function localizeProperty(
  property: Property,
  locale: string
): { title: string; location: string } {
  // Base language (es) uses the original fields
  if (locale === 'es' || !property.translations) {
    return { title: property.title, location: property.location };
  }

  const t = property.translations[locale];
  return {
    title: t?.title || property.title,
    location: t?.location || property.location,
  };
}
