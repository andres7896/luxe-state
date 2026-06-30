'use server';

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

// Type definitions
export type UserWithRole = {
  id: string;
  email: string;
  raw_user_meta_data: any;
  role: string;
  created_at: string;
};

export type Property = {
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
  type: string;
  tags: string[];
  is_featured: boolean;
  created_at: string;
  description?: string;
  year_built?: number;
  parking_spaces?: number;
  slug?: string;
  lat?: number;
  lng?: number;
};

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch (error) {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
}

// 1. Get all users
export async function getUsers(): Promise<UserWithRole[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("get_users_with_roles");

  if (error) {
    console.error("Error fetching users:", error);
    return [];
  }

  return data as UserWithRole[];
}

// 2. Change user role
export async function changeUserRole(userId: string, newRole: string) {
  const supabase = await getSupabase();
  
  const { error } = await supabase
    .from("user_roles")
    .upsert({ user_id: userId, role: newRole }, { onConflict: 'user_id' });

  if (error) {
    console.error("Error changing role:", error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/users');
  return { success: true };
}

// 3. Get all properties
export async function getProperties(): Promise<Property[]> {
  const supabase = await getSupabase();
  
    const { data, error } = await supabase
    .from("properties")
    .select("id, title, location, price, type, is_featured, created_at")
    .is("deleted_at", null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching properties:", error);
    return [];
  }

  return data as Property[];
}

// 4. Create property
export async function createProperty(data: any, gallery: any[]) {
  const supabase = await getSupabase();
  
  // Create slug if not provided
  if (!data.slug && data.title) {
    data.slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  const { data: newProperty, error } = await supabase
    .from("properties")
    .insert([data])
    .select()
    .single();

  if (error) {
    console.error("Error creating property:", error);
    return { success: false, error: error.message };
  }

  // Insert gallery images if any
  if (gallery && gallery.length > 0) {
    const imagesToInsert = gallery.map((img, idx) => ({
      property_id: newProperty.id,
      image_url: img.url,
      image_alt: img.alt || '',
      sort_order: idx
    }));
    
    const { error: galleryError } = await supabase
      .from("property_images")
      .insert(imagesToInsert);
      
    if (galleryError) {
      console.error("Error creating gallery:", galleryError);
    }
  }

  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  return { success: true, id: newProperty.id };
}

// 5. Update property
export async function updateProperty(id: string, data: any, gallery: any[]) {
  const supabase = await getSupabase();
  
  const { error } = await supabase
    .from("properties")
    .update(data)
    .eq('id', id);

  if (error) {
    console.error("Error updating property:", error);
    return { success: false, error: error.message };
  }

  // Update gallery: for simplicity, delete existing and insert new
  // Only if gallery is provided
  if (gallery !== undefined) {
    await supabase.from("property_images").delete().eq('property_id', id);
    
    if (gallery.length > 0) {
      const imagesToInsert = gallery.map((img, idx) => ({
        property_id: id,
        image_url: img.url,
        image_alt: img.alt || '',
        sort_order: idx
      }));
      
      await supabase.from("property_images").insert(imagesToInsert);
    }
  }

  revalidatePath('/admin/properties');
  revalidatePath(`/properties/${data.slug || id}`);
  revalidatePath('/properties');
  return { success: true };
}

// 6. Get single property with gallery
export async function getProperty(id: string) {
  const supabase = await getSupabase();
  
  const { data, error } = await supabase
    .from("properties")
    .select(`
      *,
      property_images (
        id, image_url, image_alt, sort_order
      )
    `)
    .eq('id', id)
    .single();

  if (error) {
    console.error("Error fetching property:", error);
    return null;
  }

  return data;
}

// 7. Soft delete property
export async function softDeleteProperty(id: string) {
  const supabase = await getSupabase();
  
  const { error } = await supabase
    .from("properties")
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error("Error soft deleting property:", error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  return { success: true };
}
