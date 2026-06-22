"use client";

import { useState } from "react";
import Image from "next/image";
import type { PropertyImage } from "@/lib/supabase/types";
import { useTranslation } from "@/i18n/I18nProvider";

interface PropertyGalleryProps {
  images: PropertyImage[];
  mainImageUrl: string;
  mainImageAlt: string;
}

export default function PropertyGallery({ images, mainImageUrl, mainImageAlt }: PropertyGalleryProps) {
  const { t } = useTranslation();

  // Fallback to the main image if images array is empty or undefined
  const allImages = images && images.length > 0
    ? images
    : [{ id: "main", propertyId: "", imageUrl: mainImageUrl, imageAlt: mainImageAlt, sortOrder: 0 }];

  const [activeImage, setActiveImage] = useState(allImages[0]);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-sm group">
        <Image
          src={activeImage.imageUrl}
          alt={activeImage.imageAlt || "Property image"}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-mosque text-white text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{t('propertyGallery.premium')}</span>
          <span className="bg-white/90 backdrop-blur text-nordic text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{t('propertyGallery.new')}</span>
        </div>
        <button className="absolute bottom-4 right-4 bg-white/90 hover:bg-white text-nordic px-4 py-2 rounded-lg text-sm font-medium shadow-lg backdrop-blur transition-all flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">grid_view</span>
          {t('propertyGallery.viewAllPhotos')}
        </button>
      </div>

      {allImages.length > 1 && (
        <div className="flex gap-4 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-2 snap-x snap-mandatory">
          {allImages.map((img) => (
            <div
              key={img.id}
              onClick={() => setActiveImage(img)}
              className={`flex-none w-32 md:w-48 aspect-[4/3] relative rounded-lg overflow-hidden cursor-pointer snap-center transition-all ${activeImage.id === img.id
                  ? "ring-2 ring-mosque ring-offset-2 ring-offset-clear-day"
                  : "opacity-60 hover:opacity-100"
                }`}
            >
              <Image
                src={img.imageUrl}
                alt={img.imageAlt || "Property thumbnail"}
                fill
                sizes="(max-width: 768px) 128px, 192px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
