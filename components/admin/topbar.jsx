"use client";

import { Menu, Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getDisplayRole, getUserInitials, useSessionUser } from "@/lib/auth";

const pageTitles = {
	"/admin/home": "Dashboard",
	"/admin/clients": "Clients",
	"/admin/team": "Team",
	"/admin/profile": "Profile"
};

export function AdminTopbar({ onMenuClick }) {
	const location = useLocation();
	const currentUser = useSessionUser();
	const title = pageTitles[location.pathname] || "Dashboard";

	return (
		<header className="sticky top-0 z-30 h-16 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl">
			<div className="flex h-full items-center justify-between px-4 lg:px-6">
				<div className="flex items-center gap-4">
					<button
						onClick={onMenuClick}
						className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white lg:hidden"
					>
						<Menu className="size-5" />
					</button>

					<h2 className="font-heading text-xl font-bold text-white lg:text-2xl">
						{title}
					</h2>
				</div>

				<div className="flex items-center gap-3">
					<div className="hidden items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 transition-colors focus-within:border-lime-500/50 md:flex">
						<Search className="size-4 text-zinc-500" />
						<input
							type="text"
							placeholder="Search..."
							className="w-40 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none lg:w-56"
						/>
					</div>

					<button className="relative rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white">
						<Bell className="size-5" />
						<span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-lime-400" />
					</button>

					<div className="flex items-center gap-3 border-l border-zinc-800 pl-3">
						<Avatar className="size-9 border border-lime-500/20">
							<AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || "Admin"} className="object-cover" />
							<AvatarFallback className="bg-gradient-to-br from-lime-400 to-lime-500 text-sm font-bold text-black">
								{getUserInitials(currentUser?.name || "Admin")}
							</AvatarFallback>
						</Avatar>

						<div className="hidden sm:block">
							<p className="text-sm font-medium text-white">
								{currentUser?.name || "Admin"}
							</p>
							<p className="text-xs text-zinc-500">
								{getDisplayRole(currentUser?.role || "admin")} -{" "}
								{currentUser?.email || "admin@fitzone.com"}
							</p>
						</div>
					</div>
				</div>
			</div>
		</header>
	);
}
