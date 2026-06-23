"use client";

import Link from "next/link";
import { Building2, Bell, User as UserIcon, LogOut } from "lucide-react";
import { useTranslation } from "@/i18n/I18nProvider";
import { LanguageSelector } from "./LanguageSelector";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";

export function Navbar() {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 backdrop-blur-md border-b border-nordic-dark/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <Building2 className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark">
              LuxeEstate
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link href="#" className="text-mosque font-medium text-sm border-b-2 border-mosque px-1 py-1">
              {t('navbar.buy')}
            </Link>
            <Link href="#" className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all">
              {t('navbar.rent')}
            </Link>
            <Link href="#" className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all">
              {t('navbar.sell')}
            </Link>
            <Link href="#" className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all">
              {t('navbar.savedHomes')}
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <LanguageSelector />
            <button className="text-nordic-dark hover:text-mosque cursor-pointer transition-colors relative">
              <Bell className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light"></span>
            </button>
            {user ? (
              <div className="flex items-center pl-2 border-l border-nordic-dark/10 ml-2">
                <button className="flex items-center gap-2 cursor-pointer mr-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent hover:ring-mosque transition-all">
                    {user.user_metadata?.avatar_url ? (
                      <img
                        alt="Profile"
                        className="w-full h-full object-cover"
                        src={user.user_metadata.avatar_url}
                      />
                    ) : (
                      <UserIcon className="w-5 h-5 text-nordic-dark/70" />
                    )}
                  </div>
                </button>
                <button
                  onClick={handleLogout}
                  className="text-nordic-dark/70 hover:text-red-500 cursor-pointer transition-colors"
                  title={t('navbar.logout')}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="pl-4 border-l border-nordic-dark/10 ml-2">
                <Link href="/login" className="px-4 py-2 text-sm font-medium text-white bg-mosque rounded-lg hover:opacity-90 transition-opacity">
                  {t('navbar.login')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu (hidden by default) */}
      <div className="md:hidden border-t border-nordic-dark/5 bg-background-light overflow-hidden h-0 transition-all duration-300">
        <div className="px-4 py-2 space-y-1">
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10">{t('navbar.buy')}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5">{t('navbar.rent')}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5">{t('navbar.sell')}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5">{t('navbar.savedHomes')}</Link>
        </div>
      </div>
    </nav>
  );
}
