"use client";

import { NavLink, useNavigate } from "react-router-dom";
import { Home, Shield, Users, User, LogOut, Dumbbell, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { clearSession, getDisplayRole, useSessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const baseNavItems = [
	{
		to: "/admin/home",
		label: "Dashboard",
		icon: Home
	},
	{
		to: "/admin/clients",
		label: "Clients",
		icon: Users
	},
	{
		to: "/admin/team",
		label: "Team",
		icon: Shield
	},
	{
		to: "/admin/profile",
		label: "Profile",
		icon: User
	}
];

export function AdminSidebar({ isOpen, onClose }) {
	const navigate = useNavigate();
	const currentUser = useSessionUser();
	const navItems =
		currentUser?.role === "admin"
			? baseNavItems.filter((item) => item.to !== "/admin/team")
			: baseNavItems;

	const handleLogout = () => {
		clearSession();
		onClose();
		navigate("/login");
	};

	return (
		<>
			{isOpen && (
				<div
					className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
					onClick={onClose}
				/>
			)}

			<aside
				className={cn(
					"fixed top-0 left-0 z-50 h-full w-72 border-r border-zinc-800/50 bg-zinc-950 transition-transform duration-300 ease-out lg:static lg:z-auto lg:translate-x-0",
					isOpen ? "translate-x-0" : "-translate-x-full"
				)}
			>
				<div className="absolute top-0 left-0 h-full w-1 bg-gradient-to-b from-lime-400 via-lime-500/50 to-transparent" />

				<div className="flex h-full flex-col p-6">
					<div className="mb-10 flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-lime-500 shadow-lg shadow-lime-500/25">
								<Dumbbell className="size-6 text-black" strokeWidth={2.5} />
							</div>
							<div>
								<h1 className="font-heading text-xl font-bold tracking-tight text-white">
									FitZone
								</h1>
								<p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime-400">
									Management Portal
								</p>
							</div>
						</div>

						<button
							onClick={onClose}
							className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white lg:hidden"
						>
							<X className="size-5" />
						</button>
					</div>

					<nav className="flex-1 space-y-2">
						{navItems.map((item) => (
							<NavLink
								key={item.to}
								to={item.to}
								onClick={onClose}
								className={({ isActive }) =>
									cn(
										"flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-all duration-200",
										isActive
											? "border border-lime-400/20 bg-lime-400/10 text-lime-400 shadow-lg shadow-lime-500/5"
											: "text-zinc-400 hover:bg-zinc-800/50 hover:text-white"
									)
								}
							>
								<item.icon className="size-5" />
								<span className="font-sans">{item.label}</span>
							</NavLink>
						))}
					</nav>

					<div className="border-t border-zinc-800/50 pt-6">
						<button
							onClick={handleLogout}
							className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-zinc-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400"
						>
							<LogOut className="size-5" />
							<span className="font-sans text-left font-medium">Logout</span>
						</button>

						<div className="mt-4 px-4">
							<Avatar className="mb-3 size-10 border border-lime-500/20">
								<AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || "Admin"} className="object-cover" />
								<AvatarFallback className="bg-gradient-to-br from-lime-400 to-lime-500 text-sm font-bold text-black">
									{(currentUser?.name || "Admin")
										.split(" ")
										.map((part) => part[0])
										.join("")
										.slice(0, 2)
										.toUpperCase()}
								</AvatarFallback>
							</Avatar>
							<p className="truncate text-sm font-medium text-white">
								{currentUser?.name || "Admin"}
							</p>
							<p className="truncate text-xs text-zinc-500">
								{getDisplayRole(currentUser?.role || "admin")} -{" "}
								{currentUser?.email || "admin@fitzone.com"}
							</p>
						</div>
					</div>
				</div>
			</aside>
		</>
	);
}
