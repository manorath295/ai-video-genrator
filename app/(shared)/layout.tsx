import { SidebarDemo } from "@/module/dashboard/Navbar";

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex h-screen w-full overflow-hidden bg-gray-50 dark:bg-neutral-950">
    <SidebarDemo />
    <main className="flex-1 overflow-auto">
      {children}
    </main>
  </div>
}
