"use client";

import { useEffect, useState } from "react";
import {
	Calendar,
	CreditCard,
	Crown,
	Dumbbell,
	Image as ImageIcon,
	Shield,
	Target
} from "lucide-react";
import { api, fetchApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const muscleSchedule = {
	0: {
		muscles: "Rest Day - Recovery",
		color: "zinc"
	},
	1: {
		muscles: "Chest + Triceps",
		color: "lime"
	},
	2: {
		muscles: "Back + Biceps",
		color: "blue"
	},
	3: {
		muscles: "Shoulders + Abs",
		color: "purple"
	},
	4: {
		muscles: "Legs + Glutes",
		color: "orange"
	},
	5: {
		muscles: "Arms + Core",
		color: "pink"
	},
	6: {
		muscles: "Full Body / Cardio",
		color: "emerald"
	}
};

const categoryStyles = {
	workout: "bg-lime-500/10 text-lime-400 border-lime-500/20",
	event: "bg-blue-500/10 text-blue-400 border-blue-500/20",
	transformation: "bg-purple-500/10 text-purple-400 border-purple-500/20",
	facility: "bg-orange-500/10 text-orange-400 border-orange-500/20"
};

export function UserHome() {
	const [profile, setProfile] = useState(null);
	const [photos, setPhotos] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		const loadData = async () => {
			setIsLoading(true);
			setError("");

			const [profileResult, photosResult] = await Promise.all([
				fetchApi(api.userProfile),
				fetchApi(api.photos)
			]);

			if (!profileResult.success || !photosResult.success) {
				setError(
					profileResult.error || photosResult.error || "Failed to load your dashboard."
				);
				setIsLoading(false);
				return;
			}

			setProfile(profileResult.data.user);
			setPhotos(photosResult.data.photos || []);
			setIsLoading(false);
		};

		loadData();
	}, []);

	if (isLoading) {
		return <div className="flex items-center justify-center h-64">
        <p className="text-zinc-400">Loading your dashboard...</p>
      </div>;
	}

	if (!profile) {
		return <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
        {error || "Unable to load user profile."}
      </div>;
	}

	const today = new Date().getDay();
	const todaySchedule = muscleSchedule[today];
	const hasAssignedMembership = profile.membership.type !== "Unassigned";
	const quickStats = [
		{
			label: "Current Plan",
			value: profile.membership.type,
			icon: Crown,
			color: "lime"
		},
		{
			label: "Membership Status",
			value: profile.membership.status,
			icon: Shield,
			color: "orange"
		},
		{
			label: "Monthly Fee",
			value: formatCurrency(profile.membership.price),
			icon: CreditCard,
			color: "blue"
		},
		{
			label: "Renewal Date",
			value: formatDate(profile.membership.expiryDate),
			icon: Calendar,
			color: "emerald"
		}
	];

	return <div className="space-y-8">
      {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      <div className="relative p-6 lg:p-8 rounded-2xl bg-gradient-to-br from-lime-500/10 via-lime-600/5 to-transparent border border-lime-500/20 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-lime-500/5 rounded-full blur-3xl" />

        <div className="relative">
          <h2 className="font-heading text-2xl lg:text-3xl font-bold text-white mb-2">
            Welcome back, {profile.name.split(" ")[0]}!
          </h2>
          {hasAssignedMembership ? <p className="text-zinc-400 mb-6">
              Your {profile.membership.type} membership is currently {profile.membership.status.toLowerCase()} and renews on{" "}
              {formatDate(profile.membership.expiryDate)}.
            </p> : <p className="text-zinc-400 mb-6">
              Your membership will appear here after the management team assigns your plan and fee status.
            </p>}

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm font-medium">
            <Dumbbell className="size-4" />
            Stay consistent this week
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat) => <div key={stat.label} className={cn("p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800", "hover:border-zinc-700 transition-colors")}>
            <div className="flex items-center gap-3 mb-3">
              <div className={cn("size-10 rounded-xl flex items-center justify-center", stat.color === "lime" && "bg-lime-500/10 text-lime-400", stat.color === "orange" && "bg-orange-500/10 text-orange-400", stat.color === "blue" && "bg-blue-500/10 text-blue-400", stat.color === "emerald" && "bg-emerald-500/10 text-emerald-400")}>
                <stat.icon className="size-5" />
              </div>
              <p className="text-sm text-zinc-400">{stat.label}</p>
            </div>
            <p className="font-heading text-xl font-bold text-white">{stat.value}</p>
          </div>)}
      </div>

      <div className={cn("p-6 rounded-2xl border", todaySchedule.color === "lime" && "bg-gradient-to-br from-lime-500/10 to-lime-600/5 border-lime-500/20", todaySchedule.color === "blue" && "bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20", todaySchedule.color === "purple" && "bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20", todaySchedule.color === "orange" && "bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20", todaySchedule.color === "pink" && "bg-gradient-to-br from-pink-500/10 to-pink-600/5 border-pink-500/20", todaySchedule.color === "emerald" && "bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20", todaySchedule.color === "zinc" && "bg-gradient-to-br from-zinc-500/10 to-zinc-600/5 border-zinc-500/20")}>
        <div className="flex items-center gap-2 mb-4">
          <Target className={cn("size-5", todaySchedule.color === "lime" && "text-lime-400", todaySchedule.color === "blue" && "text-blue-400", todaySchedule.color === "purple" && "text-purple-400", todaySchedule.color === "orange" && "text-orange-400", todaySchedule.color === "pink" && "text-pink-400", todaySchedule.color === "emerald" && "text-emerald-400", todaySchedule.color === "zinc" && "text-zinc-400")} />
          <h3 className="font-heading text-lg font-bold text-white">Today&apos;s Target</h3>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-heading text-2xl lg:text-3xl font-bold text-white mb-2">
              {todaySchedule.muscles}
            </p>
            <p className="text-sm text-zinc-400">
              {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][today]}
            </p>
          </div>

          <div className={cn("size-16 rounded-2xl flex items-center justify-center", todaySchedule.color === "lime" && "bg-lime-500/20 text-lime-400", todaySchedule.color === "blue" && "bg-blue-500/20 text-blue-400", todaySchedule.color === "purple" && "bg-purple-500/20 text-purple-400", todaySchedule.color === "orange" && "bg-orange-500/20 text-orange-400", todaySchedule.color === "pink" && "bg-pink-500/20 text-pink-400", todaySchedule.color === "emerald" && "bg-emerald-500/20 text-emerald-400", todaySchedule.color === "zinc" && "bg-zinc-500/20 text-zinc-400")}>
            <Dumbbell className="size-8" />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-3">This Week</p>
          <div className="grid grid-cols-7 gap-2">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <div key={index} className={cn("text-center py-2 rounded-lg text-xs font-medium", index === today ? "bg-lime-500/20 text-lime-400 border border-lime-500/30" : "bg-zinc-800/50 text-zinc-500")}>
                {day}
              </div>)}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-heading text-xl font-bold text-white">Gym Gallery</h3>
            <p className="text-sm text-zinc-400 mt-1">Latest photos shared from the gym</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.map((photo) => <div key={photo.id} className="group relative rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-zinc-700 transition-all">
              <div className="aspect-video relative overflow-hidden">
                <img src={photo.url} alt={photo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <span className={cn("absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-medium border capitalize", categoryStyles[photo.category] || categoryStyles.workout)}>
                  {photo.category}
                </span>
              </div>

              <div className="p-4">
                <h4 className="font-medium text-white truncate">{photo.title}</h4>
                <div className="flex items-center justify-between mt-2 gap-4">
                  <p className="text-xs text-zinc-500 truncate">
                    {photo.uploadedBy?.name || "Gym Team"}
                  </p>
                  <p className="text-xs text-zinc-500 whitespace-nowrap">
                    {formatDate(photo.uploadedAt)}
                  </p>
                </div>
              </div>
            </div>)}
        </div>

        {photos.length === 0 && <div className="text-center py-12">
            <ImageIcon className="size-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400">No photos available yet</p>
          </div>}
      </div>
    </div>;
}
