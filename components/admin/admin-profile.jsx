"use client";

import { useEffect, useRef, useState } from "react";
import {
	Camera,
	Lock,
	Mail,
	Phone,
	Shield,
	User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileAvatarUploadModal } from "@/components/profile-avatar-upload-modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api, fetchApi, uploadFile } from "@/lib/api";
import { formatDate, sentenceCase } from "@/lib/formatters";
import { getDisplayRole, getUserInitials, updateStoredUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function AdminProfile() {
	const [activeTab, setActiveTab] = useState("profile");
	const [profile, setProfile] = useState(null);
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
	const [profileMessage, setProfileMessage] = useState("");
	const [securityMessage, setSecurityMessage] = useState("");
	const [error, setError] = useState("");
	const [showAvatarModal, setShowAvatarModal] = useState(false);
	const [avatarUploadError, setAvatarUploadError] = useState("");
	const [avatarUploadData, setAvatarUploadData] = useState({
		file: null,
		preview: ""
	});
	const avatarInputRef = useRef(null);

	const tabs = [
		{
			id: "profile",
			label: "Profile",
			icon: User
		},
		{
			id: "security",
			label: "Security",
			icon: Shield
		}
	];

	const visibleRole = sentenceCase(getDisplayRole(profile?.role || "admin"));

	const applyProfileState = (user) => {
		setProfile(user);
		setProfileForm({
			name: user.name,
			email: user.email,
			phone: user.phone
		});
		updateStoredUser(user);
	};

	const loadProfile = async () => {
		setIsLoading(true);
		setError("");

		const result = await fetchApi(api.userProfile);

		if (result.success && result.data?.user) {
			applyProfileState(result.data.user);
		} else {
			setError(result.error || "Failed to load profile.");
		}

		setIsLoading(false);
	};

	useEffect(() => {
		loadProfile();
	}, []);

	useEffect(() => () => {
		if (avatarUploadData.preview) {
			URL.revokeObjectURL(avatarUploadData.preview);
		}
	}, [avatarUploadData.preview]);

	const handleSaveProfile = async (event) => {
		event.preventDefault();
		setIsSavingProfile(true);
		setProfileMessage("");
		setError("");

		const result = await fetchApi(api.userProfile, {
			method: "PUT",
			body: JSON.stringify(profileForm)
		});

		if (result.success && result.data?.user) {
			applyProfileState(result.data.user);
			setProfileMessage(result.data.message || "Profile updated successfully.");
		} else {
			setError(result.error || "Failed to update profile.");
		}

		setIsSavingProfile(false);
	};

	const handleChangePassword = async (event) => {
		event.preventDefault();
		setSecurityMessage("");
		setError("");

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
			setSecurityMessage(
				result.data?.message || "Password changed successfully."
			);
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
		setProfileMessage("");
		setSecurityMessage("");
		setError("");
		setAvatarUploadError("");

		const formData = new FormData();
		formData.append("avatar", avatarUploadData.file);

		const result = await uploadFile(api.userAvatar, formData, {
			method: "PUT"
		});

		if (result.success && result.data?.user) {
			applyProfileState(result.data.user);
			setProfileMessage(
				result.data.message || "Profile picture updated successfully."
			);
			setShowAvatarModal(false);
			resetAvatarUploadData();
		} else {
			setAvatarUploadError(result.error || "Failed to upload profile picture.");
		}

		setIsUploadingAvatar(false);
	};

	if (isLoading) {
		return <div className="flex items-center justify-center h-64">
        <p className="text-zinc-400">Loading profile...</p>
      </div>;
	}

	return <div className="w-full max-w-4xl mx-auto px-4 sm:px-0">
      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      {profileMessage && <div className="mb-6 p-4 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm">
          {profileMessage}
        </div>}

      {securityMessage && <div className="mb-6 p-4 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm">
          {securityMessage}
        </div>}

      <div className="relative mb-8">
        <div className="h-24 sm:h-32 rounded-xl sm:rounded-2xl bg-gradient-to-r from-lime-500/20 via-lime-600/10 to-lime-500/20 border border-lime-500/20" />

        <div className="absolute -bottom-10 sm:-bottom-12 left-4 sm:left-6">
          <Avatar className="size-20 sm:size-24 rounded-xl sm:rounded-2xl border-4 border-black shadow-xl">
            <AvatarImage src={profile?.avatar || undefined} alt={profile?.name || "Admin"} className="object-cover" />
            <AvatarFallback className="bg-gradient-to-br from-lime-400 to-lime-500 text-2xl sm:text-3xl font-bold text-black">
              {getUserInitials(profile?.name || "Admin")}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <div className="mt-12 sm:mt-14 mb-6 sm:mb-8 px-1 sm:px-6">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
          {profile?.name}
        </h2>
        <p className="text-sm sm:text-base text-zinc-400">{profile?.email}</p>
        <p className="text-xs text-zinc-500 mt-2">
          {visibleRole} since {formatDate(profile?.joinDate)}
        </p>
        <div className="mt-4">
          <Button type="button" onClick={() => setShowAvatarModal(true)} disabled={isUploadingAvatar} className={cn("h-11 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
            <Camera className="size-4 mr-2" />
            {profile?.avatar ? "Change Photo" : "Upload Photo"}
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
        {activeTab === "profile" && <form onSubmit={handleSaveProfile} className="space-y-4 sm:space-y-6">
            <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-heading text-base sm:text-lg font-semibold text-white mb-4 sm:mb-6">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:gap-6">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="text" value={profileForm.name} onChange={(event) => setProfileForm((prev) => ({
									...prev,
									name: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="email" value={profileForm.email} onChange={(event) => setProfileForm((prev) => ({
									...prev,
									email: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="tel" value={profileForm.phone} onChange={(event) => setProfileForm((prev) => ({
									...prev,
									phone: event.target.value
								}))} className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-zinc-400 mb-1.5 sm:mb-2">
                    Role
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 sm:size-5 text-zinc-500" />
                    <input type="text" value={visibleRole} disabled className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800/50 border border-zinc-700", "text-sm sm:text-base text-zinc-400 cursor-not-allowed")} />
                  </div>
                </div>
              </div>

              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-zinc-800 flex justify-end">
                <Button type="submit" disabled={isSavingProfile} className={cn("w-full sm:w-auto px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
                  {isSavingProfile ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </form>}

        {activeTab === "security" && <form onSubmit={handleChangePassword} className="space-y-4 sm:space-y-6">
            <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-zinc-900/50 border border-zinc-800">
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
								}))} placeholder="Enter current password" className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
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
								}))} placeholder="Enter new password" className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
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
								}))} placeholder="Confirm new password" className={cn("w-full h-10 sm:h-12 pl-10 sm:pl-12 pr-3 sm:pr-4 rounded-lg sm:rounded-xl bg-zinc-800 border border-zinc-700", "text-sm sm:text-base text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                  </div>
                </div>
              </div>

              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-zinc-800 flex justify-end">
                <Button type="submit" disabled={isChangingPassword} className={cn("w-full sm:w-auto px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </div>
          </form>}
      </div>

      <ProfileAvatarUploadModal open={showAvatarModal} onClose={closeAvatarModal} onSubmit={handleAvatarUpload} onFileSelect={handleAvatarSelect} onClearSelection={resetAvatarUploadData} fileInputRef={avatarInputRef} preview={avatarUploadData.preview} isUploading={isUploadingAvatar} error={avatarUploadError} title={profile?.avatar ? "Change Profile Photo" : "Upload Profile Photo"} />
    </div>;
}
