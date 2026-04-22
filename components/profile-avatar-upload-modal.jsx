"use client";

import { Camera, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProfileAvatarUploadModal({
	open,
	onClose,
	onSubmit,
	onFileSelect,
	onClearSelection,
	fileInputRef,
	preview,
	isUploading,
	error,
	title = "Update Profile Photo",
	description = "Choose an image from your device, preview it, and upload it as your profile picture."
}) {
	if (!open) {
		return null;
	}

	const openFilePicker = () => {
		if (!fileInputRef.current) {
			return;
		}

		fileInputRef.current.value = "";
		fileInputRef.current.click();
	};

	return <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

        <div className="p-6">
          <div className="flex items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">{title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{description}</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
              <X className="size-5" />
            </button>
          </div>

          {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Profile Picture</label>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={onFileSelect} className="hidden" />

              {preview ? <div className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-700 bg-zinc-950">
                  <img src={preview} alt="Selected profile preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={onClearSelection} className="absolute top-3 right-3 p-2 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors">
                    <X className="size-4" />
                  </button>
                </div> : <button type="button" onClick={openFilePicker} className={cn("w-full aspect-square rounded-2xl border-2 border-dashed border-zinc-700", "flex flex-col items-center justify-center gap-3", "hover:border-lime-500/50 hover:bg-lime-500/5 transition-all")}>
                  <div className="size-14 rounded-2xl bg-zinc-800 flex items-center justify-center">
                    <Camera className="size-7 text-zinc-400" />
                  </div>
                  <div className="text-center px-6">
                    <p className="text-sm text-white font-medium">Select image from device</p>
                    <p className="text-xs text-zinc-500 mt-1">PNG, JPG, JPEG, or WEBP</p>
                  </div>
                </button>}
            </div>

            {preview && <Button type="button" onClick={openFilePicker} variant="outline" className="w-full h-11 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                Choose Another Image
              </Button>}

            <div className="flex gap-3 pt-2">
              <Button type="button" onClick={onClose} disabled={isUploading} variant="outline" className="flex-1 h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                Cancel
              </Button>
              <Button type="submit" disabled={isUploading || !preview} className={cn("flex-1 h-12 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "disabled:opacity-50")}>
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
    </div>;
}
