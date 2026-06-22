"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { FeaturedCard } from "@/components/shared/FeaturedCard";
import type { Property } from "@/lib/supabase/types";
import { useRef } from "react";
import { useTranslation } from "@/i18n/I18nProvider";

interface FeaturedCollectionsProps {
  properties: Property[];
}

export function FeaturedCollections({ properties }: FeaturedCollectionsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { clientWidth } = scrollContainerRef.current;
      // Scroll by the full container width plus the gap (gap-8 = 32px)
      const scrollAmount = direction === 'left' ? -(clientWidth + 32) : (clientWidth + 32);
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const featuredProperties = properties.slice(0, 5);

  if (featuredProperties.length === 0) {
    return (
      <section className="mb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-light text-nordic-dark">{t('featured.title')}</h2>
            <p className="text-nordic-muted mt-1 text-sm">{t('featured.subtitle')}</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-nordic-dark/5 shadow-soft text-center">
          <div className="w-16 h-16 bg-nordic-dark/5 rounded-full flex items-center justify-center mb-4">
            <Home className="w-8 h-8 text-nordic-muted" />
          </div>
          <h3 className="text-lg font-medium text-nordic-dark">{t('featured.noFeaturedTitle')}</h3>
          <p className="text-nordic-muted max-w-sm mt-2">
            {t('featured.noFeaturedDescription')}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl font-light text-nordic-dark">{t('featured.title')}</h2>
          <p className="text-nordic-muted mt-1 text-sm">{t('featured.subtitle')}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <button 
              onClick={() => scroll('left')}
              className="p-2 rounded-full border border-nordic-dark/10 hover:bg-black/5 transition-colors cursor-pointer text-nordic-dark"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="p-2 rounded-full border border-nordic-dark/10 hover:bg-black/5 transition-colors cursor-pointer text-nordic-dark"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <Link
            href="#"
            className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity ml-4"
          >
            {t('featured.viewAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="relative group">
        <div 
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-8 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {featuredProperties.map((property) => (
            <div key={property.id} className="w-full min-w-full snap-start shrink-0">
              <FeaturedCard property={property} />
            </div>
          ))}
        </div>
        
        <button 
          onClick={() => scroll('left')}
          className="sm:hidden absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 backdrop-blur shadow-md hover:bg-white transition-colors cursor-pointer z-10 text-nordic-dark"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button 
          onClick={() => scroll('right')}
          className="sm:hidden absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 backdrop-blur shadow-md hover:bg-white transition-colors cursor-pointer z-10 text-nordic-dark"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
