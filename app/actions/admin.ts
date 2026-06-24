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
  type: string;
  is_featured: boolean;
  created_at: string;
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
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching properties:", error);
    return [];
  }

  return data as Property[];
}
