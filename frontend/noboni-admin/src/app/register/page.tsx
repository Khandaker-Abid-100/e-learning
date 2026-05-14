"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authRegister } from "@/lib/auth";
import toast from "react-hot-toast";
import { Eye, EyeOff, BookOpen, User, Mail, Lock } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("All fields are required.");
      return;
    }
    setLoading(true);
    try {
      await authRegister(form);
      toast.success("Account created! Please log in.");
      router.push("/login");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 bg-[#071828] rounded-xl flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-[#7ec8e3]" />
          </div>
          <div>
            <p className="font-bold text-[#071828] text-sm leading-none">Noboni EduCare</p>
            <p className="text-slate-400 text-xs">Admin Registration</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-[#071828] mb-1">Create Admin Account</h2>
        <p className="text-sm text-slate-500 mb-6">Register to manage your LMS platform.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: "Full Name", id: "name", type: "text", icon: User, key: "name" as const },
            { label: "Email Address", id: "email", type: "email", icon: Mail, key: "email" as const },
          ].map(({ label, id, type, icon: Icon, key }) => (
            <div key={id}>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">{label}</label>
              <div className="relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={type}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 outline-none focus:border-[#52a8c8] focus:ring-2 focus:ring-[#52a8c8]/10 transition"
                />
              </div>
            </div>
          ))}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 outline-none focus:border-[#52a8c8] focus:ring-2 focus:ring-[#52a8c8]/10 transition"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#071828] hover:bg-[#0d2d48] text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition disabled:opacity-60 mt-2"
          >
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="text-[#0d3460] font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
