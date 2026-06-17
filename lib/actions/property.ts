"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleFeaturedAction(propertyId: string) {
  const supabase = await createClient();

  // Call the secure RPC function to toggle the featured status
  const { error } = await supabase.rpc("toggle_property_featured" as any, {
    p_property_id: propertyId,
  } as any);

  if (error) {
    console.error("[toggleFeaturedAction] Error toggling property:", error.message);
    throw new Error("Failed to toggle property featured status");
  }

  // Revalidate paths to reflect the updated data
  revalidatePath("/");
  // If there's a specific path for properties or the collection, add it here
}
