import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#EEF6F6] text-[#19322F] min-h-screen flex flex-col antialiased">
      {/* Include fonts/icons for the admin panel template */}
      <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* Admin Navbar */}
      <nav className="bg-white border-b border-[#19322F]/5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          <div className="flex items-center gap-12">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#006655] text-2xl">apartment</span>
              <span className="font-bold text-lg tracking-tight text-[#19322F]">LuxeEstate</span>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link className="text-[#19322F]/60 hover:text-[#006655] px-1 py-2 text-sm font-medium transition-colors" href="/admin">Dashboard</Link>
              <Link className="text-[#19322F]/60 hover:text-[#006655] px-1 py-2 text-sm font-medium transition-colors" href="/admin/properties">Properties</Link>
              <Link className="text-[#19322F]/60 hover:text-[#006655] px-1 py-2 text-sm font-medium transition-colors" href="/admin/users">Users</Link>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <button className="text-[#19322F]/60 hover:text-[#006655] transition-colors relative">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            <button className="flex items-center gap-2 ml-2">
              <div className="h-8 w-8 rounded-full bg-[#19322F]/10 flex items-center justify-center overflow-hidden border border-[#19322F]/10">
                <span className="material-symbols-outlined text-[#19322F]/60 text-lg">person</span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {children}
    </div>
  );
}
