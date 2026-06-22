import { getProperties } from "@/lib/supabase/queries";
import { Metadata } from "next";
import { PropertiesPageClient } from "@/components/properties/PropertiesPageClient";

export const metadata: Metadata = {
  title: "Search Properties | Luxe Estate",
  description: "Find your perfect luxury home. Browse our exclusive collection of properties for sale and rent.",
};

interface PropertiesPageProps {
  searchParams: Promise<{
    location?: string;
    type?: string;
    minBeds?: string;
    minBaths?: string;
    page?: string;
  }>;
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  const params = await searchParams;
  
  // Parse params for the query
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const location = params.location;
  const type = params.type;
  const minBeds = params.minBeds ? parseInt(params.minBeds, 10) : undefined;
  const minBaths = params.minBaths ? parseInt(params.minBaths, 10) : undefined;

  const { properties, totalPages, totalCount } = await getProperties({
    page,
    pageSize: 12,
    location,
    type,
    minBeds,
    minBaths,
  });

  return (
    <PropertiesPageClient
      properties={properties}
      totalPages={totalPages}
      totalCount={totalCount}
      page={page}
      location={location}
      type={type}
      minBeds={minBeds}
      minBaths={minBaths}
    />
  );
}
