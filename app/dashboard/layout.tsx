import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { MobileBottomNav } from '@/components/MobileBottomNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0A0B10] pb-16 lg:pb-0">
      <Sidebar />
      <div className="lg:pl-64">
        <Navbar />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}

