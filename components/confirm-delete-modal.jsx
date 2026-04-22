"use client";
import * as React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
export function ConfirmDeleteModal({ open, onOpenChange, onConfirm, title, description, itemName, itemType = "client", isLoading = false }) {
	const defaultTitle = itemType === "client" ? "Delete Client" : "Delete Photo";
	const defaultDescription = itemType === "client" ? "This action cannot be undone. This will permanently delete the client and remove all associated data from our servers." : "This action cannot be undone. This will permanently delete this photo from the system.";
	return <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="border-0 bg-zinc-900/95 backdrop-blur-xl p-0 overflow-hidden max-w-md shadow-2xl shadow-black/50">
        {	/* Top glow effect */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent" />
        
        { /* Close button */}
        <button onClick={() => onOpenChange(false)} className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors z-10">
          <X className="size-4" />
          <span className="sr-only">Close</span>
        </button>

        { /* Icon section */}
        <div className="flex justify-center pt-8 pb-2">
          <div className="relative">
            { /* Pulsing glow effect */}
            <div className="absolute inset-0 rounded-full bg-red-500/20 blur-xl animate-pulse" />
            <div className="relative flex items-center justify-center size-16 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30">
              <AlertTriangle className="size-8 text-red-500" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <AlertDialogHeader className="px-6 pb-2 text-center">
          <AlertDialogTitle className="text-xl font-semibold text-white">
            {title || defaultTitle}
          </AlertDialogTitle>
          {itemName && <div className="mt-3 px-4 py-2.5 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
              <p className="text-sm text-zinc-400">
                {itemType === "client" ? "Client" : "Photo"}:{" "}
                <span className="text-white font-medium">{itemName}</span>
              </p>
            </div>}
          <AlertDialogDescription className="text-zinc-400 mt-3 text-sm leading-relaxed">
            {description || defaultDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="px-6 pb-6 pt-4 flex-col sm:flex-row gap-3">
          <AlertDialogCancel className={cn("flex-1 h-11 rounded-lg font-medium transition-all duration-200", "bg-zinc-800 text-white border-zinc-700", "hover:bg-zinc-700 hover:border-zinc-600", "focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900")}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={(e) => {
 e.preventDefault();
		onConfirm();
	}} disabled={isLoading} className={cn("flex-1 h-11 rounded-lg font-medium transition-all duration-200", "bg-gradient-to-r from-red-600 to-red-500 text-white border-0", "hover:from-red-500 hover:to-red-400 hover:shadow-lg hover:shadow-red-500/25", "focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900", "disabled:opacity-50 disabled:cursor-not-allowed")}>
            {isLoading ? <span className="flex items-center gap-2">
                <svg className="animate-spin size-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Deleting...
              </span> : <span className="flex items-center gap-2">
                <Trash2 className="size-4" />
                Delete
              </span>}
          </AlertDialogAction>
        </AlertDialogFooter>

        {	/* Bottom decorative line */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
      </AlertDialogContent>
    </AlertDialog>;
 }
