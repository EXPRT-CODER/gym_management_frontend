"use client";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Home, User, LogOut, Dumbbell, Menu, X } from "lucide-react";
import { clearSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
const navItems = [{
	to: "/user/home",
	label: "Home",
	icon: Home
}, {
	to: "/user/profile",
	label: "Profile",
	icon: User
}];
export function UserLayout() {
	const [menuOpen, setMenuOpen] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const pageTitles = {
		"/user/home": "Welcome Back",
		"/user/profile": "My Profile"
	};
	const title = pageTitles[location.pathname] || "Home";
	const handleLogout = () => {
		clearSession();
		setMenuOpen(false);
		navigate("/login");
	};
	return <div className="min-h-screen bg-black">
      {	/* Header */}
      <header className="sticky top-0 z-50 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          { /* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-gradient-to-br from-lime-400 to-lime-500 shadow-lg shadow-lime-500/25">
              <Dumbbell className="size-5 text-black" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold text-white tracking-tight">
                FitZone
              </h1>
              <p className="text-[9px] uppercase tracking-[0.2em] text-lime-400 font-semibold">
                Member Portal
              </p>
            </div>
          </div>

          { /* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => cn("flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all", isActive ? "bg-lime-400/10 text-lime-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50")}>
                <item.icon className="size-4" />
                {item.label}
              </NavLink>)}
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all ml-2">
              <LogOut className="size-4" />
              Logout
            </button>
          </nav>

          { /* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800">
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        { /* Mobile menu */}
        {menuOpen && <div className="md:hidden border-t border-zinc-800/50 bg-zinc-950/95 backdrop-blur-xl">
            <nav className="p-4 space-y-2">
              {navItems.map((item) => <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className={({ isActive }) => cn("flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all", isActive ? "bg-lime-400/10 text-lime-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50")}>
                  <item.icon className="size-5" />
                  {item.label}
                </NavLink>)}
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <LogOut className="size-5" />
                Logout
              </button>
            </nav>
          </div>}
      </header>

      { /* Page Title */}
      <div className="border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h2 className="font-heading text-2xl lg:text-3xl font-bold text-white">
            {title}
          </h2>
        </div>
      </div>

      { /* Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>;
 }
