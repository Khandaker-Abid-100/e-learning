"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authLogin } from "@/lib/auth";
import toast from "react-hot-toast";
import { Eye, EyeOff, BookOpen, Lock, Mail } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      await authLogin(form);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex w-[44%] bg-gradient-to-br from-[#071828] via-[#0d3460] to-[#1a5276] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full border border-white/5 translate-x-20 -translate-y-20" />
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full border border-white/5 translate-x-10 -translate-y-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#7ec8e3]" />
            </div>
            <div>
              <p className="font-bold text-white text-base leading-none">Noboni</p>
              <p className="text-[#7ec8e3] text-sm italic">EduCare</p>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white leading-tight mb-4">
            Learn without<br />
            <span className="italic text-[#7ec8e3]">limits.</span><br />
            Grow every day.
          </h1>
          <p className="text-white/50 text-sm leading-relaxed max-w-xs">
            Professional LMS platform for students, educators, and institutions.
          </p>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-0 border-t border-white/10 pt-6">
          {[["12K+", "Learners"], ["340+", "Courses"], ["98%", "Satisfaction"]].map(([num, lbl]) => (
            <div key={lbl} className="text-center border-r last:border-0 border-white/10">
              <div className="text-xl font-bold text-white">{num}</div>
              <div className="text-white/40 text-[10px] uppercase tracking-widest mt-1">{lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="text-xs font-semibold tracking-widest uppercase text-slate-400 mb-2">Admin Portal</p>
            <h2 className="text-2xl font-bold text-[#071828] mb-1">Sign in to your account</h2>
            <p className="text-sm text-slate-500">Access your dashboard and manage your LMS.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 outline-none focus:border-[#52a8c8] focus:ring-2 focus:ring-[#52a8c8]/10 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 outline-none focus:border-[#52a8c8] focus:ring-2 focus:ring-[#52a8c8]/10 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-xs text-[#0d3460] font-medium hover:underline">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#071828] hover:bg-[#0d2d48] text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#0d3460] font-medium hover:underline">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
