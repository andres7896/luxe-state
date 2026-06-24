import { getUsers } from "@/app/actions/admin";
import RoleSelector from "./RoleSelector";
import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import Link from "next/link";

interface UsersPageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("NEXT_LOCALE")?.value;
  const locale: Locale = locales.includes(localeCookie as Locale) ? (localeCookie as Locale) : defaultLocale;
  const dictionary = await getDictionary(locale);

  const users = await getUsers();

  return (
    <>
      <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#19322F]">{dictionary.admin?.userDirectory || "User Directory"}</h1>
            <p className="text-[#19322F]/60 mt-1 text-sm">{dictionary.admin?.manageUsers || "Manage user access and roles for your properties."}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-icons text-[#19322F]/40 group-focus-within:text-[#006655] text-xl">search</span>
              </div>
              <input className="block w-full pl-10 pr-3 py-2.5 border border-[#19322F]/10 rounded-lg bg-white text-[#19322F] shadow-sm placeholder-[#19322F]/30 focus:ring-2 focus:ring-[#006655] focus:bg-white transition-all text-sm" placeholder={dictionary.admin?.searchUsers || "Search by name, email..."} type="text"/>
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2.5 border border-[#006655] text-sm font-medium rounded-lg text-[#006655] bg-transparent hover:bg-[#006655]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#006655] transition-colors whitespace-nowrap cursor-pointer">
              <span className="material-icons text-lg mr-2">add</span>
              {dictionary.admin?.addUser || "Add User"}
            </button>
          </div>
        </div>
        <div className="mt-8 flex gap-6 border-b border-[#19322F]/10 overflow-x-auto">
          <button className="pb-3 text-sm font-semibold text-[#006655] border-b-2 border-[#006655] cursor-pointer">{dictionary.admin?.allUsers || "All Users"}</button>
          <button className="pb-3 text-sm font-medium text-[#19322F]/60 hover:text-[#19322F] transition-colors cursor-pointer">{dictionary.admin?.agents || "Agents"}</button>
          <button className="pb-3 text-sm font-medium text-[#19322F]/60 hover:text-[#19322F] transition-colors cursor-pointer">{dictionary.admin?.brokers || "Brokers"}</button>
          <button className="pb-3 text-sm font-medium text-[#19322F]/60 hover:text-[#19322F] transition-colors cursor-pointer">{dictionary.admin?.admins || "Admins"}</button>
        </div>
      </header>

      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 space-y-4">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-[#19322F]/50 mb-2">
          <div className="col-span-4">{dictionary.admin?.userDetails || "User Details"}</div>
          <div className="col-span-3">{dictionary.admin?.roleAndStatus || "Role & Status"}</div>
          <div className="col-span-3">{dictionary.admin?.performanceJoined || "Performance / Joined"}</div>
          <div className="col-span-2 text-right">{dictionary.admin?.actions || "Actions"}</div>
        </div>

        {users.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-100 shadow-sm">
            <p className="text-gray-500">{dictionary.admin?.noUsersFound || "No users found."}</p>
          </div>
        ) : (
          users.map((user) => {
            const avatarUrl = user.raw_user_meta_data?.avatar_url || `https://ui-avatars.com/api/?name=${user.email}&background=random`;
            const displayName = user.raw_user_meta_data?.name || user.email.split('@')[0];
            
            let roleLabel = dictionary.admin?.user || 'User';
            let roleColorClasses = 'bg-gray-100 text-gray-600';
            let statusIcon = 'schedule';
            let statusColor = 'text-gray-400';
            let statusText = dictionary.admin?.registered || 'Registered';
            let statusDot = 'bg-gray-400';
            let cardBg = 'bg-white border-gray-100 hover:bg-[#D9ECC8]';
            
            if (user.role === 'admin') { 
              roleLabel = dictionary.admin?.administrator || 'Administrator'; 
              roleColorClasses = 'bg-[#19322F] text-white';
              statusIcon = 'check_circle';
              statusColor = 'text-[#006655]';
              statusText = dictionary.admin?.active || 'Active';
              statusDot = 'bg-yellow-400';
            }
            else if (user.role === 'broker') { 
              roleLabel = dictionary.admin?.broker || 'Broker'; 
              roleColorClasses = 'bg-[#006655]/10 text-[#006655]';
              statusIcon = 'check_circle';
              statusColor = 'text-[#006655]';
              statusText = dictionary.admin?.active || 'Active';
              statusDot = 'bg-green-400';
              cardBg = 'bg-[#D9ECC8] border-transparent hover:shadow-sm'; 
            }
            else if (user.role === 'agent') { 
              roleLabel = dictionary.admin?.agent || 'Agent'; 
              roleColorClasses = 'bg-gray-100 text-gray-600';
              statusIcon = 'schedule';
              statusColor = 'text-gray-400';
              statusText = dictionary.admin?.away || 'Away';
              statusDot = 'bg-transparent';
            }
            else if (user.role === 'viewer') { 
              roleLabel = dictionary.admin?.viewer || 'Viewer'; 
              roleColorClasses = 'bg-gray-100 text-gray-500';
              statusIcon = 'remove_circle_outline';
              statusColor = 'text-gray-500';
              statusText = dictionary.admin?.inactive || 'Inactive';
              statusDot = 'bg-gray-400';
            }

            return (
              <div key={user.id} className={`user-card group relative rounded-xl p-5 shadow-sm border flex flex-col md:grid md:grid-cols-12 gap-4 items-center z-10 transition-all ${cardBg}`}>
                <div className="col-span-12 md:col-span-4 flex items-center w-full cursor-pointer">
                  <div className="relative flex-shrink-0">
                    <img alt={`Portrait of ${displayName}`} className={`h-12 w-12 rounded-full object-cover ${user.role === 'broker' ? 'border-2 border-white' : ''} ${user.role === 'viewer' ? 'grayscale' : ''}`} src={avatarUrl} />
                    {statusDot !== 'bg-transparent' && (
                      <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white ${statusDot}`}></span>
                    )}
                  </div>
                  <div className="ml-4 overflow-hidden">
                    <div className={`text-sm font-bold ${user.role === 'viewer' ? 'text-[#19322F]/60' : 'text-[#19322F]'} truncate group-hover:text-[#006655] transition-colors`}>{displayName}</div>
                    <div className={`text-xs ${user.role === 'viewer' ? 'text-[#19322F]/40' : 'text-[#19322F]/60'} truncate`}>{user.email}</div>
                    <div className={`mt-1 text-[10px] px-2 py-0.5 inline-block ${user.role === 'broker' ? 'bg-white/50 text-[#19322F]/60' : 'bg-gray-50 text-[#19322F]/50 group-hover:bg-white/50'} rounded transition-colors`}>ID: {user.id.substring(0, 8)}</div>
                  </div>
                </div>
                
                <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${roleColorClasses}`}>
                    {roleLabel}
                  </span>
                  <div className={`flex items-center text-xs ${user.role === 'viewer' ? 'text-[#19322F]/40' : 'text-[#19322F]/60'}`}>
                    <span className={`material-icons text-[14px] mr-1 ${statusColor}`}>{statusIcon}</span>
                    {statusText}
                  </div>
                </div>

                <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#19322F]/40">{dictionary.admin?.joined || "Joined"}</div>
                    <div className={`text-sm font-semibold ${user.role === 'viewer' ? 'text-[#19322F]/60' : 'text-[#19322F]'}`}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#19322F]/40">{dictionary.admin?.properties || "Properties"}</div>
                    <div className={`text-sm font-semibold ${user.role === 'viewer' ? 'text-[#19322F]/60' : 'text-[#19322F]'}`}>
                      {user.role === 'admin' ? '-' : '0'}
                    </div>
                  </div>
                </div>

                <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
                  <RoleSelector userId={user.id} currentRole={user.role} />
                </div>
              </div>
            );
          })
        )}
      </main>

      <footer className="mt-auto border-t border-[#19322F]/5 bg-[#EEF6F6] py-6 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-[#19322F]/60">
                {dictionary.admin?.showing || "Showing"} <span className="font-medium text-[#19322F]">{Math.min(1, users.length)}</span> {dictionary.admin?.to || "to"} <span className="font-medium text-[#19322F]">{users.length}</span> {dictionary.admin?.of || "of"} <span className="font-medium text-[#19322F]">{users.length}</span> {dictionary.admin?.users || "users"}
              </p>
            </div>
            <div>
              <nav aria-label="Pagination" className="relative z-0 inline-flex rounded-md shadow-none -space-x-px">
                <a className="relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium text-[#19322F]/50 hover:text-[#006655] transition-colors cursor-pointer" href="#">
                  <span className="sr-only">Previous</span>
                  <span className="material-icons text-xl">chevron_left</span>
                </a>
                <a aria-current="page" className="z-10 bg-[#006655] text-white relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm cursor-pointer" href="#">
                  1
                </a>
                <a className="relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium text-[#19322F]/50 hover:text-[#006655] transition-colors cursor-pointer" href="#">
                  <span className="sr-only">Next</span>
                  <span className="material-icons text-xl">chevron_right</span>
                </a>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
