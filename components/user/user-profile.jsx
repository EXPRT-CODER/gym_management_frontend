"use client";

import { useEffect, useRef, useState } from "react";
import {
	Camera,
	Calendar,
	CreditCard,
	Crown,
	Lock,
	Mail,
	Phone,
	Settings,
	Shield,
	User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileAvatarUploadModal } from "@/components/profile-avatar-upload-modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api, fetchApi, uploadFile } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { getUserInitials, updateStoredUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const planFeatures = {
	basic: ["Gym access", "Locker room", "Free parking", "Basic equipment"],
	premium: [
		"All Basic features",
		"Group classes",
		"Personal trainer support",
		"Spa access",
		"Priority booking"
	]
};

export function UserProfile() {
	const [activeTab, setActiveTab] = useState("overview");
	const [profile, setProfile] = useState(null);
	const [plans, setPlans] = useState([]);
	const [profileForm, setProfileForm] = useState({
		name: "",
		email: "",
		phone: ""
	});
	const [passwordForm, setPasswordForm] = useState({
		currentPassword: "",
		newPassword: "",
		confirmPassword: ""
	});
	const [isLoading, setIsLoading] = useState(true);
	const [isSavingProfile, setIsSavingProfile] = useState(false);
	const [isChangingPassword, setIsChangingPassword] = useState(false);
	const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");
	const [showAvatarModal, setShowAvatarModal] = useState(false);
	const [avatarUploadError, setAvatarUploadError] = useState("");
	const [avatarUploadData, setAvatarUploadData] = useState({
		file: null,
		preview: ""
	});
	const avatarInputRef = useRef(null);

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: User
		},
		{
			id: "membership",
			label: "Membership",
			icon: Crown
		},
		{
			id: "settings",
			label: "Settings",
			icon: Settings
		}
	];

	const applyProfileState = (user) => {
		setProfile(user);
		setProfileForm({
			name: user.name,
			email: user.email,
			phone: user.phone
		});
		updateStoredUser(user);
	};

	const loadData = async () => {
		setIsLoading(true);
		setError("");

		const [profileResult, plansResult] = await Promise.all([
			fetchApi(api.userProfile),
			fetchApi(api.memberships)
		]);

		if (!profileResult.success || !plansResult.success) {
			setError(
				profileResult.error || plansResult.error || "Failed to load profile."
			);
			setIsLoading(false);
			return;
		}

		applyProfileState(profileResult.data.user);
		setPlans(plansResult.data.plans || []);
		setIsLoading(false);
	};

	useEffect(() => {
		loadData();
	}, []);

	useEffect(() => () => {
		if (avatarUploadData.preview) {
			URL.revokeObjectURL(avatarUploadData.preview);
		}
	}, [avatarUploadData.preview]);

	const handleSaveProfile = async (event) => {
		event.preventDefault();
		setIsSavingProfile(true);
		setError("");
		setMessage("");

		const result = await fetchApi(api.userProfile, {
			method: "PUT",
			body: JSON.stringify(profileForm)
		});

		if (result.success && result.data?.user) {
			applyProfileState(result.data.user);
			setMessage(result.data.message || "Profile updated successfully.");
		} else {
			setError(result.error || "Failed to update profile.");
		}

		setIsSavingProfile(false);
	};

	const handleChangePassword = async (event) => {
		event.preventDefault();
		setError("");
		setMessage("");

		if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			setError("New password and confirmation must match.");
			return;
		}

		if (passwordForm.newPassword.length < 6) {
			setError("New password must be at least 6 characters.");
			return;
		}

		setIsChangingPassword(true);

		const result = await fetchApi(api.userPassword, {
			method: "PUT",
			body: JSON.stringify({
				currentPassword: passwordForm.currentPassword,
				newPassword: passwordForm.newPassword
			})
		});

		if (result.success) {
			setMessage(result.data?.message || "Password changed successfully.");
			setPasswordForm({
				currentPassword: "",
				newPassword: "",
				confirmPassword: ""
			});
		} else {
			setError(result.error || "Failed to change password.");
		}

		setIsChangingPassword(false);
	};

	const handleAvatarSelect = (event) => {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		}

		if (!file.type.startsWith("image/")) {
			setAvatarUploadError("Please choose a valid image file.");
			event.target.value = "";
			return;
		}

		setAvatarUploadError("");

		setAvatarUploadData((prev) => {
			if (prev.preview) {
				URL.revokeObjectURL(prev.preview);
			}

			return {
				file,
				preview: URL.createObjectURL(file)
			};
		});
	};

	const resetAvatarUploadData = () => {
		setAvatarUploadData((prev) => {
			if (prev.preview) {
				URL.revokeObjectURL(prev.preview);
			}

			return {
				file: null,
				preview: ""
			};
		});
		setAvatarUploadError("");
		if (avatarInputRef.current) {
			avatarInputRef.current.value = "";
		}
	};

	const closeAvatarModal = () => {
		if (isUploadingAvatar) {
			return;
		}

		setShowAvatarModal(false);
		resetAvatarUploadData();
	};

	const handleAvatarUpload = async (event) => {
		event.preventDefault();

		if (!avatarUploadData.file) {
			setAvatarUploadError("Please select an image first.");
			return;
		}

		setIsUploadingAvatar(true);
		setError("");
		setMessage("");
		setAvatarUploadError("");

		const formData = new FormData();
		formData.append("avatar", avatarUploadData.file);

		const result = await uploadFile(api.userAvatar, formData, {
			method: "PUT"
		});

		if (result.success && result.data?.user) {
			applyProfileState(result.data.user);
			setMessage(
				result.data.message || "Profile picture updated successfully."
			);
			setShowAvatarModal(false);
			resetAvatarUploadData();
		} else {
			setAvatarUploadError(result.error || "Failed to upload profile picture.");
		}

		setIsUploadingAvatar(false);
	};

	const getMembershipColor = (type) => {
		return type?.toLowerCase() === "premium"
			? "from-blue-400 to-blue-600"
			: "from-zinc-400 to-zinc-500";
	};

	if (isLoading) {
		return <div className="flex items-center justify-center h-64">
        <p className="text-zinc-400">Loading your profile...</p>
      </div>;
	}

	if (!profile) {
		return <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
        {error || "Unable to load your profile."}
      </div>;
	}

	const currentPlanKey = profile.membership.type.toLowerCase();
	const overviewStats = [
		{
			label: "Current Plan",
			value: profile.membership.type
		},
		{
			label: "Status",
			value: profile.membership.status
		},
		{
			label: "Monthly Fee",
			value: formatCurrency(profile.membership.price)
		},
		{
			label: "Renewal",
			value: formatDate(profile.membership.expiryDate)
		}
	];

	return <div className="max-w-4xl mx-auto px-4 sm:px-0">
      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      {message && <div className="mb-6 p-4 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm">
          {message}
        </div>}

      <div className="relative mb-8">
        <div className={cn("h-24 sm:h-32 rounded-xl sm:rounded-2xl bg-gradient-to-r border", currentPlanKey === "premium" ? "from-blue-500/20 via-blue-600/10 to-blue-500/20 border-blue-500/20" : "from-zinc-500/20 via-zinc-600/10 to-zinc-500/20 border-zinc-500/20")} />

        <div className="absolute -bottom-10 sm:-bottom-12 left-4 sm:left-6">
          <Avatar className="size-20 sm:size-24 rounded-xl sm:rounded-2xl border-4 border-black shadow-xl">
            <AvatarImage src={profile.avatar || undefined} alt={profile.name} className="object-cover" />
            <AvatarFallback className={cn("text-2xl sm:text-3xl font-bold text-white", "bg-gradient-to-br flex items-center justify-center", getMembershipColor(profile.membership.type))}>
              {getUserInitials(profile.name)}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
          <span className={cn("px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-semibold capitalize flex items-center gap-1.5 sm:gap-2", currentPlanKey === "premium" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-zinc-500/20 text-zinc-300 border border-zinc-500/30")}>
            <Crown className="size-3.5 sm:size-4" />
            {profile.membership.type}
          </span>
        </div>
      </div>

      <div className="mt-12 sm:mt-14 mb-6 sm:mb-8 px-1 sm:px-6">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
          {profile.name}
        </h2>
        <p className="text-sm sm:text-base text-zinc-400">{profile.email}</p>
        <div className="mt-4">
          <Button type="button" onClick={() => setShowAvatarModal(true)} disabled={isUploadingAvatar} className={cn("h-11 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
            <Camera className="size-4 mr-2" />
            {profile.avatar ? "Change Photo" : "Upload Photo"}
          </Button>
          <p className="mt-2 text-xs text-zinc-500">
            Open the upload card, preview your image, then save it to Cloudinary as your profile picture.
          </p>
        </div>
      </div>

      <div className="flex gap-1 sm:gap-2 px-1 sm:px-6 mb-4 sm:mb-6 overflow-x-auto pb-2 -mx-1 sm:mx-0">
        {tabs.map((tab) => <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm whitespace-nowrap transition-all", activeTab === tab.id ? "bg-lime-500/10 text-lime-400 border border-lime-500/20" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50")}>
            <tab.icon className="size-3.5 sm:size-4" />
            {tab.label}
          </button>)}
      </div>

      <div className="px-1 sm:px-6">
        {activeTab === "overview" && <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {overviewStats.map((stat) => <div key={stat.label} className="p-3 sm:p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 text-center">
                  <p className="text-xs sm:text-sm text-zinc-400 mb-1">{stat.label}</p>
                  <p className="font-heading text-base sm:text-lg font-bold text-white">
                    {stat.value}
                  </p>
                </div>)}
            </div>

            <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-heading text-base sm:text-lg font-semibold text-white mb-4 sm:mb-6">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-zinc-800/50 border border-zinc-700">
                  <User className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Full Name</p>
                    <p className="text-sm sm:text-base text-white truncate">{profile.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-zinc-800/50 border border-zinc-700">
                  <Mail className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Email</p>
                    <p className="text-sm sm:text-base text-white truncate">{profile.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-zinc-800/50 border border-zinc-700">
                  <Phone className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Phone</p>
                    <p className="text-sm sm:text-base text-white truncate">{profile.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-zinc-800/50 border border-zinc-700">
                  <Calendar className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">Member Since</p>
                    <p className="text-sm sm:text-base text-white">
                      {formatDate(profile.joinDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>}

        {activeTab === "membership" && <div className="space-y-4 sm:space-y-6">
            <div className={cn("p-4 sm:p-6 rounded-xl sm:rounded-2xl border", currentPlanKey === "premium" ? "bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20" : "bg-gradient-to-br from-zinc-500/10 to-zinc-600/5 border-zinc-500/20")}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-base sm:text-lg font-semibold text-white">Current Plan</h3>
                <span className={cn("px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium capitalize", currentPlanKey === "premium" ? "bg-blue-500/20 text-blue-400" : "bg-zinc-500/20 text-zinc-300")}>
                  {profile.membership.type}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-black/20">
                  <Shield className="size-4 sm:size-5 text-lime-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-500">Status</p>
                    <p className="text-sm sm:text-base text-lime-400 font-medium">
                      {profile.membership.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-black/20">
                  <CreditCard className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-500">Monthly Fee</p>
                    <p className="text-sm sm:text-base text-white font-medium">
                      {formatCurrency(profile.membership.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-black/20">
                  <Calendar className="size-4 sm:size-5 text-zinc-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-500">Renewal Date</p>
                    <p className="text-sm sm:text-base text-white font-medium">
                      {formatDate(profile.membership.expiryDate)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 text-sm text-zinc-400">
                Your membership is managed by the gym management team. Members cannot change plans or fee status on their own.
              </div>
            </div>

            <h3 className="font-heading text-base sm:text-lg font-semibold text-white">Available Plans</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {plans.map((plan) => {
						const planKey = plan.id.toLowerCase();
						const isCurrentPlan = planKey === currentPlanKey;
						const features = planFeatures[planKey] || [];

						return <div key={plan.id} className={cn("p-4 sm:p-5 rounded-xl border relative overflow-hidden", isCurrentPlan ? "bg-lime-500/10 border-lime-500/30" : "bg-zinc-900/50 border-zinc-800")}>
                  {isCurrentPlan && <div className="absolute top-3 right-3">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-lime-500/20 text-lime-400 border border-lime-500/30">
                        Current
                      </span>
                    </div>}

                  <h4 className="font-heading text-lg font-bold text-white">{plan.name}</h4>
                  <p className="text-2xl font-bold text-white mt-2">
                    {formatCurrency(plan.price)}
                    <span className="text-sm text-zinc-400 font-normal"> / {plan.duration}</span>
                  </p>

                  <ul className="mt-4 space-y-2">
                    {features.map((feature) => <li key={feature} className="text-sm text-zinc-400 flex items-center gap-2">
                        <Shield className="size-4 text-lime-400 flex-shrink-0" />
                        {feature}
                      </li>)}
                  </ul>
                </div>;
					})}
            </div>
          </div>}

        {activeTab === "settings" && <div className="space-y-4 sm:space-y-6">
            <form onSubmit={handleSaveProfile} className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-heading text-base sm:text-lg font-semibold text-white mb-4 sm:mb-6">
                Account Settings
              </h3>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Full Name
                  </label>
                  <input type="text" value={profileForm.name} onChange={(event) => setProfileForm((prev) => ({
								...prev,
								name: event.target.value
							}))} className={cn("w-full h-10 sm:h-12 px-3 sm:px-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Email Address
                  </label>
                  <input type="email" value={profileForm.email} onChange={(event) => setProfileForm((prev) => ({
								...prev,
								email: event.target.value
							}))} className={cn("w-full h-10 sm:h-12 px-3 sm:px-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Phone Number
                  </label>
                  <input type="tel" value={profileForm.phone} onChange={(event) => setProfileForm((prev) => ({
								...prev,
								phone: event.target.value
							}))} className={cn("w-full h-10 sm:h-12 px-3 sm:px-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={isSavingProfile} className={cn("w-full sm:w-auto px-4 sm:px-6 h-10 sm:h-11 rounded-lg sm:rounded-xl font-semibold text-sm", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
                    {isSavingProfile ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </form>

            <form onSubmit={handleChangePassword} className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-heading text-base sm:text-lg font-semibold text-white mb-4 sm:mb-6">
                Change Password
              </h3>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((prev) => ({
									...prev,
									currentPassword: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="password" value={passwordForm.newPassword} onChange={(event) => setPasswordForm((prev) => ({
									...prev,
									newPassword: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="password" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((prev) => ({
									...prev,
									confirmPassword: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={isChangingPassword} className={cn("w-full sm:w-auto px-4 sm:px-6 h-10 sm:h-11 rounded-lg sm:rounded-xl font-semibold text-sm", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
                    {isChangingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </div>
            </form>
          </div>}
      </div>

      <ProfileAvatarUploadModal open={showAvatarModal} onClose={closeAvatarModal} onSubmit={handleAvatarUpload} onFileSelect={handleAvatarSelect} onClearSelection={resetAvatarUploadData} fileInputRef={avatarInputRef} preview={avatarUploadData.preview} isUploading={isUploadingAvatar} error={avatarUploadError} title={profile?.avatar ? "Change Profile Photo" : "Upload Profile Photo"} />
    </div>;
}
