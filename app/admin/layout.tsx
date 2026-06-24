import AdminNav from "./AdminNav";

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
      <AdminNav />

      {children}
    </div>
  );
}
