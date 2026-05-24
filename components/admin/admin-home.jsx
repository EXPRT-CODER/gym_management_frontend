"use client";

import { useEffect, useRef, useState } from "react";
import ReactEasyCrop from "react-easy-crop";
import {
	Calendar,
	Check,
	Clock,
	Image as ImageIcon,
	Loader2,
	RefreshCw,
	Trash2,
	TrendingUp,
	Upload,
	Users,
	X,
	ZoomIn,
	ZoomOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import { api, fetchApi, uploadFile } from "@/lib/api";
import { formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const statStyles = {
	lime: {
		panel: "from-lime-500/20 to-lime-600/5 border-lime-500/20",
		icon: "bg-lime-500/10 text-lime-400"
	},
	blue: {
		panel: "from-blue-500/20 to-blue-600/5 border-blue-500/20",
		icon: "bg-blue-500/10 text-blue-400"
	},
	orange: {
		panel: "from-orange-500/20 to-orange-600/5 border-orange-500/20",
		icon: "bg-orange-500/10 text-orange-400"
	},
	emerald: {
		panel: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/20",
		icon: "bg-emerald-500/10 text-emerald-400"
	},
	red: {
		panel: "from-red-500/20 to-red-600/5 border-red-500/20",
		icon: "bg-red-500/10 text-red-400"
	},
	zinc: {
		panel: "from-zinc-500/20 to-zinc-600/5 border-zinc-500/20",
		icon: "bg-zinc-500/10 text-zinc-300"
	}
};

const categoryStyles = {
	workout: "bg-lime-500/10 text-lime-400 border-lime-500/20",
	event: "bg-blue-500/10 text-blue-400 border-blue-500/20",
	transformation: "bg-purple-500/10 text-purple-400 border-purple-500/20",
	facility: "bg-orange-500/10 text-orange-400 border-orange-500/20"
};

const emptyStats = {
	totalClients: 0,
	activeMembers: 0,
	dueFees: 0,
	newThisMonth: 0,
	expiringSoon: 0
};

export function AdminHome() {
	const [stats, setStats] = useState(emptyStats);
	const [photoList, setPhotoList] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [pageError, setPageError] = useState("");
	const [deleteModal, setDeleteModal] = useState({
		open: false,
		photo: null
	});
	const [isDeleting, setIsDeleting] = useState(false);
	const [showUploadModal, setShowUploadModal] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState("");
	const [uploadData, setUploadData] = useState({
		title: "",
		category: "workout",
		file: null,
		preview: ""
	});
	const [showCropModal, setShowCropModal] = useState(false);
	const [cropData, setCropData] = useState({
		crop: { x: 0, y: 0 },
		zoom: 1,
		croppedAreaPixels: null
	});
	const [cropPreview, setCropPreview] = useState(null);
	const fileInputRef = useRef(null);

	const loadDashboard = async () => {
		setIsLoading(true);
		setPageError("");

		const [statsResult, photosResult] = await Promise.all([
			fetchApi(api.adminStats),
			fetchApi(api.photos)
		]);

		if (!statsResult.success || !photosResult.success) {
			setPageError(
				statsResult.error || photosResult.error || "Failed to load dashboard."
			);
			setIsLoading(false);
			return;
		}

		setStats(statsResult.data.stats);
		setPhotoList(photosResult.data.photos || []);
		setIsLoading(false);
	};

	useEffect(() => {
		loadDashboard();
	}, []);

	const resetUploadData = () => {
		if (uploadData.preview) {
			URL.revokeObjectURL(uploadData.preview);
		}

		setUploadData({
			title: "",
			category: "workout",
			file: null,
			preview: ""
		});
		setCropData({
			crop: { x: 0, y: 0 },
			zoom: 1,
			croppedAreaPixels: null
		});
		setShowCropModal(false);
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

					canvas.toBlob((blob) => {
						if (!blob) {
							reject(new Error("Failed to create blob"));
							return;
						}
						const file = new File([blob], sourceFile.name, {
							type: "image/jpeg"
						});
						resolve(file);
					}, "image/jpeg", 0.95);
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
		if (
			!uploadData.file ||
			!cropData.croppedAreaPixels
		) {
			return;
		}

		const croppedFile = await getCroppedImage(
			uploadData.file,
			cropData.croppedAreaPixels
		);

		setUploadData((prev) => ({
			...prev,
			file: croppedFile,
			preview: URL.createObjectURL(croppedFile)
		}));
		setShowCropModal(false);
	};

	const handleDeletePhoto = async () => {
		if (!deleteModal.photo) {
			console.log("No photo selected for deletion");
			return;
		}

		console.log("Photo selected for deletion:", deleteModal.photo);
		setIsDeleting(true);
		setPageError("");

		try {
			const deleteUrl = api.photoById(deleteModal.photo.id);
			console.log("Delete URL:", deleteUrl);
			console.log("Photo ID:", deleteModal.photo.id, "Type:", typeof deleteModal.photo.id);

			const result = await fetchApi(deleteUrl, {
				method: "DELETE"
			});

			console.log("Delete API Response:", result);

			if (result.success) {
				console.log("Delete successful, removing from list");
				setPhotoList((prev) =>
					prev.filter((photo) => photo.id !== deleteModal.photo.id)
				);
				setDeleteModal({
					open: false,
					photo: null
				});
			} else {
				console.log("Delete failed:", result.error);
				setPageError(result.error || "Failed to delete photo");
			}
		} catch (error) {
			console.error("Delete error:", error);
			setPageError("An unexpected error occurred while deleting the photo");
		}

		setIsDeleting(false);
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

	const handleUploadPhoto = async (event) => {
		event.preventDefault();

		if (!uploadData.file || !uploadData.title) {
			return;
		}

		setIsUploading(true);
		setUploadError("");

		const formData = new FormData();
		formData.append("img", uploadData.file);
		formData.append("title", uploadData.title);
		formData.append("category", uploadData.category);

		const result = await uploadFile(api.uploadPhoto, formData);

		if (result.success && result.data?.photo) {
			setPhotoList((prev) => [result.data.photo, ...prev]);
			resetUploadData();
			setShowUploadModal(false);
		} else {
			setUploadError(result.error || "Photo upload failed.");
		}

		setIsUploading(false);
	};

	const statCards = [
		{
			label: "Total Clients",
			value: stats.totalClients,
			icon: Users,
			color: "lime"
		},
		{
			label: "Active Members",
			value: stats.activeMembers,
			icon: TrendingUp,
			color: "blue"
		},
		{
			label: "Fees Due",
			value: stats.dueFees,
			icon: Clock,
			color: "orange"
		},
		{
			label: "New This Month",
			value: stats.newThisMonth,
			icon: Calendar,
			color: "emerald"
		},
		{
			label: "Expiring Soon",
			value: stats.expiringSoon,
			icon: RefreshCw,
			color: "red"
		},
		{
			label: "Photos Uploaded",
			value: photoList.length,
			icon: ImageIcon,
			color: "zinc"
		}
	];

	if (isLoading) {
		return <div className="flex items-center justify-center h-72">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-8 text-lime-400 animate-spin" />
          <p className="text-zinc-400">Loading dashboard...</p>
        </div>
      </div>;
	}

	return <div className="space-y-8">
      {pageError && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {pageError}
        </div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => {
				const style = statStyles[stat.color];
				return <div key={stat.label} className={cn("relative p-5 rounded-2xl bg-gradient-to-br border overflow-hidden", style.panel)}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-400 mb-1">{stat.label}</p>
                  <p className="font-heading text-3xl font-bold text-white">
                    {stat.value.toLocaleString()}
                  </p>
                </div>
                <div className={cn("size-12 rounded-xl flex items-center justify-center", style.icon)}>
                  <stat.icon className="size-6" />
                </div>
              </div>
            </div>;
			})}
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="font-heading text-xl font-bold text-white">Photo Gallery</h3>
            <p className="text-sm text-zinc-400 mt-1">Manage live media from your backend gallery</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={loadDashboard} variant="outline" className="rounded-xl border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-700">
              <RefreshCw className="size-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowUploadModal(true)} className={cn("rounded-xl font-medium", "bg-lime-500/10 text-lime-400 border border-lime-500/20", "hover:bg-lime-500/20")}>
              <ImageIcon className="size-4 mr-2" />
              Upload Photo
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photoList.map((photo) => <div key={photo.id} className="group relative rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-zinc-700 transition-all">
              <div className="aspect-video relative overflow-hidden">
                <img src={photo.url} alt={photo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <button onClick={() => setDeleteModal({
								open: true,
								photo
							})} className={cn("absolute top-3 right-3 p-2 rounded-lg", "bg-black/50 backdrop-blur-sm border border-white/10", "text-zinc-400 hover:text-red-400 hover:bg-red-500/20 hover:border-red-500/30", "opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200")}>
                  <Trash2 className="size-4" />
                </button>

                <span className={cn("absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-medium border capitalize", categoryStyles[photo.category] || categoryStyles.workout)}>
                  {photo.category}
                </span>
              </div>

              <div className="p-4">
                <h4 className="font-medium text-white truncate">{photo.title}</h4>
                <div className="flex items-center justify-between mt-2 gap-4">
                  <p className="text-xs text-zinc-500 truncate">
                    {photo.uploadedBy?.name || "Unknown"}
                  </p>
                  <p className="text-xs text-zinc-500 whitespace-nowrap">
                    {formatDate(photo.uploadedAt)}
                  </p>
                </div>
              </div>
            </div>)}
        </div>

        {photoList.length === 0 && <div className="text-center py-12">
            <ImageIcon className="size-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400">No photos uploaded yet</p>
          </div>}
      </div>

      <ConfirmDeleteModal open={deleteModal.open} onOpenChange={(open) => setDeleteModal({
			open,
			photo: open ? deleteModal.photo : null
		})} onConfirm={handleDeletePhoto} itemType="photo" itemName={deleteModal.photo?.title} isLoading={isDeleting} />

      {showUploadModal && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isUploading && setShowUploadModal(false)} />

          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-xl font-bold text-white">Upload Photo</h3>
                <button onClick={() => !isUploading && setShowUploadModal(false)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                  <X className="size-5" />
                </button>
              </div>

              {uploadError && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {uploadError}
                </div>}

              <form onSubmit={handleUploadPhoto} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Photo</label>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

                  {uploadData.preview ? <div className="relative aspect-video rounded-xl overflow-hidden border border-zinc-700">
                      <img src={uploadData.preview} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={resetUploadData} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors">
                        <X className="size-4" />
                      </button>
                    </div> : <button type="button" onClick={() => fileInputRef.current?.click()} className={cn("w-full aspect-video rounded-xl border-2 border-dashed border-zinc-700", "flex flex-col items-center justify-center gap-3", "hover:border-lime-500/50 hover:bg-lime-500/5 transition-all")}>
                      <div className="size-12 rounded-xl bg-zinc-800 flex items-center justify-center">
                        <Upload className="size-6 text-zinc-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-white font-medium">Click to upload</p>
                        <p className="text-xs text-zinc-500">PNG, JPG, WEBP up to your Cloudinary limit</p>
                      </div>
                    </button>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Title</label>
                  <input type="text" value={uploadData.title} onChange={(event) => setUploadData((prev) => ({
								...prev,
								title: event.target.value
							}))} placeholder="Enter photo title" required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Category</label>
                  <select value={uploadData.category} onChange={(event) => setUploadData((prev) => ({
								...prev,
								category: event.target.value
							}))} className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")}>
                    <option value="workout">Workout</option>
                    <option value="event">Event</option>
                    <option value="transformation">Transformation</option>
                    <option value="facility">Facility</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" onClick={() => setShowUploadModal(false)} disabled={isUploading} variant="outline" className="flex-1 h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isUploading || !uploadData.file} className={cn("flex-1 h-12 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "disabled:opacity-50")}>
                    {isUploading ? <>
                        <Loader2 className="size-4 mr-2 animate-spin" />
                        Uploading...
                      </> : <>
                        <Upload className="size-4 mr-2" />
                        Upload
                      </>}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>}

      {showCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCropModal(false)} />
          <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-xl font-bold text-white">Crop Image</h3>
                <button onClick={() => setShowCropModal(false)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                  <X className="size-5" />
                </button>
              </div>

              <div className="relative w-full h-96 rounded-xl overflow-hidden border border-zinc-700 mb-6">
                {uploadData.preview && (
                  <ReactEasyCrop
                    image={uploadData.preview}
                    crop={cropData.crop}
                    zoom={cropData.zoom}
                    aspect={16 / 9}
                    onCropChange={(crop) => setCropData((prev) => ({ ...prev, crop }))}
                    onCropAreaChange={(_, croppedAreaPixels) =>
                      setCropData((prev) => ({ ...prev, croppedAreaPixels }))
                    }
                    onZoomChange={(zoom) => setCropData((prev) => ({ ...prev, zoom }))}
                  />
                )}
              </div>

              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() =>
                    setCropData((prev) => ({
                      ...prev,
                      zoom: Math.max(1, prev.zoom - 0.1)
                    }))
                  }
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                >
                  <ZoomOut className="size-5" />
                </button>
                <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-lime-400 to-lime-500 transition-all"
                    style={{ width: `${(cropData.zoom - 1) * 100}%` }}
                  />
                </div>
                <button
                  onClick={() =>
                    setCropData((prev) => ({
                      ...prev,
                      zoom: Math.min(3, prev.zoom + 0.1)
                    }))
                  }
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                >
                  <ZoomIn className="size-5" />
                </button>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={() => setShowCropModal(false)}
                  variant="outline"
                  className="flex-1 h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleCropComplete}
                  className={cn("flex-1 h-12 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}
                >
                  <Check className="size-4 mr-2" />
                  Confirm Crop
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>;
}
