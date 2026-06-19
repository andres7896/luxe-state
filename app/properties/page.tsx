import { Navbar } from "@/components/layout/Navbar";
import { SearchFilters } from "@/components/properties/SearchFilters";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { getProperties } from "@/lib/supabase/queries";
import Link from "next/link";
import { Metadata } from "next";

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
    <div className="bg-clear-day text-nordic selection:bg-mosque/20 min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-light text-nordic mb-2">Find Your Property</h1>
          <p className="text-nordic/60">
            {totalCount} {totalCount === 1 ? 'property' : 'properties'} available
            {location ? ` in ${location}` : ''}
            {type && type !== 'All' ? ` for ${type.toLowerCase()}` : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar / Filters */}
          <aside className="lg:col-span-1">
            <SearchFilters />
          </aside>

          {/* Property Grid */}
          <div className="lg:col-span-3">
            {properties.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      
                      // Build new search params string
                      const currentParams = new URLSearchParams();
                      if (location) currentParams.set("location", location);
                      if (type) currentParams.set("type", type);
                      if (minBeds) currentParams.set("minBeds", String(minBeds));
                      if (minBaths) currentParams.set("minBaths", String(minBaths));
                      currentParams.set("page", String(pageNum));
                      
                      return (
                        <Link 
                          key={pageNum}
                          href={`/properties?${currentParams.toString()}`}
                          className={`w-10 h-10 flex items-center justify-center rounded-lg font-medium transition-colors ${
                            page === pageNum 
                              ? "bg-mosque text-white" 
                              : "bg-white text-nordic hover:bg-mosque/10"
                          }`}
                        >
                          {pageNum}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white p-12 rounded-xl border border-mosque/5 text-center flex flex-col items-center justify-center min-h-[400px]">
                <span className="material-symbols-outlined text-6xl text-mosque/20 mb-4">search_off</span>
                <h3 className="text-xl font-semibold text-nordic mb-2">No properties found</h3>
                <p className="text-nordic/60 max-w-md mx-auto mb-6">
                  We couldn't find any properties matching your current filters. Try adjusting your search criteria or clear your filters to see all available properties.
                </p>
                <Link 
                  href="/properties"
                  className="px-6 py-2 bg-mosque/10 text-mosque hover:bg-mosque hover:text-white rounded-lg font-medium transition-colors"
                >
                  Clear Filters
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="bg-white border-t border-slate-200 mt-auto py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-nordic/50">
            © 2023 LuxeEstate Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
