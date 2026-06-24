import AdminPropertiesFilter from "./AdminPropertiesFilter";
import { getProperties } from "@/lib/supabase/queries";
import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import Link from "next/link";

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
            <button className="bg-[#006655] hover:bg-[#004d40] text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-[#006655]/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer">
              <span className="material-icons text-base">add</span> {dictionary.admin?.addNewProperty || "Add New Property"}
            </button>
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
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-6">{dictionary.admin?.propertyDetails || "Property Details"}</div>
            <div className="col-span-2">{dictionary.admin?.price || "Price"}</div>
            <div className="col-span-2">{dictionary.admin?.statusAndType || "Status & Type"}</div>
            <div className="col-span-2 text-right">{dictionary.admin?.actions || "Actions"}</div>
          </div>

          {properties.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {dictionary.admin?.noPropertiesFound || "No properties found."}
            </div>
          ) : (
            properties.map((prop) => {
              const imageUrl = prop.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80";
              
              return (
                <div key={prop.id} className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 hover:bg-[#EEF6F6] transition-colors items-center">
                  {/* Property Details */}
                  <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
                    <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                      <img alt={prop.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" src={imageUrl}/>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#19322F] group-hover:text-[#006655] transition-colors cursor-pointer">{prop.title}</h3>
                      <p className="text-sm text-gray-500">{prop.location}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bed</span> {prop.beds || '3'} {dictionary.admin?.beds || "Beds"}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                        <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bathtub</span> {prop.baths || '2'} {dictionary.admin?.baths || "Baths"}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                        <span>ID: {prop.id.substring(0, 8)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="col-span-6 md:col-span-2">
                    <div className="text-base font-semibold text-[#19322F]">{prop.price}</div>
                    <div className="text-xs text-gray-400">{dictionary.admin?.listedPrice || "Listed Price"}</div>
                  </div>

                  {/* Status */}
                  <div className="col-span-6 md:col-span-2 flex flex-col gap-2 items-start">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${prop.type === 'Sale' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-purple-100 text-purple-700 border-purple-200'} border`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${prop.type === 'Sale' ? 'bg-blue-500' : 'bg-purple-500'}`}></span>
                      {prop.type === 'Sale' ? dictionary.admin?.sale || "Sale" : dictionary.admin?.rent || "Rent"}
                    </span>
                    
                    {prop.isFeatured && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                        <span className="material-icons text-[14px] mr-1">star</span> {dictionary.admin?.featured || "Featured"}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                    <button className="p-2 rounded-lg text-gray-400 hover:text-[#006655] hover:bg-[#D9ECC8]/50 transition-all tooltip-trigger cursor-pointer" title="Edit Property">
                      <span className="material-icons text-xl">edit</span>
                    </button>
                    <button className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all tooltip-trigger cursor-pointer" title="Delete Property">
                      <span className="material-icons text-xl">delete_outline</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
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
