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
          created_at: string;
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
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["properties"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

// Convenience type matching the existing Property interface shape
export type PropertyRow =
  Database["public"]["Tables"]["properties"]["Row"];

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
  createdAt: string;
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
    createdAt: row.created_at,
  };
}
