import { Navbar } from "@/components/layout/Navbar";
import { NavbarTools } from "@/components/home/NavbarTools";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { NewInMarket } from "@/components/home/NewInMarket";
import { getProperties, getFeaturedProperties } from "@/lib/supabase/queries";

interface HomeProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const location = params.location;
  const style = params.style;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;
  const beds = params.beds ? parseInt(params.beds, 10) : undefined;
  const baths = params.baths ? parseInt(params.baths, 10) : undefined;
  const amenities = params.amenities ? params.amenities.split(",") : undefined;

  const [{ properties, totalPages, totalCount }, featuredProperties] =
    await Promise.all([
      getProperties({ 
        page, 
        pageSize: 6, 
        featured: false,
        location,
        style,
        minPrice,
        maxPrice,
        minBeds: beds,
        minBaths: baths,
        amenities
      }),
      getFeaturedProperties(),
    ]);

  const hasFilters = Boolean(location || style || minPrice || maxPrice || beds || baths || amenities);

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <NavbarTools />
        {!hasFilters && <FeaturedCollections properties={featuredProperties} />}
        <NewInMarket
          properties={properties}
          totalPages={totalPages}
          currentPage={page}
          totalCount={totalCount}
        />
      </main>
    </>
  );
}
