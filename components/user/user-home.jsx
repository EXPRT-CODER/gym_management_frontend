"use client";

import { useEffect, useRef, useState } from "react";
import ReactEasyCrop from "react-easy-crop";
import {
	Calendar,
	Check,
	CreditCard,
	Crown,
	Dumbbell,
	Image as ImageIcon,
	Loader2,
	Shield,
	Target,
	Trash2,
	Upload,
	X,
	ZoomIn,
	ZoomOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import { api, fetchApi, uploadFile } from "@/lib/api";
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

const emptyUploadState = {
	title: "",
	category: "workout",
	file: null,
	preview: ""
};

export function UserHome() {
	const [profile, setProfile] = useState(null);
	const [photos, setPhotos] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");
	const [showUploadModal, setShowUploadModal] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState("");
	const [uploadData, setUploadData] = useState(emptyUploadState);
	const [showCropModal, setShowCropModal] = useState(false);
	const [cropData, setCropData] = useState({
		crop: { x: 0, y: 0 },
		zoom: 1,
		croppedAreaPixels: null
	});
	const [deleteModal, setDeleteModal] = useState({
		open: false,
		photo: null
	});
	const [isDeleting, setIsDeleting] = useState(false);
	const fileInputRef = useRef(null);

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

	useEffect(() => {
		loadData();
	}, []);

	useEffect(() => {
		return () => {
			if (uploadData.preview) {
				URL.revokeObjectURL(uploadData.preview);
			}
		};
	}, [uploadData.preview]);

	const resetUploadData = () => {
		if (uploadData.preview) {
			URL.revokeObjectURL(uploadData.preview);
		}

		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}

		setUploadData(emptyUploadState);
		setCropData({
			crop: { x: 0, y: 0 },
			zoom: 1,
			croppedAreaPixels: null
		});
		setShowCropModal(false);
	};

	const closeUploadModal = () => {
		if (isUploading) {
			return;
		}

		resetUploadData();
		setUploadError("");
		setShowUploadModal(false);
	};

	const handleFileSelect = (event) => {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		}

		if (uploadData.preview) {
			URL.revokeObjectURL(uploadData.preview);
		}

		setUploadData((prev) => ({
			...prev,
			file,
			preview: URL.createObjectURL(file)
		}));
		setShowCropModal(true);
	};

	const getCroppedImage = async (sourceFile, pixels) => {
		const canvas = document.createElement("canvas");
		const image = new Image();

		return new Promise((resolve, reject) => {
			image.onload = () => {
				try {
					const ctx = canvas.getContext("2d");

					if (!ctx) {
						reject(new Error("Could not get canvas context"));
						return;
					}

					const pixelRatio = window.devicePixelRatio || 1;
					canvas.width = Math.floor(pixels.width) * pixelRatio;
					canvas.height = Math.floor(pixels.height) * pixelRatio;
					ctx.scale(pixelRatio, pixelRatio);

					ctx.drawImage(
						image,
						Math.floor(pixels.x),
						Math.floor(pixels.y),
						Math.floor(pixels.width),
						Math.floor(pixels.height),
						0,
						0,
						Math.floor(pixels.width),
						Math.floor(pixels.height)
					);

					canvas.toBlob(
						(blob) => {
							if (!blob) {
								reject(new Error("Failed to create blob"));
								return;
							}

							resolve(
								new File([blob], sourceFile.name, {
									type: "image/jpeg"
								})
							);
						},
						"image/jpeg",
						0.95
					);
				} catch (error) {
					reject(error);
				}
			};

			image.onerror = () => {
				reject(new Error("Failed to load image"));
			};
			image.src = URL.createObjectURL(sourceFile);
		});
	};

	const handleCropComplete = async () => {
		if (!uploadData.file || !cropData.croppedAreaPixels) {
			return;
		}

		try {
			const croppedFile = await getCroppedImage(
				uploadData.file,
				cropData.croppedAreaPixels
			);

			if (uploadData.preview) {
				URL.revokeObjectURL(uploadData.preview);
			}

			setUploadData((prev) => ({
				...prev,
				file: croppedFile,
				preview: URL.createObjectURL(croppedFile)
			}));
			setShowCropModal(false);
		} catch {
			setUploadError("Failed to crop image. Please choose another image.");
			setShowCropModal(false);
		}
	};

	const handleUploadPhoto = async (event) => {
		event.preventDefault();

		if (!uploadData.file || !uploadData.title) {
			return;
		}

		setIsUploading(true);
		setUploadError("");
		setError("");
		setMessage("");

		const formData = new FormData();
		formData.append("img", uploadData.file);
		formData.append("title", uploadData.title);
		formData.append("category", uploadData.category);

		const result = await uploadFile(api.uploadPhoto, formData);

		if (result.success && result.data?.photo) {
			setPhotos((prev) => [result.data.photo, ...prev]);
			setMessage(result.data.message || "Image uploaded successfully.");
			resetUploadData();
			setUploadError("");
			setShowUploadModal(false);
		} else {
			setUploadError(result.error || "Image upload failed.");
		}

		setIsUploading(false);
	};

	const handleDeletePhoto = async () => {
		if (!deleteModal.photo || deleteModal.photo.uploadedBy?.id !== profile?.id) {
			return;
		}

		setIsDeleting(true);
		setError("");
		setMessage("");

		const result = await fetchApi(api.photoById(deleteModal.photo.id), {
			method: "DELETE"
		});

		if (result.success) {
			setPhotos((prev) =>
				prev.filter((photo) => photo.id !== deleteModal.photo.id)
			);
			setMessage(result.data?.message || "Image deleted successfully.");
			setDeleteModal({
				open: false,
				photo: null
			});
		} else {
			setError(result.error || "Failed to delete image.");
		}

		setIsDeleting(false);
	};

	if (isLoading) {
		return (
			<div className="flex h-64 items-center justify-center">
				<p className="text-zinc-400">Loading your dashboard...</p>
			</div>
		);
	}

	if (!profile) {
		return (
			<div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
				{error || "Unable to load user profile."}
			</div>
		);
	}

	const today = new Date().getDay();
	const todaySchedule = muscleSchedule[today];
	const hasAssignedMembership = profile.membership.type !== "Unassigned";
	const ownPhotoCount = photos.filter(
		(photo) => photo.uploadedBy?.id === profile.id
	).length;
	const hasPhotoCapacity = ownPhotoCount < 3;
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

	return (
		<div className="space-y-8">
			{error && (
				<div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
					{error}
				</div>
			)}

			{message && (
				<div className="rounded-xl border border-lime-500/20 bg-lime-500/10 p-4 text-sm text-lime-400">
					{message}
				</div>
			)}

			<div className="relative overflow-hidden rounded-2xl border border-lime-500/20 bg-gradient-to-br from-lime-500/10 via-lime-600/5 to-transparent p-6 lg:p-8">
				<div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-lime-500/5 blur-3xl" />

				<div className="relative">
					<h2 className="mb-2 font-heading text-2xl font-bold text-white lg:text-3xl">
						Welcome back, {profile.name.split(" ")[0]}!
					</h2>
					{hasAssignedMembership ? (
						<p className="mb-6 text-zinc-400">
							Your {profile.membership.type} membership is currently{" "}
							{profile.membership.status.toLowerCase()} and renews on{" "}
							{formatDate(profile.membership.expiryDate)}.
						</p>
					) : (
						<p className="mb-6 text-zinc-400">
							Your membership will appear here after the management team assigns
							your plan and fee status.
						</p>
					)}

					<div className="inline-flex items-center gap-2 rounded-xl border border-lime-500/20 bg-lime-500/10 px-4 py-2 text-sm font-medium text-lime-400">
						<Dumbbell className="size-4" />
						Stay consistent this week
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{quickStats.map((stat) => (
					<div
						key={stat.label}
						className={cn(
							"rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5",
							"transition-colors hover:border-zinc-700"
						)}
					>
						<div className="mb-3 flex items-center gap-3">
							<div
								className={cn(
									"flex size-10 items-center justify-center rounded-xl",
									stat.color === "lime" && "bg-lime-500/10 text-lime-400",
									stat.color === "orange" &&
										"bg-orange-500/10 text-orange-400",
									stat.color === "blue" && "bg-blue-500/10 text-blue-400",
									stat.color === "emerald" &&
										"bg-emerald-500/10 text-emerald-400"
								)}
							>
								<stat.icon className="size-5" />
							</div>
							<p className="text-sm text-zinc-400">{stat.label}</p>
						</div>
						<p className="font-heading text-xl font-bold text-white">
							{stat.value}
						</p>
					</div>
				))}
			</div>

			<div
				className={cn(
					"rounded-2xl border p-6",
					todaySchedule.color === "lime" &&
						"border-lime-500/20 bg-gradient-to-br from-lime-500/10 to-lime-600/5",
					todaySchedule.color === "blue" &&
						"border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-blue-600/5",
					todaySchedule.color === "purple" &&
						"border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-purple-600/5",
					todaySchedule.color === "orange" &&
						"border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-orange-600/5",
					todaySchedule.color === "pink" &&
						"border-pink-500/20 bg-gradient-to-br from-pink-500/10 to-pink-600/5",
					todaySchedule.color === "emerald" &&
						"border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5",
					todaySchedule.color === "zinc" &&
						"border-zinc-500/20 bg-gradient-to-br from-zinc-500/10 to-zinc-600/5"
				)}
			>
				<div className="mb-4 flex items-center gap-2">
					<Target
						className={cn(
							"size-5",
							todaySchedule.color === "lime" && "text-lime-400",
							todaySchedule.color === "blue" && "text-blue-400",
							todaySchedule.color === "purple" && "text-purple-400",
							todaySchedule.color === "orange" && "text-orange-400",
							todaySchedule.color === "pink" && "text-pink-400",
							todaySchedule.color === "emerald" && "text-emerald-400",
							todaySchedule.color === "zinc" && "text-zinc-400"
						)}
					/>
					<h3 className="font-heading text-lg font-bold text-white">
						Today&apos;s Target
					</h3>
				</div>

				<div className="flex items-center justify-between">
					<div>
						<p className="mb-2 font-heading text-2xl font-bold text-white lg:text-3xl">
							{todaySchedule.muscles}
						</p>
						<p className="text-sm text-zinc-400">
							{
								[
									"Sunday",
									"Monday",
									"Tuesday",
									"Wednesday",
									"Thursday",
									"Friday",
									"Saturday"
								][today]
							}
						</p>
					</div>

					<div
						className={cn(
							"flex size-16 items-center justify-center rounded-2xl",
							todaySchedule.color === "lime" &&
								"bg-lime-500/20 text-lime-400",
							todaySchedule.color === "blue" &&
								"bg-blue-500/20 text-blue-400",
							todaySchedule.color === "purple" &&
								"bg-purple-500/20 text-purple-400",
							todaySchedule.color === "orange" &&
								"bg-orange-500/20 text-orange-400",
							todaySchedule.color === "pink" &&
								"bg-pink-500/20 text-pink-400",
							todaySchedule.color === "emerald" &&
								"bg-emerald-500/20 text-emerald-400",
							todaySchedule.color === "zinc" &&
								"bg-zinc-500/20 text-zinc-400"
						)}
					>
						<Dumbbell className="size-8" />
					</div>
				</div>

				<div className="mt-6 border-t border-white/10 pt-6">
					<p className="mb-3 text-xs uppercase tracking-wider text-zinc-500">
						This Week
					</p>
					<div className="grid grid-cols-7 gap-2">
						{["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
							<div
								key={index}
								className={cn(
									"rounded-lg py-2 text-center text-xs font-medium",
									index === today
										? "border border-lime-500/30 bg-lime-500/20 text-lime-400"
										: "bg-zinc-800/50 text-zinc-500"
								)}
							>
								{day}
							</div>
						))}
					</div>
				</div>
			</div>

			<div>
				<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h3 className="font-heading text-xl font-bold text-white">
							Gym Gallery
						</h3>
						<p className="mt-1 text-sm text-zinc-400">
							Upload up to 3 images and see them appear in the gallery feed.
						</p>
						<p className="mt-2 text-xs text-zinc-500">
							Your uploads: {ownPhotoCount}/3
						</p>
					</div>

					<Button
						onClick={() => setShowUploadModal(true)}
						disabled={!hasPhotoCapacity}
						className={cn(
							"rounded-xl font-medium",
							"border border-lime-500/20 bg-lime-500/10 text-lime-400",
							"hover:bg-lime-500/20",
							"disabled:cursor-not-allowed disabled:opacity-60"
						)}
					>
						<Upload className="mr-2 size-4" />
						{hasPhotoCapacity ? "Upload Image" : "3 Images Uploaded"}
					</Button>
				</div>

				{!hasPhotoCapacity && (
					<div className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
						You have reached your 3 image limit. Delete one of your gallery
						images to upload another.
					</div>
				)}

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{photos.map((photo) => {
						const isOwnPhoto = photo.uploadedBy?.id === profile.id;

						return (
							<div
								key={photo.id}
								className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-all hover:border-zinc-700"
							>
								<div className="relative aspect-video overflow-hidden">
									<img
										src={photo.url}
										alt={photo.title}
										className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
									/>
									<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

									{isOwnPhoto && (
										<button
											onClick={() =>
												setDeleteModal({
													open: true,
													photo
												})
											}
											className={cn(
												"absolute top-3 right-3 rounded-lg border border-white/10 bg-black/50 p-2 text-zinc-400 backdrop-blur-sm",
												"opacity-0 transition-all duration-200 hover:border-red-500/30 hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
											)}
										>
											<Trash2 className="size-4" />
										</button>
									)}

									<span
										className={cn(
											"absolute top-3 left-3 rounded-lg border px-2.5 py-1 text-xs font-medium capitalize",
											categoryStyles[photo.category] || categoryStyles.workout
										)}
									>
										{photo.category}
									</span>
								</div>

								<div className="p-4">
									<h4 className="truncate font-medium text-white">
										{photo.title}
									</h4>
									<div className="mt-2 flex items-center justify-between gap-4">
										<p className="truncate text-xs text-zinc-500">
											{photo.uploadedBy?.name || "Gym Team"}
										</p>
										<p className="whitespace-nowrap text-xs text-zinc-500">
											{formatDate(photo.uploadedAt)}
										</p>
									</div>
								</div>
							</div>
						);
					})}
				</div>

				{photos.length === 0 && (
					<div className="py-12 text-center">
						<ImageIcon className="mx-auto mb-4 size-12 text-zinc-600" />
						<p className="text-zinc-400">No photos available yet</p>
					</div>
				)}
			</div>

			<ConfirmDeleteModal
				open={deleteModal.open}
				onOpenChange={(open) =>
					setDeleteModal({
						open,
						photo: open ? deleteModal.photo : null
					})
				}
				onConfirm={handleDeletePhoto}
				itemType="photo"
				itemName={deleteModal.photo?.title}
				isLoading={isDeleting}
			/>

			{showUploadModal && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
					<div
						className="absolute inset-0 bg-black/80 backdrop-blur-sm"
						onClick={closeUploadModal}
					/>

					<div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
						<div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

						<div className="p-6">
							<div className="mb-6 flex items-center justify-between">
								<div>
									<h3 className="font-heading text-xl font-bold text-white">
										Upload Image
									</h3>
									<p className="mt-1 text-sm text-zinc-400">
										You can upload {3 - ownPhotoCount} more{" "}
										{3 - ownPhotoCount === 1 ? "image" : "images"}.
									</p>
								</div>

								<button
									onClick={closeUploadModal}
									className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
								>
									<X className="size-5" />
								</button>
							</div>

							{uploadError && (
								<div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
									{uploadError}
								</div>
							)}

							<form onSubmit={handleUploadPhoto} className="space-y-4">
								<div>
									<label className="mb-2 block text-sm font-medium text-zinc-400">
										Image
									</label>
									<input
										ref={fileInputRef}
										type="file"
										accept="image/*"
										onChange={handleFileSelect}
										className="hidden"
									/>

									{uploadData.preview ? (
										<div className="relative aspect-video overflow-hidden rounded-xl border border-zinc-700">
											<img
												src={uploadData.preview}
												alt="Preview"
												className="h-full w-full object-cover"
											/>
											<button
												type="button"
												onClick={resetUploadData}
												className="absolute top-2 right-2 rounded-lg bg-black/60 p-1.5 text-white transition-colors hover:bg-black/80"
											>
												<X className="size-4" />
											</button>
										</div>
									) : (
										<button
											type="button"
											onClick={() => fileInputRef.current?.click()}
											className={cn(
												"flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-zinc-700",
												"transition-all hover:border-lime-500/50 hover:bg-lime-500/5"
											)}
										>
											<div className="flex size-12 items-center justify-center rounded-xl bg-zinc-800">
												<Upload className="size-6 text-zinc-400" />
											</div>
											<div className="text-center">
												<p className="text-sm font-medium text-white">
													Click to upload
												</p>
												<p className="text-xs text-zinc-500">
													PNG, JPG, or WEBP
												</p>
											</div>
										</button>
									)}
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-zinc-400">
										Title
									</label>
									<input
										type="text"
										value={uploadData.title}
										onChange={(event) =>
											setUploadData((prev) => ({
												...prev,
												title: event.target.value
											}))
										}
										placeholder="Enter image title"
										required
										className={cn(
											"h-12 w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4",
											"text-white placeholder:text-zinc-500",
											"focus:border-lime-500/50 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
										)}
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-zinc-400">
										Category
									</label>
									<select
										value={uploadData.category}
										onChange={(event) =>
											setUploadData((prev) => ({
												...prev,
												category: event.target.value
											}))
										}
										className={cn(
											"h-12 w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4",
											"text-white focus:border-lime-500/50 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
										)}
									>
										<option value="workout">Workout</option>
										<option value="event">Event</option>
										<option value="transformation">Transformation</option>
										<option value="facility">Facility</option>
									</select>
								</div>

								<div className="flex gap-3 pt-4">
									<Button
										type="button"
										onClick={closeUploadModal}
										disabled={isUploading}
										variant="outline"
										className="h-12 flex-1 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700"
									>
										Cancel
									</Button>
									<Button
										type="submit"
										disabled={isUploading || !uploadData.file}
										className={cn(
											"h-12 flex-1 rounded-xl font-semibold",
											"bg-gradient-to-r from-lime-400 to-lime-500 text-black",
											"hover:from-lime-300 hover:to-lime-400",
											"disabled:opacity-50"
										)}
									>
										{isUploading ? (
											<>
												<Loader2 className="mr-2 size-4 animate-spin" />
												Uploading...
											</>
										) : (
											<>
												<Upload className="mr-2 size-4" />
												Upload
											</>
										)}
									</Button>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}

			{showCropModal && (
				<div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
					<div
						className="absolute inset-0 bg-black/80 backdrop-blur-sm"
						onClick={() => setShowCropModal(false)}
					/>

					<div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
						<div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

						<div className="p-6">
							<div className="mb-6 flex items-center justify-between">
								<h3 className="font-heading text-xl font-bold text-white">
									Crop Image
								</h3>
								<button
									onClick={() => setShowCropModal(false)}
									className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
								>
									<X className="size-5" />
								</button>
							</div>

							<div className="relative mb-6 h-96 w-full overflow-hidden rounded-xl border border-zinc-700">
								{uploadData.preview && (
									<ReactEasyCrop
										image={uploadData.preview}
										crop={cropData.crop}
										zoom={cropData.zoom}
										aspect={16 / 9}
										onCropChange={(crop) =>
											setCropData((prev) => ({ ...prev, crop }))
										}
										onCropAreaChange={(_, croppedAreaPixels) =>
											setCropData((prev) => ({
												...prev,
												croppedAreaPixels
											}))
										}
										onZoomChange={(zoom) =>
											setCropData((prev) => ({ ...prev, zoom }))
										}
									/>
								)}
							</div>

							<div className="mb-6 flex items-center gap-4">
								<button
									type="button"
									onClick={() =>
										setCropData((prev) => ({
											...prev,
											zoom: Math.max(1, prev.zoom - 0.1)
										}))
									}
									className="rounded-lg bg-zinc-800 p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
								>
									<ZoomOut className="size-5" />
								</button>
								<div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
									<div
										className="h-full bg-gradient-to-r from-lime-400 to-lime-500 transition-all"
										style={{ width: `${((cropData.zoom - 1) / 2) * 100}%` }}
									/>
								</div>
								<button
									type="button"
									onClick={() =>
										setCropData((prev) => ({
											...prev,
											zoom: Math.min(3, prev.zoom + 0.1)
										}))
									}
									className="rounded-lg bg-zinc-800 p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
								>
									<ZoomIn className="size-5" />
								</button>
							</div>

							<div className="flex gap-3">
								<Button
									type="button"
									onClick={() => setShowCropModal(false)}
									variant="outline"
									className="h-12 flex-1 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700"
								>
									Cancel
								</Button>
								<Button
									type="button"
									onClick={handleCropComplete}
									className={cn(
										"h-12 flex-1 rounded-xl font-semibold",
										"bg-gradient-to-r from-lime-400 to-lime-500 text-black",
										"hover:from-lime-300 hover:to-lime-400"
									)}
								>
									<Check className="mr-2 size-4" />
									Confirm Crop
								</Button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
