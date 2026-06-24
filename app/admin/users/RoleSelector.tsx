"use client";

import { useState, useRef, useEffect } from "react";
import { changeUserRole } from "@/app/actions/admin";

export default function RoleSelector({ userId, currentRole }: { userId: string, currentRole: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roles = [
    { value: 'admin', label: 'Administrator', icon: 'shield' },
    { value: 'broker', label: 'Broker', icon: 'business_center' },
    { value: 'agent', label: 'Agent', icon: 'support_agent' },
    { value: 'viewer', label: 'Viewer', icon: 'visibility' },
    { value: 'user', label: 'User', icon: 'person' },
  ];

  const handleRoleChange = async (newRole: string) => {
    setIsOpen(false);
    if (newRole === currentRole) return;
    
    setIsPending(true);
    await changeUserRole(userId, newRole);
    setIsPending(false);
  };

  const isAdmin = currentRole === 'admin';

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className={
          isAdmin
            ? "inline-flex items-center px-4 py-2 bg-[#006655] text-white shadow-md text-xs font-medium rounded-lg hover:bg-[#004d40] focus:outline-none transition-colors w-full md:w-auto justify-center disabled:opacity-50 cursor-pointer"
            : "inline-flex items-center px-4 py-2 border border-gray-200 bg-transparent text-xs font-medium rounded-lg text-[#19322F]/70 hover:border-[#19322F] hover:text-[#19322F] focus:outline-none transition-colors w-full md:w-auto justify-center group-hover:bg-white group-hover:shadow-sm disabled:opacity-50 cursor-pointer"
        }
      >
        {isPending ? "Updating..." : "Change Role"}
        <span className="material-icons text-[16px] ml-2">
          {isOpen ? "expand_less" : "expand_more"}
        </span>
      </button>

      {isOpen && (
        <div className={`absolute top-full right-0 mt-2 w-48 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in-down ${isAdmin ? 'bg-[#006655]' : 'bg-white'}`}>
          <div className="py-1">
            {roles.map((r) => {
              const isActive = currentRole === r.value;
              
              if (isAdmin) {
                // Dark dropdown style
                return (
                  <button
                    key={r.value}
                    onClick={() => handleRoleChange(r.value)}
                    className={`group w-full flex items-center px-4 py-3 text-xs transition-colors cursor-pointer ${
                      isActive ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className={`material-icons text-sm mr-3 ${isActive ? 'text-white' : 'text-white/50 group-hover:text-white'}`}>
                      {r.icon}
                    </span>
                    {r.label}
                  </button>
                );
              } else {
                // Light dropdown style
                return (
                  <button
                    key={r.value}
                    onClick={() => handleRoleChange(r.value)}
                    className={`group w-full flex items-center px-4 py-3 text-xs transition-colors cursor-pointer ${
                      isActive ? 'bg-gray-50 text-[#19322F] font-bold' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className={`material-icons text-sm mr-3 ${isActive ? 'text-[#006655]' : 'text-gray-400 group-hover:text-[#19322F]'}`}>
                      {r.icon}
                    </span>
                    {r.label}
                  </button>
                );
              }
            })}
          </div>
        </div>
      )}
    </div>
  );
}
