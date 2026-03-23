import Sidebar from "@/components/Sidebar";
import { Outlet } from "react-router-dom";
export default function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="md:ml-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
