"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FilterModal } from "./FilterModal";
import { useTranslation } from "@/i18n/I18nProvider";

export function NavbarTools() {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("location") || "");
  const { t } = useTranslation();

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchValue) {
      params.set("location", searchValue);
    } else {
      params.delete("location");
    }
    params.set("page", "1");
    router.push(`/?${params.toString()}`);
  };

  const handleStyleClick = (style: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (style === "All") {
      params.delete("style");
    } else {
      params.set("style", style);
    }
    params.set("page", "1");
    router.push(`/?${params.toString()}`);
  };

  const currentStyle = searchParams.get("style") || "All";

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark leading-tight">
          {t('hero.findYour')}{" "}
          <span className="relative inline-block">
            <span className="relative z-10 font-medium">{t('hero.sanctuary')}</span>
            <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
          </span>
          .
        </h1>

        <div className="relative group max-w-2xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-nordic-muted w-6 h-6 group-focus-within:text-mosque transition-colors" />
          </div>
          <input
            className="block w-full pl-12 pr-4 py-4 rounded-xl border-none bg-white text-nordic-dark shadow-soft placeholder-nordic-muted/60 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-lg outline-none"
            placeholder={t('hero.searchPlaceholder')}
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button
            onClick={handleSearch}
            className="absolute inset-y-2 right-2 px-6 bg-mosque hover:bg-mosque/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center shadow-lg shadow-mosque/20 cursor-pointer"
          >
            {t('hero.search')}
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4 -mx-4 scrollbar-hide">
          <button
            onClick={() => handleStyleClick("All")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${currentStyle === "All" ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10" : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"}`}
          >
            {t('filters.all')}
          </button>
          <button
            onClick={() => handleStyleClick("House")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${currentStyle === "House" ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10" : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"}`}
          >
            {t('filters.house')}
          </button>
          <button
            onClick={() => handleStyleClick("Apartment")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${currentStyle === "Apartment" ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10" : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"}`}
          >
            {t('filters.apartment')}
          </button>
          <button
            onClick={() => handleStyleClick("Villa")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${currentStyle === "Villa" ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10" : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"}`}
          >
            {t('filters.villa')}
          </button>
          <button
            onClick={() => handleStyleClick("Penthouse")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${currentStyle === "Penthouse" ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10" : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"}`}
          >
            {t('filters.penthouse')}
          </button>
          <div className="w-px h-6 bg-nordic-dark/10 mx-2"></div>
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className="whitespace-nowrap flex items-center gap-1 px-4 py-2 rounded-full text-nordic-dark font-medium text-sm hover:bg-black/5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" /> {t('filters.filters')}
          </button>
        </div>
      </div>

      {isFilterModalOpen && <FilterModal onClose={() => setIsFilterModalOpen(false)} />}

    </section>
  );
}
