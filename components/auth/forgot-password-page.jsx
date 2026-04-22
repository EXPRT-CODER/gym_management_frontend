"use client";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Dumbbell, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, fetchApi } from "@/lib/api";
import { cn } from "@/lib/utils";
export function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitted, setIsSubmitted] = useState(false);
	const [error, setError] = useState("");
	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError("");
		const result = await fetchApi(api.forgotPassword, {
			method: "POST",
			body: JSON.stringify({ email })
		});
		if (result.success) {
			setIsSubmitted(true);
		} else {
			setError(result.error || "Failed to send reset email. Please try again.");
		}
		setIsLoading(false);
	};
	if (isSubmitted) {
		return <div className="text-center">
        {		/* Mobile logo */}
        <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center justify-center size-12 rounded-xl bg-gradient-to-br from-lime-400 to-lime-500 shadow-lg shadow-lime-500/25">
            <Dumbbell className="size-6 text-black" strokeWidth={2.5} />
          </div>
        </div>

        <div className="flex justify-center mb-6">
          <div className="size-20 rounded-full bg-lime-500/10 flex items-center justify-center">
            <CheckCircle className="size-10 text-lime-400" />
          </div>
        </div>

        <h2 className="font-heading text-3xl font-bold text-white mb-4">
          Check your email
        </h2>
        <p className="text-zinc-400 mb-8 max-w-sm mx-auto">
          We&apos;ve sent a password reset link to{" "}
          <span className="text-white font-medium">{email}</span>
        </p>

        <div className="space-y-4">
          <Button onClick={() => setIsSubmitted(false)} variant="outline" className={cn("w-full h-12 rounded-xl font-medium", "bg-zinc-900 border-zinc-800 text-white", "hover:bg-zinc-800 hover:border-zinc-700")}>
            Try another email
          </Button>

          <Link to="/login" className="flex items-center justify-center gap-2 text-lime-400 hover:text-lime-300 transition-colors">
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </div>
      </div>;
 }
	return <div>
      {	/* Mobile logo */}
      <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
        <div className="flex items-center justify-center size-12 rounded-xl bg-gradient-to-br from-lime-400 to-lime-500 shadow-lg shadow-lime-500/25">
          <Dumbbell className="size-6 text-black" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-white tracking-tight">
            FitZone
          </h1>
        </div>
      </div>

      <Link to="/login" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors mb-8">
        <ArrowLeft className="size-4" />
        Back to sign in
      </Link>

      <div className="text-center lg:text-left mb-8">
        <h2 className="font-heading text-3xl font-bold text-white mb-2">
          Forgot password?
        </h2>
        <p className="text-zinc-400">
          No worries, we&apos;ll send you reset instructions
        </p>
      </div>

      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Email Address
          </label>
          <div className="relative">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className={cn("w-full h-12 pl-12 pr-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-zinc-500" />
          </div>
        </div>

        <Button type="submit" disabled={isLoading} className={cn("w-full h-12 rounded-xl font-semibold text-base", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40", "transition-all duration-200")}>
          {isLoading ? <span className="flex items-center gap-2">
              <svg className="animate-spin size-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </span> : "Reset Password"}
        </Button>
      </form>
    </div>;
 }
