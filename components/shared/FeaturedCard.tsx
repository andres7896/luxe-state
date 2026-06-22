"use client";

import { MapPin, Bed, Bath, Square } from "lucide-react";
import Link from "next/link";
import { type Property, localizeProperty } from "@/lib/supabase/types";
import { FavoriteButton } from "./FavoriteButton";
import { useTranslation } from "@/i18n/I18nProvider";

interface FeaturedCardProps {
  property: Property;
}

export function FeaturedCard({ property }: FeaturedCardProps) {
  const { t, locale } = useTranslation();
  const localized = localizeProperty(property, locale);

  return (
    <div className="group relative rounded-xl overflow-hidden shadow-soft bg-white flex flex-col">
      <div className="h-64 sm:h-80 md:h-96 lg:h-[450px] w-full overflow-hidden relative">
        <Link href={`/properties/${property.slug}`} className="block w-full h-full">
          <img
            alt={property.imageAlt}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            src={property.imageUrl}
          />
        </Link>
        
        {property.tags && property.tags.length > 0 && (
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-nordic-dark">
            {property.tags[0]}
          </div>
        )}
        
        <FavoriteButton
          propertyId={property.id}
          initialIsFeatured={property.isFeatured}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-nordic-dark hover:bg-mosque hover:text-white transition-all z-10"
          iconClassName="w-5 h-5"
        />
        <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
      </div>
      
      <div className="p-6 relative flex-grow flex flex-col justify-between">
        <Link href={`/properties/${property.slug}`} className="block">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-xl font-medium text-nordic-dark group-hover:text-mosque transition-colors">
                {localized.title}
              </h3>
              <p className="text-nordic-muted text-sm flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" /> {localized.location}
              </p>
            </div>
            <span className="text-xl font-semibold text-mosque">
              {property.price}
            </span>
          </div>
        </Link>
        
        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-nordic-dark/5">
          <div className="flex items-center gap-2 text-nordic-muted text-sm">
            <Bed className="w-5 h-5" /> {property.beds} {t('propertyCard.beds')}
          </div>
          <div className="flex items-center gap-2 text-nordic-muted text-sm">
            <Bath className="w-5 h-5" /> {property.baths} {t('propertyCard.baths')}
          </div>
          <div className="flex items-center gap-2 text-nordic-muted text-sm">
            <Square className="w-5 h-5" /> {property.sizeSqM.toLocaleString('en-US')} m²
          </div>
        </div>
      </div>
    </div>
  );
}
