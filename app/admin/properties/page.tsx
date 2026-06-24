import { getProperties } from "@/app/actions/admin";
import Image from "next/image";

export default async function AdminPropertiesPage() {
  const properties = await getProperties();

  return (
    <div className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 pt-8 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#19322F]">Properties</h1>
          <p className="text-[#19322F]/60 mt-1 text-sm">View and manage all properties in the system.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="material-icons text-[#19322F]/40 group-focus-within:text-[#006655] text-xl">search</span>
            </div>
            <input className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-white text-[#19322F] shadow-sm placeholder-[#19322F]/30 focus:ring-2 focus:ring-[#006655] focus:border-transparent transition-all text-sm" placeholder="Search properties..." type="text" />
          </div>
          <button className="inline-flex items-center justify-center px-4 py-2.5 border border-[#006655] text-sm font-medium rounded-lg text-white bg-[#006655] hover:bg-[#004d40] focus:outline-none transition-colors whitespace-nowrap shadow-sm">
            <span className="material-icons text-lg mr-2">add</span>
            New Property
          </button>
        </div>
      </div>

      <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-[#19322F]/50 mb-2">
        <div className="col-span-5">Property Details</div>
        <div className="col-span-3">Status & Type</div>
        <div className="col-span-2">Price</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-gray-100 shadow-sm">
          <p className="text-gray-500">No properties found.</p>
        </div>
      ) : (
        properties.map((prop) => {
          return (
            <div key={prop.id} className="user-card group relative rounded-xl p-5 shadow-sm border bg-white border-gray-100 hover:bg-[#EEF6F6] flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-colors">
              <div className="col-span-12 md:col-span-5 flex items-center w-full">
                <div className="h-16 w-16 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center relative">
                  <span className="material-icons text-gray-400">home</span>
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-[#19322F] truncate">{prop.title}</div>
                  <div className="text-xs text-[#19322F]/60 truncate">{prop.location}</div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 rounded text-[#19322F]/50">ID: {prop.id.substring(0, 8)}</div>
                </div>
              </div>
              <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${prop.type === 'Sale' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                  {prop.type}
                </span>
                {prop.is_featured && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-yellow-100 text-yellow-800">
                    <span className="material-icons text-[14px] mr-1">star</span> Featured
                  </span>
                )}
              </div>
              <div className="col-span-12 md:col-span-2 w-full flex items-center">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#19322F]/40 md:hidden">Price</div>
                  <div className="text-sm font-semibold text-[#19322F]">
                    {prop.price}
                  </div>
                </div>
              </div>
              <div className="col-span-12 md:col-span-2 w-full flex justify-end">
                <button className="inline-flex items-center p-2 text-gray-400 hover:text-[#006655] focus:outline-none transition-colors">
                  <span className="material-icons text-xl">edit</span>
                </button>
                <button className="inline-flex items-center p-2 text-gray-400 hover:text-red-500 focus:outline-none transition-colors ml-2">
                  <span className="material-icons text-xl">delete</span>
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
