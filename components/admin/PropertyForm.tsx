'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { createProperty, updateProperty } from '@/app/actions/admin';
import { 
  Save, Info, AlignLeft, Bold, Italic, List, Image as ImageIcon, 
  UploadCloud, Trash2, Edit2, Plus, MapPin, Map, Ruler, Bed, Bath, Car, Search 
} from 'lucide-react';
import PropertyMap from '@/components/PropertyMap';
import toast from 'react-hot-toast';

export default function PropertyForm({ initialData = null, dictionary }: { initialData?: any, dictionary?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    price: initialData?.price || '',
    type: initialData?.type || 'Sale',
    propertyType: initialData?.tags?.find((t: string) => ['Apartment', 'House', 'Villa', 'Commercial'].includes(t)) || 'Apartment',
    description: initialData?.description || '',
    location: initialData?.location || '',
    size_sq_m: initialData?.size_sq_m || '',
    year_built: initialData?.year_built || new Date().getFullYear(),
    beds: initialData?.beds || 1,
    baths: initialData?.baths || 1,
    parking_spaces: initialData?.parking_spaces || 0,
    amenities: initialData?.tags?.filter((t: string) => !['Apartment', 'House', 'Villa', 'Commercial'].includes(t)) || [],
    is_featured: initialData?.is_featured || false,
    price_per_month: initialData?.price_per_month || false,
    lat: initialData?.lat || 0,
    lng: initialData?.lng || 0,
  });

  const [gallery, setGallery] = useState<{url: string, alt: string, file?: File}[]>(
    initialData?.property_images?.map((img: any) => ({
      url: img.image_url,
      alt: img.image_alt || ''
    })) || (initialData?.image_url ? [{ url: initialData.image_url, alt: initialData.image_alt || '' }] : [])
  );

  const availableAmenities = ['Swimming Pool', 'Garden', 'Air Conditioning', 'Smart Home', 'Exclusive', 'New Arrival', 'Prestigious'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'price') {
      const numericString = value.replace(/\D/g, '');
      if (!numericString) {
        setFormData(prev => ({ ...prev, price: '' }));
      } else {
        const formatted = parseInt(numericString, 10).toLocaleString('en-US');
        setFormData(prev => ({ ...prev, price: formatted }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleNumberChange = (field: string, delta: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: Math.max(0, Number(prev[field as keyof typeof prev] || 0) + delta)
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => {
      const current = prev.amenities;
      if (current.includes(amenity)) {
        return { ...prev, amenities: current.filter((a: string) => a !== amenity) };
      }
      return { ...prev, amenities: [...current, amenity] };
    });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImages = files.map(file => ({
        url: URL.createObjectURL(file), // temp URL for preview
        alt: '',
        file
      }));
      setGallery(prev => [...prev, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    setGallery(prev => prev.filter((_, i) => i !== index));
  };

  const geocodeAddress = async () => {
    if (!formData.location) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(formData.location)}&format=json&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        setFormData(prev => ({ ...prev, lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }));
      } else {
        alert(dictionary?.admin?.noPropertiesFound || "Location not found");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const uploadImages = async () => {
    const uploadedImages = [];
    for (const img of gallery) {
      if (img.file) {
        const fileExt = img.file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error } = await supabase.storage
          .from('property-images')
          .upload(fileName, img.file);
          
        if (error) {
          console.error("Upload error", error);
          throw error;
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(fileName);
          
        uploadedImages.push({ url: publicUrl, alt: img.alt });
      } else {
        uploadedImages.push({ url: img.url, alt: img.alt });
      }
    }
    return uploadedImages;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const uploadedGallery = await uploadImages();
      
      const tags = [formData.propertyType, ...formData.amenities].filter(Boolean);
      
      const payload = {
        title: formData.title,
        price: formData.price,
        type: formData.type,
        description: formData.description,
        location: formData.location,
        size_sq_m: Number(formData.size_sq_m),
        year_built: Number(formData.year_built),
        beds: formData.beds,
        baths: formData.baths,
        parking_spaces: formData.parking_spaces,
        tags,
        is_featured: formData.is_featured,
        price_per_month: formData.price_per_month,
        lat: formData.lat,
        lng: formData.lng,
        image_url: uploadedGallery.length > 0 ? uploadedGallery[0].url : '',
        image_alt: uploadedGallery.length > 0 ? uploadedGallery[0].alt : '',
      };

      if (initialData?.id) {
        await updateProperty(initialData.id, payload, uploadedGallery);
        toast.success(dictionary?.admin?.propertyUpdated || "Property updated successfully!");
      } else {
        await createProperty(payload, uploadedGallery);
        toast.success(dictionary?.admin?.propertyCreated || "Property created successfully!");
      }
      
      router.push('/admin/properties');
    } catch (error) {
      console.error("Error saving property", error);
      toast.error(dictionary?.admin?.formSaveFailed || "Failed to save property");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start pb-20 md:pb-0">
      <div className="xl:col-span-8 space-y-8">
        {/* Basic Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-[#D9ECC8]/30 flex items-center gap-3 bg-gradient-to-r from-[#D9ECC8]/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#19322F]">
              <Info className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-[#19322F]">{dictionary?.admin?.formBasicInfo || "Basic Information"}</h2>
          </div>
          <div className="p-8 space-y-6">
            <div className="group">
              <label className="block text-sm font-medium text-[#19322F] mb-1.5 font-sf-pro" htmlFor="title">{dictionary?.admin?.formPropertyTitle || "Property Title"} <span className="text-red-500">*</span></label>
              <input required name="title" value={formData.title} onChange={handleChange} className="w-full text-base px-4 py-2.5 rounded-md border border-gray-200 bg-white text-[#19322F] placeholder-gray-400 focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all font-sf-pro" id="title" placeholder={dictionary?.admin?.formTitlePlaceholder || "e.g. Modern Penthouse with Ocean View"} type="text" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#19322F] mb-1.5 font-sf-pro" htmlFor="price">{dictionary?.admin?.formPrice || "Price"} <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-sf-pro text-sm">$</span>
                  <input required name="price" value={formData.price} onChange={handleChange} className="w-full pl-7 pr-4 py-2.5 rounded-md border border-gray-200 bg-white text-[#19322F] placeholder-gray-400 focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all text-base font-medium font-sf-pro" id="price" placeholder="0.00" type="text" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#19322F] mb-1.5 font-sf-pro" htmlFor="type">{dictionary?.admin?.formStatus || "Status"}</label>
                <select name="type" value={formData.type} onChange={handleChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-[#19322F] focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all text-base font-sf-pro cursor-pointer" id="type">
                  <option value="Sale">{dictionary?.admin?.sale || "For Sale"}</option>
                  <option value="Rent">{dictionary?.admin?.rent || "For Rent"}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#19322F] mb-1.5 font-sf-pro" htmlFor="propertyType">{dictionary?.admin?.formPropertyType || "Property Type"}</label>
                <select name="propertyType" value={formData.propertyType} onChange={handleChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-[#19322F] focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all text-base font-sf-pro cursor-pointer" id="propertyType">
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="price_per_month" checked={formData.price_per_month} onChange={handleChange} className="rounded text-[#006655] focus:ring-[#006655] cursor-pointer" />
                <span className="text-sm font-medium text-[#19322F] cursor-pointer">{dictionary?.admin?.formPricePerMonth || "Price per Month (Rentals)"}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="is_featured" checked={formData.is_featured} onChange={handleChange} className="rounded text-[#006655] focus:ring-[#006655] cursor-pointer" />
                <span className="text-sm font-medium text-[#19322F] cursor-pointer">{dictionary?.admin?.formFeaturedProperty || "Featured Property"}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-[#D9ECC8]/30 flex items-center gap-3 bg-gradient-to-r from-[#D9ECC8]/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#19322F]">
              <AlignLeft className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-[#19322F]">{dictionary?.admin?.formDescription || "Description"}</h2>
          </div>
          <div className="p-8">
            <div className="mb-3 flex gap-2 border-b border-gray-100 pb-2">
              <button className="p-1.5 text-gray-400 hover:text-[#19322F] hover:bg-gray-50 rounded transition-colors cursor-pointer" type="button"><Bold className="w-5 h-5" /></button>
              <button className="p-1.5 text-gray-400 hover:text-[#19322F] hover:bg-gray-50 rounded transition-colors cursor-pointer" type="button"><Italic className="w-5 h-5" /></button>
              <button className="p-1.5 text-gray-400 hover:text-[#19322F] hover:bg-gray-50 rounded transition-colors cursor-pointer" type="button"><List className="w-5 h-5" /></button>
            </div>
            <textarea name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 rounded-md border border-gray-200 bg-white text-[#19322F] placeholder-gray-400 focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all text-base font-sf-pro leading-relaxed resize-y min-h-[200px]" id="description" placeholder={dictionary?.admin?.formDescriptionPlaceholder || "Describe the property features, neighborhood, and unique selling points..."}></textarea>
          </div>
        </div>

        {/* Gallery */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-[#D9ECC8]/30 flex justify-between items-center bg-gradient-to-r from-[#D9ECC8]/10 to-transparent">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#19322F]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#19322F]">{dictionary?.admin?.formGallery || "Gallery"}</h2>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded font-sf-pro">JPG, PNG, WEBP</span>
          </div>
          <div className="p-8">
            <div onClick={() => fileInputRef.current?.click()} className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 p-10 text-center hover:bg-[#D9ECC8]/10 hover:border-[#006655]/40 transition-colors cursor-pointer group">
              <input ref={fileInputRef} onChange={handleImageSelect} className="hidden" multiple type="file" accept="image/*" />
              <div className="flex flex-col items-center justify-center space-y-3 cursor-pointer">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-[#006655] group-hover:scale-110 transition-transform duration-300">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-medium text-[#19322F] font-sf-pro cursor-pointer">{dictionary?.admin?.formBrowseImages || "Click to browse images"}</p>
                  <p className="text-xs text-gray-400 font-sf-pro cursor-pointer">{dictionary?.admin?.formMaxFileSize || "Max file size 5MB per image"}</p>
                </div>
              </div>
            </div>
            
            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                {gallery.map((img, idx) => (
                  <div key={idx} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm">
                    <img alt={img.alt || `Preview ${idx}`} className="w-full h-full object-cover" src={img.url} />
                    <div className="absolute inset-0 bg-[#19322F]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                      <button onClick={(e) => { e.preventDefault(); removeImage(idx); }} className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer" type="button"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    {idx === 0 && <span className="absolute top-2 left-2 bg-[#006655] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm font-sf-pro uppercase tracking-wider">{dictionary?.admin?.formMain || "Main"}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 space-y-8">
        {/* Location */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#D9ECC8]/30 flex items-center gap-3 bg-gradient-to-r from-[#D9ECC8]/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#19322F]">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#19322F]">{dictionary?.admin?.formLocation || "Location"}</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#19322F] mb-1.5 font-sf-pro" htmlFor="location">{dictionary?.admin?.formAddress || "Address"}</label>
              <div className="flex gap-2">
                <input required name="location" value={formData.location} onChange={handleChange} onBlur={geocodeAddress} onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); geocodeAddress(); } }} className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-[#19322F] placeholder-gray-400 focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all text-sm font-sf-pro" id="location" placeholder={dictionary?.admin?.formAddressPlaceholder || "Street Address, City, Zip"} type="text" />
                <button type="button" onClick={geocodeAddress} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2.5 rounded-md transition-colors cursor-pointer flex-shrink-0" title={dictionary?.admin?.formSearchMap || "Search Map"}>
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative h-48 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center group z-0">
               {formData.lat && formData.lng ? (
                 <PropertyMap key={`${formData.lat}-${formData.lng}`} lat={formData.lat} lng={formData.lng} title={formData.title || "Property Location"} />
               ) : (
                 <span className="text-gray-400 text-sm">{dictionary?.admin?.formSearchMap || "Map Preview"}</span>
               )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24 z-10">
          <div className="px-6 py-4 border-b border-[#D9ECC8]/30 flex items-center gap-3 bg-gradient-to-r from-[#D9ECC8]/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-[#D9ECC8] flex items-center justify-center text-[#19322F]">
              <Ruler className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#19322F]">{dictionary?.admin?.formDetails || "Details"}</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="group">
                <label className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block" htmlFor="size_sq_m">{dictionary?.admin?.formArea || "Area (m²)"} <span className="text-red-500">*</span></label>
                <input required name="size_sq_m" value={formData.size_sq_m} onChange={handleChange} className="w-full text-left px-3 py-2 rounded border border-gray-200 bg-gray-50 text-[#19322F] focus:bg-white focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all font-sf-pro text-sm cursor-text" id="size_sq_m" placeholder="0" type="number" />
              </div>
              <div className="group">
                <label className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block" htmlFor="year_built">{dictionary?.admin?.formYearBuilt || "Year Built"}</label>
                <input name="year_built" value={formData.year_built} onChange={handleChange} className="w-full text-left px-3 py-2 rounded border border-gray-200 bg-gray-50 text-[#19322F] focus:bg-white focus:ring-1 focus:ring-[#006655] focus:border-[#006655] transition-all font-sf-pro text-sm cursor-text" id="year_built" placeholder="YYYY" type="number" />
              </div>
            </div>
            
            <hr className="border-gray-100" />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#19322F] font-sf-pro flex items-center gap-2">
                  <Bed className="w-4 h-4 text-gray-400" /> {dictionary?.admin?.formBedrooms || "Bedrooms"}
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => handleNumberChange('beds', -1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer">-</button>
                  <input readOnly value={formData.beds} className="w-10 text-center border-none bg-transparent text-[#19322F] p-0 focus:ring-0 text-sm font-medium font-sf-pro" type="text" />
                  <button onClick={() => handleNumberChange('beds', 1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer">+</button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#19322F] font-sf-pro flex items-center gap-2">
                  <Bath className="w-4 h-4 text-gray-400" /> {dictionary?.admin?.formBathrooms || "Bathrooms"}
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => handleNumberChange('baths', -1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer">-</button>
                  <input readOnly value={formData.baths} className="w-10 text-center border-none bg-transparent text-[#19322F] p-0 focus:ring-0 text-sm font-medium font-sf-pro" type="text" />
                  <button onClick={() => handleNumberChange('baths', 1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer">+</button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#19322F] font-sf-pro flex items-center gap-2">
                  <Car className="w-4 h-4 text-gray-400" /> {dictionary?.admin?.formParking || "Parking"}
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => handleNumberChange('parking_spaces', -1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer">-</button>
                  <input readOnly value={formData.parking_spaces} className="w-10 text-center border-none bg-transparent text-[#19322F] p-0 focus:ring-0 text-sm font-medium font-sf-pro" type="text" />
                  <button onClick={() => handleNumberChange('parking_spaces', 1)} type="button" className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer">+</button>
                </div>
              </div>
            </div>
            
            <hr className="border-gray-100" />
            
            <div>
              <h3 className="text-sm font-bold text-[#19322F] mb-3 font-sf-pro uppercase tracking-wider text-xs text-gray-500">{dictionary?.admin?.formAmenities || "Amenities"}</h3>
              <div className="space-y-2">
                {availableAmenities.map(amenity => (
                  <label key={amenity} className="flex items-center gap-2.5 cursor-pointer group">
                    <input 
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="w-4 h-4 text-[#006655] border-gray-300 rounded focus:ring-[#006655] cursor-pointer" 
                      type="checkbox" 
                    />
                    <span className="text-sm text-gray-700 font-sf-pro group-hover:text-[#19322F] transition-colors cursor-pointer">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 hidden md:flex flex-col gap-3">
               <button disabled={loading} type="submit" className="w-full py-3 rounded-lg bg-[#006655] hover:bg-[#19322F] text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 font-sf-pro cursor-pointer">
                  {loading ? (initialData?.id ? (dictionary?.admin?.formUpdating || 'Updating...') : (dictionary?.admin?.formSaving || 'Saving...')) : <><Save className="w-4 h-4" /> {initialData?.id ? (dictionary?.admin?.formUpdateProperty || 'Update Property') : (dictionary?.admin?.formSaveProperty || "Save Property")}</>}
              </button>
              <button type="button" onClick={() => router.push('/admin/properties')} className="w-full py-3 rounded-lg border border-gray-300 bg-white text-[#19322F] hover:bg-gray-50 transition-colors font-medium font-sf-pro cursor-pointer">
                  {dictionary?.admin?.formCancel || "Cancel"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Sticky Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-xl md:hidden z-40 flex gap-3">
        <button type="button" onClick={() => router.push('/admin/properties')} className="flex-1 py-3 rounded-lg border border-gray-300 bg-white text-[#19322F] font-medium font-sf-pro cursor-pointer">
            {dictionary?.admin?.formCancel || "Cancel"}
        </button>
        <button disabled={loading} type="submit" className="flex-1 py-3 rounded-lg bg-[#006655] text-white font-medium font-sf-pro flex justify-center items-center gap-2 cursor-pointer">
            {loading ? (initialData?.id ? (dictionary?.admin?.formUpdating || 'Updating...') : (dictionary?.admin?.formSaving || 'Saving...')) : (initialData?.id ? (dictionary?.admin?.formUpdateProperty || 'Update Property') : (dictionary?.admin?.formSaveProperty || 'Save'))}
        </button>
      </div>
    </form>
  );
}
