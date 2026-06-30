import React from 'react';
import PropertyForm from '@/components/admin/PropertyForm';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getProperty } from '@/app/actions/admin';
import { notFound } from 'next/navigation';
import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) {
    notFound();
  }

  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("NEXT_LOCALE")?.value;
  const locale: Locale = locales.includes(localeCookie as Locale) ? (localeCookie as Locale) : defaultLocale;
  const dictionary = await getDictionary(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 pb-8">
        <div className="space-y-4">
          <nav aria-label="Breadcrumb" className="flex">
            <ol className="flex items-center space-x-2 text-sm text-gray-500 font-medium font-sf-pro">
              <li><Link href="/admin/properties" className="hover:text-[#006655] transition-colors">{dictionary.admin?.properties || "Properties"}</Link></li>
              <li><ChevronRight className="w-3 h-3 text-gray-400" /></li>
              <li aria-current="page" className="text-[#19322F]">Edit</li>
            </ol>
          </nav>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#19322F] tracking-tight mb-2">{dictionary.admin?.editProperty || "Edit Property"}</h1>
            <p className="text-base text-gray-500 max-w-2xl font-normal font-sf-pro">
                {dictionary.admin?.updatePropertyDesc || "Update the details for this property below."}
            </p>
          </div>
        </div>
      </header>

      <PropertyForm initialData={property} dictionary={dictionary} />
    </div>
  );
}
