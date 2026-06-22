"use client";

import { PropertyCard } from "@/components/shared/PropertyCard";
import { Pagination } from "@/components/shared/Pagination";
import type { Property } from "@/lib/supabase/types";
import { useTranslation } from "@/i18n/I18nProvider";

interface NewInMarketProps {
  properties: Property[];
  totalPages: number;
  currentPage: number;
  totalCount: number;
}

export function NewInMarket({
  properties,
  totalPages,
  currentPage,
  totalCount,
}: NewInMarketProps) {
  const { t } = useTranslation();

  return (
    <section>
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl font-light text-nordic-dark">{t('newInMarket.title')}</h2>
          <p className="text-nordic-muted mt-1 text-sm">
            {t('newInMarket.subtitle')}{" "}
            <span className="text-nordic-dark/40 text-xs">
              ({totalCount} {totalCount === 1 ? t('newInMarket.property') : t('newInMarket.properties')})
            </span>
          </p>
        </div>
        <div className="hidden md:flex bg-white p-1 rounded-lg">
          <button className="px-4 py-1.5 rounded-md text-sm font-medium bg-nordic-dark text-white shadow-sm">
            {t('newInMarket.all')}
          </button>
          <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark">
            {t('newInMarket.buy')}
          </button>
          <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark">
            {t('newInMarket.rent')}
          </button>
        </div>
      </div>

      {properties.length === 0 ? (
        <div className="py-24 text-center text-nordic-muted">
          {t('newInMarket.noProperties')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property.id} className="h-full">
              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </section>
  );
}
