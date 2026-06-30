import AdminPropertiesFilter from "./AdminPropertiesFilter";
import { getProperties } from "@/lib/supabase/queries";
import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import Link from "next/link";
import PropertiesTable from "@/components/admin/PropertiesTable";

interface AdminPropertiesPageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function AdminPropertiesPage({ searchParams }: AdminPropertiesPageProps) {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("NEXT_LOCALE")?.value;
  const locale: Locale = locales.includes(localeCookie as Locale) ? (localeCookie as Locale) : defaultLocale;
  const dictionary = await getDictionary(locale);

  // Extract filters
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const location = params.location;
  const style = params.style;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;
  const beds = params.beds ? parseInt(params.beds, 10) : undefined;
  const baths = params.baths ? parseInt(params.baths, 10) : undefined;
  const amenities = params.amenities ? params.amenities.split(",") : undefined;

  // Fetch from the robust getProperties function
  const { properties, totalCount, totalPages } = await getProperties({
    page,
    pageSize: 10,
    location,
    style,
    minPrice,
    maxPrice,
    minBeds: beds,
    minBaths: baths,
    amenities
  });

  return (
    <>
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#19322F] tracking-tight">{dictionary.admin?.myProperties || "My Properties"}</h1>
            <p className="text-gray-500 mt-1">{dictionary.admin?.managePortfolio || "Manage your portfolio and track performance."}</p>
          </div>
          <div className="flex items-center gap-3">
            <AdminPropertiesFilter />
            <Link href="/admin/properties/new" className="bg-[#006655] hover:bg-[#004d40] text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-[#006655]/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer">
              <span className="material-icons text-base">add</span> {dictionary.admin?.addNewProperty || "Add New Property"}
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl border border-[#006655]/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin?.totalListings || "Total Listings"}</p>
              <p className="text-2xl font-bold text-[#19322F] mt-1">{totalCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#006655]/10 flex items-center justify-center text-[#006655]">
              <span className="material-icons">apartment</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#006655]/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin?.activeProperties || "Active Properties"}</p>
              <p className="text-2xl font-bold text-[#19322F] mt-1">{properties.filter(p => p.type === 'Sale' || p.type === 'Rent').length}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#006655]">
              <span className="material-icons">check_circle</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#006655]/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin?.featuredListings || "Featured Listings"}</p>
              <p className="text-2xl font-bold text-[#19322F] mt-1">{properties.filter(p => p.isFeatured).length}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
              <span className="material-icons">star</span>
            </div>
          </div>
        </div>

        {/* Property List Container */}
        <PropertiesTable properties={properties as any} dictionary={dictionary} />
      </main>

      {/* Pagination Footer */}
      <footer className="mt-auto border-t border-[#19322F]/5 bg-[#EEF6F6] py-6 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-[#19322F]/60">
                {dictionary.admin?.showing || "Showing"} <span className="font-medium text-[#19322F]">{Math.min(1, totalCount)}</span> {dictionary.admin?.to || "to"} <span className="font-medium text-[#19322F]">{properties.length}</span> {dictionary.admin?.of || "of"} <span className="font-medium text-[#19322F]">{totalCount}</span> {dictionary.admin?.results || "results"}
              </p>
            </div>
            <div>
              <nav aria-label="Pagination" className="relative z-0 inline-flex rounded-md shadow-none -space-x-px">
                <Link 
                  href={page > 1 ? `?page=${page - 1}` : '#'}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium ${page > 1 ? 'text-[#19322F]/50 hover:text-[#006655] cursor-pointer' : 'text-gray-300 pointer-events-none'}`}
                >
                  <span className="sr-only">Previous</span>
                  <span className="material-icons text-xl">chevron_left</span>
                </Link>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link 
                    key={p} 
                    href={`?page=${p}`} 
                    className={`z-10 relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm cursor-pointer ${page === p ? 'bg-[#006655] text-white' : 'bg-white text-[#19322F] border border-gray-200'}`}
                  >
                    {p}
                  </Link>
                ))}
                <Link 
                  href={page < totalPages ? `?page=${page + 1}` : '#'}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium ${page < totalPages ? 'text-[#19322F]/50 hover:text-[#006655] cursor-pointer' : 'text-gray-300 pointer-events-none'}`}
                >
                  <span className="sr-only">Next</span>
                  <span className="material-icons text-xl">chevron_right</span>
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
