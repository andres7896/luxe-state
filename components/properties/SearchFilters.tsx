"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { FormEvent, useState } from "react";
import { useTranslation } from "@/i18n/I18nProvider";

export function SearchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();

  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [type, setType] = useState(searchParams.get("type") || "All");
  const [minBeds, setMinBeds] = useState(searchParams.get("minBeds") || "");
  const [minBaths, setMinBaths] = useState(searchParams.get("minBaths") || "");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    
    const params = new URLSearchParams(searchParams.toString());
    
    // Reset page on new search
    params.set("page", "1");
    
    if (location.trim()) {
      params.set("location", location.trim());
    } else {
      params.delete("location");
    }
    
    if (type !== "All") {
      params.set("type", type);
    } else {
      params.delete("type");
    }
    
    if (minBeds) {
      params.set("minBeds", minBeds);
    } else {
      params.delete("minBeds");
    }
    
    if (minBaths) {
      params.set("minBaths", minBaths);
    } else {
      params.delete("minBaths");
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClear = () => {
    setLocation("");
    setType("All");
    setMinBeds("");
    setMinBaths("");
    router.push(pathname);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-mosque/5 sticky top-24">
      <h2 className="text-lg font-semibold text-nordic mb-6 flex items-center gap-2">
        <span className="material-symbols-outlined text-mosque">tune</span>
        {t('propertiesPage.filterProperties')}
      </h2>
      
      <form onSubmit={handleSearch} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="location" className="block text-sm font-medium text-nordic/80">{t('filters.location')}</label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-nordic/40 text-sm">location_on</span>
            <input 
              type="text" 
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('filters.locationPlaceholder')}
              className="w-full pl-10 pr-4 py-2 border border-nordic/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-mosque/20 focus:border-mosque transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="type" className="block text-sm font-medium text-nordic/80">{t('filters.propertyType')}</label>
          <div className="relative">
             <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-nordic/40 text-sm">home_work</span>
             <select 
               id="type"
               value={type}
               onChange={(e) => setType(e.target.value)}
               className="w-full pl-10 pr-4 py-2 appearance-none border border-nordic/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-mosque/20 focus:border-mosque transition-all bg-white"
             >
               <option value="All">{t('propertiesPage.allTypes')}</option>
               <option value="Sale">{t('propertiesPage.forSale')}</option>
               <option value="Rent">{t('propertiesPage.forRent')}</option>
             </select>
             <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-nordic/40 pointer-events-none text-sm">expand_more</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="minBeds" className="block text-sm font-medium text-nordic/80">{t('propertiesPage.bedsMin')}</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-nordic/40 text-sm">bed</span>
              <select 
                id="minBeds"
                value={minBeds}
                onChange={(e) => setMinBeds(e.target.value)}
                className="w-full pl-10 pr-4 py-2 appearance-none border border-nordic/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-mosque/20 focus:border-mosque transition-all bg-white"
              >
                <option value="">{t('propertiesPage.any')}</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="minBaths" className="block text-sm font-medium text-nordic/80">{t('propertiesPage.bathsMin')}</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-nordic/40 text-sm">shower</span>
              <select 
                id="minBaths"
                value={minBaths}
                onChange={(e) => setMinBaths(e.target.value)}
                className="w-full pl-10 pr-4 py-2 appearance-none border border-nordic/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-mosque/20 focus:border-mosque transition-all bg-white"
              >
                <option value="">{t('propertiesPage.any')}</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col gap-3">
          <button 
            type="submit"
            className="w-full bg-mosque hover:bg-mosque/90 text-white py-3 rounded-lg font-medium transition-colors shadow-sm shadow-mosque/20 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">search</span>
            {t('propertiesPage.searchProperties')}
          </button>
          
          {(location || type !== "All" || minBeds || minBaths) && (
            <button 
              type="button"
              onClick={handleClear}
              className="w-full bg-transparent text-nordic/60 hover:text-nordic py-2 rounded-lg font-medium transition-colors text-sm"
            >
              {t('propertiesPage.clearFilters')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
