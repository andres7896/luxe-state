import { getUsers } from "@/app/actions/admin";
import RoleSelector from "./RoleSelector";

export default async function UsersPage() {
  const users = await getUsers();

  return (
    <div className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 pt-8 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#19322F]">User Directory</h1>
          <p className="text-[#19322F]/60 mt-1 text-sm">Manage user access and roles for your properties.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="material-icons text-[#19322F]/40 group-focus-within:text-[#006655] text-xl">search</span>
            </div>
            <input className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-white text-[#19322F] shadow-sm placeholder-[#19322F]/30 focus:ring-2 focus:ring-[#006655] focus:border-transparent transition-all text-sm" placeholder="Search by name, email..." type="text" />
          </div>
        </div>
      </div>

      <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-[#19322F]/50 mb-2">
        <div className="col-span-4">User Details</div>
        <div className="col-span-4">Role & Status</div>
        <div className="col-span-2">Joined</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-gray-100 shadow-sm">
          <p className="text-gray-500">No users found.</p>
        </div>
      ) : (
        users.map((user) => {
          const avatarUrl = user.raw_user_meta_data?.avatar_url || `https://ui-avatars.com/api/?name=${user.email}&background=random`;
          const displayName = user.raw_user_meta_data?.name || user.email.split('@')[0];
          
          let roleLabel = 'User';
          let roleColor = 'text-gray-600 bg-gray-100';
          if (user.role === 'admin') { roleLabel = 'Administrator'; roleColor = 'text-white bg-[#19322F]'; }
          else if (user.role === 'broker') { roleLabel = 'Broker'; roleColor = 'text-[#006655] bg-[#006655]/10'; }
          else if (user.role === 'agent') { roleLabel = 'Agent'; roleColor = 'text-gray-600 bg-gray-200'; }
          else if (user.role === 'viewer') { roleLabel = 'Viewer'; roleColor = 'text-gray-500 bg-gray-100'; }

          return (
            <div key={user.id} className={`user-card group relative rounded-xl p-5 shadow-sm border ${user.role === 'admin' ? 'bg-[#D9ECC8]/30 border-[#006655]/20' : 'bg-white border-gray-100 hover:bg-[#EEF6F6]'} flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-colors`}>
              <div className="col-span-12 md:col-span-4 flex items-center w-full">
                <div className="relative flex-shrink-0">
                  <img alt={`Portrait of ${displayName}`} className="h-12 w-12 rounded-full object-cover border border-gray-200" src={avatarUrl} />
                  <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white ${user.role === 'admin' ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-[#19322F] truncate">{displayName}</div>
                  <div className="text-xs text-[#19322F]/60 truncate">{user.email}</div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 rounded text-[#19322F]/50">ID: {user.id.substring(0, 8)}</div>
                </div>
              </div>
              <div className="col-span-12 md:col-span-4 w-full flex items-center justify-between md:justify-start gap-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${roleColor}`}>
                  {roleLabel}
                </span>
                <div className="flex items-center text-xs text-[#19322F]/60">
                  <span className={`material-icons text-[14px] mr-1 ${user.role === 'admin' ? 'text-[#006655]' : 'text-gray-400'}`}>
                    {user.role === 'admin' ? 'check_circle' : 'schedule'}
                  </span>
                  {user.role === 'admin' ? 'Active' : 'Registered'}
                </div>
              </div>
              <div className="col-span-12 md:col-span-2 w-full flex items-center">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#19322F]/40 md:hidden">Joined</div>
                  <div className="text-sm font-semibold text-[#19322F]">
                    {new Date(user.created_at).toLocaleDateString()}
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
    </div>
  );
}
