"use client";

import { Bed, Bath, Square } from "lucide-react";
import Link from "next/link";
import { type Property, localizeProperty } from "@/lib/supabase/types";
import { FavoriteButton } from "./FavoriteButton";
import { useTranslation } from "@/i18n/I18nProvider";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { t, locale } = useTranslation();
  const localized = localizeProperty(property, locale);

  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-soft transition-all duration-300 group cursor-pointer h-full flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/properties/${property.slug}`} className="block w-full h-full">
          <img
            alt={property.imageAlt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            src={property.imageUrl}
          />
        </Link>
        <FavoriteButton
          propertyId={property.id}
          initialIsFeatured={property.isFeatured}
          className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-mosque hover:text-white transition-colors text-nordic-dark z-10"
          iconClassName="w-4 h-4"
        />
        <div 
          className={`absolute bottom-3 left-3 text-white text-xs font-bold px-2 py-1 rounded ${
            property.type === "Sale" ? "bg-nordic-dark/90" : "bg-mosque/90"
          }`}
        >
          {property.type === "Sale" ? t('propertyCard.forSale') : t('propertyCard.forRent')}
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex-grow">
          <Link href={`/properties/${property.slug}`} className="block group-hover:text-mosque transition-colors">
            <div className="flex justify-between items-baseline mb-2">
              <h3 className="font-bold text-lg text-nordic-dark">
                {property.price}
                {property.pricePerMonth && <span className="text-sm font-normal text-nordic-muted">{t('propertyCard.perMonth')}</span>}
              </h3>
            </div>
            <h4 className="text-nordic-dark font-medium truncate mb-1">
              {localized.title}
            </h4>
            <p className="text-nordic-muted text-xs mb-4">{localized.location}</p>
          </Link>
        </div>
        
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <Bed className="w-4 h-4 text-mosque/80" /> {property.beds}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <Bath className="w-4 h-4 text-mosque/80" /> {property.baths}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <Square className="w-4 h-4 text-mosque/80" /> {property.sizeSqM}m²
          </div>
        </div>
      </div>
    </article>
  );
}
