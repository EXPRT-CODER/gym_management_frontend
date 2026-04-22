"use client";
import { Outlet } from "react-router-dom";
import { Dumbbell } from "lucide-react";
export function AuthLayout() {
	return <div className="min-h-screen bg-black flex">
      {	/* Left side - branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-zinc-950 items-center justify-center overflow-hidden">
        { /* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-lime-500/10 via-transparent to-transparent" />
        
        { /* Grid pattern */}
        <div className="absolute inset-0 opacity-5" style={{
 backgroundImage: `linear-gradient(to right, #a3e635 1px, transparent 1px),
                              linear-gradient(to bottom, #a3e635 1px, transparent 1px)`,
		backgroundSize: "60px 60px"
	}} />

        {	/* Content */}
        <div className="relative z-10 max-w-md px-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center justify-center size-16 rounded-2xl bg-gradient-to-br from-lime-400 to-lime-500 shadow-2xl shadow-lime-500/30">
              <Dumbbell className="size-8 text-black" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-heading text-4xl font-bold text-white tracking-tight">
                FitZone
              </h1>
              <p className="text-sm uppercase tracking-[0.3em] text-lime-400 font-semibold mt-1">
                Gym Management
              </p>
            </div>
          </div>
          
          <p className="text-xl text-zinc-400 leading-relaxed mb-8">
            Powerful tools to manage your gym, track members, and grow your fitness business.
          </p>

          { /* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
              <p className="font-heading text-2xl font-bold text-lime-400">1.2K+</p>
              <p className="text-xs text-zinc-500 mt-1">Active Members</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
              <p className="font-heading text-2xl font-bold text-lime-400">50+</p>
              <p className="text-xs text-zinc-500 mt-1">Classes Daily</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
              <p className="font-heading text-2xl font-bold text-lime-400">98%</p>
              <p className="text-xs text-zinc-500 mt-1">Satisfaction</p>
            </div>
          </div>
        </div>

        { /* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-lime-500/30 to-transparent" />
      </div>

      { /* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>;
 }
