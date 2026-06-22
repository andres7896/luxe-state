"use client";

import { useTranslation } from "@/i18n/I18nProvider";
import { Navbar } from "@/components/layout/Navbar";
import { SearchFilters } from "@/components/properties/SearchFilters";
import { PropertyCard } from "@/components/shared/PropertyCard";
import Link from "next/link";
import type { Property } from "@/lib/supabase/types";

interface PropertiesPageClientProps {
  properties: Property[];
  totalPages: number;
  totalCount: number;
  page: number;
  location?: string;
  type?: string;
  minBeds?: number;
  minBaths?: number;
}

export function PropertiesPageClient({
  properties,
  totalPages,
  totalCount,
  page,
  location,
  type,
  minBeds,
  minBaths,
}: PropertiesPageClientProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-clear-day text-nordic selection:bg-mosque/20 min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-light text-nordic mb-2">{t('propertiesPage.title')}</h1>
          <p className="text-nordic/60">
            {totalCount} {totalCount === 1 ? t('propertiesPage.propertyAvailable') : t('propertiesPage.propertiesAvailable')}
            {location ? ` ${t('propertiesPage.in')} ${location}` : ''}
            {type && type !== 'All' ? ` ${t('propertiesPage.for')} ${type.toLowerCase()}` : ''}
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
                <h3 className="text-xl font-semibold text-nordic mb-2">{t('propertiesPage.noPropertiesTitle')}</h3>
                <p className="text-nordic/60 max-w-md mx-auto mb-6">
                  {t('propertiesPage.noPropertiesDescription')}
                </p>
                <Link 
                  href="/properties"
                  className="px-6 py-2 bg-mosque/10 text-mosque hover:bg-mosque hover:text-white rounded-lg font-medium transition-colors"
                >
                  {t('propertiesPage.clearFilters')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="bg-white border-t border-slate-200 mt-auto py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-nordic/50">
            {t('common.copyright')}
          </div>
        </div>
      </footer>
    </div>
  );
}
