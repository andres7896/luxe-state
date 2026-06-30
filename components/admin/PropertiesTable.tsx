'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { softDeleteProperty } from '@/app/actions/admin';
import toast from 'react-hot-toast';

interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  type: string;
  isFeatured: boolean;
  beds?: number;
  baths?: number;
  images?: { imageUrl: string }[];
}

export default function PropertiesTable({ properties, dictionary }: { properties: Property[], dictionary: any }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openDeleteModal = (prop: Property) => {
    setPropertyToDelete(prop);
    setIsModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsModalOpen(false);
    setPropertyToDelete(null);
  };

  const handleDelete = async () => {
    if (!propertyToDelete) return;
    setIsDeleting(true);
    try {
      const res = await softDeleteProperty(propertyToDelete.id);
      if (res.success) {
        toast.success(dictionary.admin?.propertyDeleted || "Property deleted successfully!");
        closeDeleteModal();
      } else {
        toast.error("Error deleting property");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error deleting property");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <div className="col-span-6">{dictionary.admin?.propertyDetails || "Property Details"}</div>
          <div className="col-span-2">{dictionary.admin?.price || "Price"}</div>
          <div className="col-span-2">{dictionary.admin?.statusAndType || "Status & Type"}</div>
          <div className="col-span-2 text-right">{dictionary.admin?.actions || "Actions"}</div>
        </div>

        {properties.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {dictionary.admin?.noPropertiesFound || "No properties found."}
          </div>
        ) : (
          properties.map((prop) => {
            const imageUrl = prop.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80";
            
            return (
              <div key={prop.id} className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 hover:bg-[#EEF6F6] transition-colors items-center">
                {/* Property Details */}
                <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
                  <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                    <img alt={prop.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" src={imageUrl}/>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#19322F] group-hover:text-[#006655] transition-colors cursor-pointer">{prop.title}</h3>
                    <p className="text-sm text-gray-500">{prop.location}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bed</span> {prop.beds || '3'} {dictionary.admin?.beds || "Beds"}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bathtub</span> {prop.baths || '2'} {dictionary.admin?.baths || "Baths"}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span>ID: {prop.id.substring(0, 8)}</span>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="col-span-6 md:col-span-2">
                  <div className="text-base font-semibold text-[#19322F]">{prop.price}</div>
                  <div className="text-xs text-gray-400">{dictionary.admin?.listedPrice || "Listed Price"}</div>
                </div>

                {/* Status */}
                <div className="col-span-6 md:col-span-2 flex flex-col gap-2 items-start">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${prop.type === 'Sale' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-purple-100 text-purple-700 border-purple-200'} border`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${prop.type === 'Sale' ? 'bg-blue-500' : 'bg-purple-500'}`}></span>
                    {prop.type === 'Sale' ? dictionary.admin?.sale || "Sale" : dictionary.admin?.rent || "Rent"}
                  </span>
                  
                  {prop.isFeatured && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                      <span className="material-icons text-[14px] mr-1">star</span> {dictionary.admin?.featured || "Featured"}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                  <Link href={`/admin/properties/${prop.id}/edit`} className="p-2 rounded-lg text-gray-400 hover:text-[#006655] hover:bg-[#D9ECC8]/50 transition-all tooltip-trigger cursor-pointer" title="Edit Property">
                    <span className="material-icons text-xl">edit</span>
                  </Link>
                  <button onClick={() => openDeleteModal(prop)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all tooltip-trigger cursor-pointer" title="Delete Property">
                    <span className="material-icons text-xl">delete_outline</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-[#19322F] mb-4">
              ¿Eliminar Propiedad?
            </h3>
            <p className="text-gray-600 mb-6 font-sf-pro">
              ¿Estás seguro que deseas eliminar la propiedad <span className="font-semibold text-black">"{propertyToDelete?.title}"</span>? Esta acción ocultará la propiedad.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={closeDeleteModal} 
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                disabled={isDeleting}
              >
                Mantener
              </button>
              <button 
                onClick={handleDelete} 
                className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors cursor-pointer flex items-center justify-center gap-2"
                disabled={isDeleting}
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
