"use client";

import { X, MapPin, ChevronDown, Minus, Plus, Waves, Dumbbell, CarFront, Snowflake, Wifi, SunMedium, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTranslation } from "@/i18n/I18nProvider";

interface FilterModalProps {
  onClose: () => void;
}

export function FilterModal({ onClose }: FilterModalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { t } = useTranslation();

  // Initialize state from URL if present
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "1200000");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "4500000");
  const [propertyType, setPropertyType] = useState(searchParams.get("style") || "Any Type");
  const [beds, setBeds] = useState(parseInt(searchParams.get("beds") || "1", 10));
  const [baths, setBaths] = useState(parseInt(searchParams.get("baths") || "1", 10));
  
  // Parse amenities from URL
  const initialAmenities = searchParams.get("amenities") 
    ? searchParams.get("amenities")?.split(",") || [] 
    : [];
  const [amenities, setAmenities] = useState<string[]>(initialAmenities);

  const toggleAmenity = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleApply = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (minPrice && minPrice !== "0") params.set("minPrice", minPrice);
    if (maxPrice && maxPrice !== "100000000") params.set("maxPrice", maxPrice);
    if (propertyType && propertyType !== "Any Type") params.set("style", propertyType);
    if (beds > 1) params.set("beds", beds.toString());
    if (baths > 1) params.set("baths", baths.toString());
    if (amenities.length > 0) params.set("amenities", amenities.join(","));
    
    // reset to page 1 on new filter
    params.set("page", "1");

    router.push(`${pathname}?${params.toString()}`);
    onClose();
  };

  const clearAll = () => {
    setLocation("");
    setMinPrice("0");
    setMaxPrice("100000000");
    setPropertyType("Any Type");
    setBeds(1);
    setBaths(1);
    setAmenities([]);
  };

  const formatPrice = (val: string) => {
    const num = parseInt(val.replace(/,/g, ""), 10);
    if (isNaN(num)) return val;
    return num.toLocaleString('en-US');
  };

  const formatShortPrice = (val: string) => {
    const num = parseInt(val.replace(/,/g, ""), 10);
    if (isNaN(num)) return "$0";
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(0)}K`;
    return `$${num}`;
  };

  return (
    <>
      <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 transition-opacity" onClick={onClose}></div>
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <main className="pointer-events-auto relative w-full max-w-2xl bg-white text-gray-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <header className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-30">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{t('filters.title')}</h1>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500">
              <X className="w-5 h-5" />
            </button>
          </header>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-8 space-y-10">
            
            {/* Section 1: Location */}
            <section>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t('filters.location')}</label>
              <div className="relative group">
                <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-mosque transition-colors" />
                <input 
                  className="w-full pl-12 pr-4 py-3 bg-[#f5f8f6] border-0 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-mosque focus:bg-white transition-all shadow-sm" 
                  placeholder={t('filters.locationPlaceholder')} 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </section>

            {/* Section 2: Price Range */}
            <section>
              <div className="flex justify-between items-end mb-4">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('filters.priceRange')}</label>
                <span className="text-sm font-medium text-mosque">{formatShortPrice(minPrice)} – {formatShortPrice(maxPrice)}</span>
              </div>
              
              <div className="relative h-12 flex items-center mb-6 px-2">
                <div className="absolute w-full h-1 bg-gray-200 rounded-full overflow-hidden top-1/2 -translate-y-1/2">
                  <div 
                    className="h-full bg-mosque absolute" 
                    style={{ 
                      left: `${Math.min(100, Math.max(0, (parseInt(minPrice || '0') / 20000000) * 100))}%`, 
                      right: `${100 - Math.min(100, Math.max(0, (parseInt(maxPrice || '20000000') / 20000000) * 100))}%` 
                    }}
                  ></div>
                </div>
                
                <input 
                  type="range" 
                  min="0" 
                  max="20000000" 
                  step="50000"
                  value={minPrice} 
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    const maxVal = parseInt(maxPrice) || 20000000;
                    setMinPrice(Math.min(val, maxVal - 50000).toString());
                  }}
                  className="absolute w-full h-1 top-1/2 -translate-y-1/2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-mosque [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:transition-transform"
                />
                <input 
                  type="range" 
                  min="0" 
                  max="20000000" 
                  step="50000"
                  value={maxPrice} 
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    const minVal = parseInt(minPrice) || 0;
                    setMaxPrice(Math.max(val, minVal + 50000).toString());
                  }}
                  className="absolute w-full h-1 top-1/2 -translate-y-1/2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-mosque [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:transition-transform"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#f5f8f6] p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                  <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{t('filters.minPrice')}</label>
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-1">$</span>
                    <input 
                      className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none" 
                      type="text" 
                      value={formatPrice(minPrice)}
                      onChange={(e) => setMinPrice(e.target.value.replace(/,/g, ''))}
                    />
                  </div>
                </div>
                <div className="bg-[#f5f8f6] p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                  <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{t('filters.maxPrice')}</label>
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-1">$</span>
                    <input 
                      className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none" 
                      type="text" 
                      value={formatPrice(maxPrice)}
                      onChange={(e) => setMaxPrice(e.target.value.replace(/,/g, ''))}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Property Details */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Property Type */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('filters.propertyType')}</label>
                <div className="relative">
                  <select 
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full bg-[#f5f8f6] border-0 rounded-lg py-3 pl-4 pr-10 text-gray-900 appearance-none focus:ring-2 focus:ring-mosque cursor-pointer outline-none"
                  >
                    <option value="Any Type">{t('filters.anyType')}</option>
                    <option value="House">{t('filters.house')}</option>
                    <option value="Apartment">{t('filters.apartment')}</option>
                    <option value="Condo">{t('filters.condo')}</option>
                    <option value="Townhouse">{t('filters.townhouse')}</option>
                    <option value="Villa">{t('filters.villa')}</option>
                    <option value="Penthouse">{t('filters.penthouse')}</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Rooms */}
              <div className="space-y-4">
                {/* Beds */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{t('filters.bedrooms')}</span>
                  <div className="flex items-center space-x-3 bg-[#f5f8f6] rounded-full p-1">
                    <button 
                      onClick={() => setBeds(Math.max(1, beds - 1))}
                      disabled={beds <= 1}
                      className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque disabled:opacity-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold w-4 text-center">{beds}+</span>
                    <button 
                      onClick={() => setBeds(beds + 1)}
                      className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Baths */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{t('filters.bathrooms')}</span>
                  <div className="flex items-center space-x-3 bg-[#f5f8f6] rounded-full p-1">
                    <button 
                      onClick={() => setBaths(Math.max(1, baths - 1))}
                      disabled={baths <= 1}
                      className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque disabled:opacity-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold w-4 text-center">{baths}+</span>
                    <button 
                      onClick={() => setBaths(baths + 1)}
                      className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Amenities */}
            <section>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">{t('filters.amenitiesFeatures')}</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                
                <AmenityToggle 
                  icon={<Waves className="w-5 h-5" />} 
                  label={t('filters.swimmingPool')} 
                  value="Pool"
                  selected={amenities.includes("Pool")}
                  onToggle={() => toggleAmenity("Pool")}
                />
                
                <AmenityToggle 
                  icon={<Dumbbell className="w-5 h-5" />} 
                  label={t('filters.gym')} 
                  value="Gym"
                  selected={amenities.includes("Gym")}
                  onToggle={() => toggleAmenity("Gym")}
                />
                
                <AmenityToggle 
                  icon={<CarFront className="w-5 h-5" />} 
                  label={t('filters.parking')} 
                  value="Parking"
                  selected={amenities.includes("Parking")}
                  onToggle={() => toggleAmenity("Parking")}
                />
                
                <AmenityToggle 
                  icon={<Snowflake className="w-5 h-5" />} 
                  label={t('filters.airConditioning')} 
                  value="Air Conditioning"
                  selected={amenities.includes("Air Conditioning")}
                  onToggle={() => toggleAmenity("Air Conditioning")}
                />
                
                <AmenityToggle 
                  icon={<Wifi className="w-5 h-5" />} 
                  label={t('filters.highSpeedWifi')} 
                  value="High-speed Wifi"
                  selected={amenities.includes("High-speed Wifi")}
                  onToggle={() => toggleAmenity("High-speed Wifi")}
                />
                
                <AmenityToggle 
                  icon={<SunMedium className="w-5 h-5" />} 
                  label={t('filters.patioTerrace')} 
                  value="Patio / Terrace"
                  selected={amenities.includes("Patio / Terrace")}
                  onToggle={() => toggleAmenity("Patio / Terrace")}
                />

              </div>
            </section>

          </div>

          {/* Footer */}
          <footer className="bg-white border-t border-gray-100 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
            <button 
              onClick={clearAll}
              className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors underline decoration-gray-300 underline-offset-4"
            >
              {t('filters.clearAllFilters')}
            </button>
            <button 
              onClick={handleApply}
              className="bg-mosque hover:bg-mosque/90 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-mosque/30 transition-all hover:shadow-mosque/40 flex items-center gap-2 transform active:scale-95"
            >
              {t('filters.applyFilters')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </>
  );
}

function AmenityToggle({ icon, label, selected, onToggle }: { icon: React.ReactNode, label: string, value: string, selected: boolean, onToggle: () => void }) {
  return (
    <label className="cursor-pointer group relative">
      <input 
        type="checkbox" 
        className="peer sr-only" 
        checked={selected}
        onChange={onToggle}
      />
      <div className={`h-full px-4 py-3 rounded-lg border text-sm flex items-center justify-center gap-2 transition-all ${
        selected 
          ? 'border-mosque bg-mosque/10 text-mosque hover:bg-mosque/20 font-medium' 
          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
      }`}>
        <span className={selected ? 'text-mosque' : 'text-gray-400 group-hover:text-gray-500'}>
          {icon}
        </span>
        {label}
      </div>
      {selected && (
        <div className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full opacity-100 transition-opacity"></div>
      )}
    </label>
  );
}
