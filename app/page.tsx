import { Navbar } from "@/components/layout/Navbar";
import { NavbarTools } from "@/components/home/NavbarTools";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { NewInMarket } from "@/components/home/NewInMarket";
import { getProperties, getFeaturedProperties } from "@/lib/supabase/queries";

interface HomeProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const [{ properties, totalPages, totalCount }, featuredProperties] =
    await Promise.all([
      getProperties({ page, pageSize: 6, featured: false }),
      getFeaturedProperties(),
    ]);

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <NavbarTools />
        <FeaturedCollections properties={featuredProperties} />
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
