"use client";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Dumbbell, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, fetchApi } from "@/lib/api";
import { cn } from "@/lib/utils";
export function SignupPage() {
	const [showPassword, setShowPassword] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const navigate = useNavigate();
	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError("");
		const result = await fetchApi(api.signup, {
			method: "POST",
			body: JSON.stringify({
				name,
				email,
				phone,
				password
			})
		});
		if (result.success && result.data) {
			navigate("/login");
		} else {
			setError(result.error || "Signup failed. Please try again.");
		}
		setIsLoading(false);
	};
	const passwordStrength = () => {
		if (password.length === 0) return {
			text: "",
			color: ""
		};
		if (password.length < 6) return {
			text: "Weak",
			color: "text-red-400"
		};
		if (password.length < 10) return {
			text: "Medium",
			color: "text-yellow-400"
		};
		return {
			text: "Strong",
			color: "text-lime-400"
		};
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
          Create account
        </h2>
        <p className="text-zinc-400">
          Join FitZone and start your fitness journey
        </p>
      </div>

      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Full Name
          </label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Email Address
          </label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Phone Number
          </label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Password
          </label>
          <div className="relative">
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" required className={cn("w-full h-12 px-4 pr-12 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors">
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
          {password && <p className={cn("text-xs mt-2", passwordStrength().color)}>
              Password strength: {passwordStrength().text}
            </p>}
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-start gap-3">
            <div className="size-5 rounded-md bg-zinc-900 border border-zinc-700 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Check className="size-3 text-lime-400" />
            </div>
            <p className="text-sm text-zinc-400">
              I agree to the{" "}
              <a href="#" className="text-lime-400 hover:text-lime-300">Terms of Service</a>
              {" "}and{" "}
              <a href="#" className="text-lime-400 hover:text-lime-300">Privacy Policy</a>
            </p>
          </div>
        </div>

        <Button type="submit" disabled={isLoading} className={cn("w-full h-12 rounded-xl font-semibold text-base", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40", "transition-all duration-200")}>
          {isLoading ? <span className="flex items-center gap-2">
              <svg className="animate-spin size-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Creating account...
            </span> : <span className="flex items-center gap-2">
              Create Account
              <ArrowRight className="size-5" />
            </span>}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-zinc-400">
          Already have an account?{" "}
          <Link to="/login" className="text-lime-400 hover:text-lime-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>;
 }
