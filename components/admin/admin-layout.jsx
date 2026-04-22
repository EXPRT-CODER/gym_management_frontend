"use client";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AdminSidebar } from "./sidebar";
import { AdminTopbar } from "./topbar";
export function AdminLayout() {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	return <div className="min-h-screen bg-black">
      <div className="flex">
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
          <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>;
}
