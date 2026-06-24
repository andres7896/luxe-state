"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { useTranslation } from "@/i18n/I18nProvider";
import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <nav className="bg-white border-b border-[#19322F]/5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[#006655] text-2xl">apartment</span>
            <span className="font-bold text-lg tracking-tight text-[#19322F]">LuxeEstate</span>
          </Link>
          <div className="hidden md:flex space-x-8">
            <Link 
              className={`${pathname === "/admin" || pathname === "/" ? "text-[#006655] border-b-2 border-[#006655]" : "text-[#19322F]/60 hover:text-[#006655] transition-colors"} px-1 py-2 text-sm font-medium cursor-pointer`} 
              href="/"
            >
              {t('admin.dashboard')}
            </Link>
            <Link 
              className={`${pathname?.startsWith("/admin/properties") ? "text-[#006655] border-b-2 border-[#006655]" : "text-[#19322F]/60 hover:text-[#006655] transition-colors"} px-1 py-2 text-sm font-medium cursor-pointer`} 
              href="/admin/properties"
            >
              {t('admin.listings')}
            </Link>
            <Link 
              className={`${pathname?.startsWith("/admin/users") ? "text-[#006655] border-b-2 border-[#006655]" : "text-[#19322F]/60 hover:text-[#006655] transition-colors"} px-1 py-2 text-sm font-medium cursor-pointer`} 
              href="/admin/users"
            >
              {t('admin.users')}
            </Link>
            <Link 
              className={`${pathname?.startsWith("/admin/inquiries") ? "text-[#006655] border-b-2 border-[#006655]" : "text-[#19322F]/60 hover:text-[#006655] transition-colors"} px-1 py-2 text-sm font-medium cursor-pointer`} 
              href="#"
            >
              {t('admin.inquiries')}
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <LanguageSelector />
          <button className="text-[#19322F]/60 hover:text-[#006655] transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button className="text-[#19322F]/60 hover:text-[#006655] transition-colors relative cursor-pointer">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          </button>
          
          <div className="flex items-center pl-2 border-l border-[#19322F]/10 ml-2">
            <button className="flex items-center gap-2 cursor-pointer mr-3">
              <div className="h-8 w-8 rounded-full bg-[#19322F]/10 flex items-center justify-center overflow-hidden border border-[#19322F]/10 ring-2 ring-transparent hover:ring-[#006655] transition-all">
                {user?.user_metadata?.avatar_url ? (
                  <img
                    alt="Profile"
                    className="w-full h-full object-cover"
                    src={user.user_metadata.avatar_url}
                  />
                ) : (
                  <span className="material-symbols-outlined text-[#19322F]/60 text-lg">person</span>
                )}
              </div>
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center text-[#19322F]/60 hover:text-red-500 transition-colors cursor-pointer"
              title={t('navbar.logout')}
            >
              <span className="material-symbols-outlined text-xl">logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
