"use client";

import { useState } from "react";
import { FilterModal } from "@/components/home/FilterModal";

export default function AdminPropertiesFilter() {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsFilterModalOpen(true)}
        className="bg-white border border-gray-200 text-[#19322F] hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
      >
        <span className="material-icons text-base">filter_list</span> Filter
      </button>

      {isFilterModalOpen && (
        <FilterModal onClose={() => setIsFilterModalOpen(false)} />
      )}
    </>
  );
}
