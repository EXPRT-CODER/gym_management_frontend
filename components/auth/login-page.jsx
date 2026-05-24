"use client";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Dumbbell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, fetchApi } from "@/lib/api";
import { getHomeRoute, saveSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
export function LoginPage() {
	const [showPassword, setShowPassword] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const navigate = useNavigate();
	const handleSubmit = async (e) => {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);
		const submittedEmail = formData.get("email") || email;
		const submittedPassword = formData.get("password") || password;

		setIsLoading(true);
		setError("");
		const result = await fetchApi(api.login, {
			method: "POST",
			body: JSON.stringify({
				email: submittedEmail,
				password: submittedPassword
			})
		});
		if (result.success && result.data) {
			saveSession(result.data.user, result.data.token);
			navigate(getHomeRoute(result.data.user.role));
		} else {
			setError(result.error || "Login failed. Please try again.");
		}
		setIsLoading(false);
	};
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

      <div className="text-center lg:text-left mb-8">
        <h2 className="font-heading text-3xl font-bold text-white mb-2">
          Welcome back
        </h2>
        <p className="text-zinc-400">
          Enter your credentials to access your account
        </p>
      </div>

      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      <form onSubmit={handleSubmit} autoComplete="on" className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Email Address
          </label>
          <input id="email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-zinc-300">
              Password
            </label>
            <Link to="/forgot-password" className="text-sm text-lime-400 hover:text-lime-300 transition-colors">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required className={cn("w-full h-12 px-4 pr-12 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors">
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </div>

        <Button type="submit" disabled={isLoading} className={cn("w-full h-12 rounded-xl font-semibold text-base", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40", "transition-all duration-200")}>
          {isLoading ? <span className="flex items-center gap-2">
              <svg className="animate-spin size-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Signing in...
            </span> : <span className="flex items-center gap-2">
              Sign In
              <ArrowRight className="size-5" />
            </span>}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-lime-400 hover:text-lime-300 font-medium transition-colors">
            Create account
          </Link>
        </p>
      </div>
    </div>;
 }
