import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyBySlug } from "@/lib/supabase/queries";
import { PropertyDetailClient } from "@/components/properties/PropertyDetailClient";

interface PropertyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const property = await getPropertyBySlug(resolvedParams.slug);

  if (!property) {
    return { title: "Property Not Found | LuxeEstate" };
  }

  return {
    title: `${property.title} | LuxeEstate`,
    description: `Stunning property in ${property.location} available for ${property.type}. ${property.beds} beds, ${property.baths} baths.`,
    openGraph: {
      images: [{ url: property.imageUrl }],
    },
  };
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const resolvedParams = await params;
  const property = await getPropertyBySlug(resolvedParams.slug);

  if (!property) {
    notFound();
  }

  return <PropertyDetailClient property={property} />;
}
