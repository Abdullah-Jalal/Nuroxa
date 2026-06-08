"use client";

import { useState } from "react";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const loginUser = useUserStore((state) => state.login);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const endpoint = activeTab === "login" ? "/api/users/login" : "/api/users/signup";
    const payload = activeTab === "login" 
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password, role: "CUSTOMER" };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (res.ok && data.success) {
        // Log in user in global state
        loginUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
        });
        
        onClose(); // Close modal on success
        alert(activeTab === "login" ? "Welcome back!" : "Account created successfully!");
      } else {
        setErrorMsg(data.message || "Authentication failed. Please check your credentials.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to connect to authentication server. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl text-cream mx-4 animate-in zoom-in-95 duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 text-zinc-400 hover:text-white hover:rotate-90 transition-all duration-300"
        >
          <X size={24} />
        </button>

        {/* Header Logo */}
        <div className="text-center mb-8 select-none">
          <span className="text-3xl font-extrabold tracking-widest font-logo">
            NUROXA<span className="text-amber-500">.</span>
          </span>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mt-2">
            Luxury Watch Atelier
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800 mb-6 relative">
          <button 
            onClick={() => { setActiveTab("login"); setErrorMsg(""); }}
            className={`flex-1 pb-3 text-sm font-bold tracking-widest uppercase transition-colors ${
              activeTab === "login" ? "text-amber-500 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Login
          </button>
          <button 
            onClick={() => { setActiveTab("signup"); setErrorMsg(""); }}
            className={`flex-1 pb-3 text-sm font-bold tracking-widest uppercase transition-colors ${
              activeTab === "signup" ? "text-amber-500 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Register
          </button>
          {/* Animated Tab Bar */}
          <span 
            className="absolute bottom-0 h-[2px] bg-amber-500 transition-all duration-300"
            style={{ 
              width: "50%", 
              left: activeTab === "login" ? "0%" : "50%" 
            }}
          ></span>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-800 text-red-400 rounded-xl text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Sign Up: Name Field */}
          {activeTab === "signup" && (
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 w-4 h-4 text-zinc-500" />
                <input 
                  required
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe" 
                  className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-amber-500 rounded-xl pl-12 pr-4 py-3.5 outline-none transition-all text-sm text-white placeholder-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 w-4 h-4 text-zinc-500" />
              <input 
                required
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com" 
                className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-amber-500 rounded-xl pl-12 pr-4 py-3.5 outline-none transition-all text-sm text-white placeholder-zinc-600"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 w-4 h-4 text-zinc-500" />
              <input 
                required
                type={showPassword ? "text" : "password"} 
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••" 
                className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-amber-500 rounded-xl pl-12 pr-12 py-3.5 outline-none transition-all text-sm text-white placeholder-zinc-600"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-zinc-500 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 text-black py-4 rounded-xl font-bold tracking-widest uppercase transition-colors cursor-pointer shadow-lg shadow-amber-500/10"
          >
            {loading ? "Processing..." : activeTab === "login" ? "Login" : "Register"}
          </button>
        </form>

      </div>
    </div>
  );
}
