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
    { value: 'admin', label: 'Administrator', icon: 'shield', color: 'text-[#006655]', bg: 'bg-[#006655]/10' },
    { value: 'broker', label: 'Broker', icon: 'business_center', color: 'text-blue-600', bg: 'bg-blue-100' },
    { value: 'agent', label: 'Agent', icon: 'support_agent', color: 'text-gray-600', bg: 'bg-gray-100' },
    { value: 'viewer', label: 'Viewer', icon: 'visibility', color: 'text-gray-500', bg: 'bg-gray-100' },
    { value: 'user', label: 'User', icon: 'person', color: 'text-gray-500', bg: 'bg-gray-100' },
  ];

  const handleRoleChange = async (newRole: string) => {
    setIsOpen(false);
    if (newRole === currentRole) return;
    
    setIsPending(true);
    await changeUserRole(userId, newRole);
    setIsPending(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className="inline-flex items-center px-4 py-2 border border-gray-200 bg-white shadow-sm text-xs font-medium rounded-lg text-[#19322F] hover:bg-gray-50 focus:outline-none transition-colors w-full md:w-auto justify-center disabled:opacity-50"
      >
        {isPending ? "Updating..." : "Change Role"}
        <span className="material-icons text-[16px] ml-2">
          {isOpen ? "expand_less" : "expand_more"}
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right">
          <div className="py-1">
            {roles.map((r) => (
              <button
                key={r.value}
                onClick={() => handleRoleChange(r.value)}
                className={`group w-full flex items-center px-4 py-3 text-xs ${
                  currentRole === r.value ? 'bg-gray-50 font-bold text-[#19322F]' : 'text-gray-700 hover:bg-gray-50'
                } transition-colors`}
              >
                <span className={`material-icons text-sm mr-3 ${currentRole === r.value ? r.color : 'text-gray-400'}`}>
                  {r.icon}
                </span>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
