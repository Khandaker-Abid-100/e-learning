"use client";
import { useEffect, useState } from "react";
import { getAllUsers, createTeacher } from "@/lib/services";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import toast from "react-hot-toast";
import { Search, GraduationCap } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────
interface Teacher {
  _id: string;
  name: string;
  email: string;
  role: string;
  subject?: string;
  isActive?: boolean;
  createdAt?: string;
}

interface TeacherForm {
  name: string;
  email: string;
  password: string;
  subject: string;
}

const AVATAR_COLORS = [
  "bg-teal-400",
  "bg-purple-400",
  "bg-blue-400",
  "bg-rose-400",
  "bg-amber-400",
] as const;

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

// ── Component ─────────────────────────────────────────────────
export default function TeachersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<TeacherForm>({ name: "", email: "", password: "", subject: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res: unknown = await getAllUsers();
      const raw = (res as { data?: unknown })?.data ?? res;
      const all: Teacher[] = Array.isArray(raw) ? (raw as Teacher[]) : [];
      setTeachers(all.filter((u) => u.role === "teacher"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error("Name, email and password are required.");
      return;
    }
    setSaving(true);
    try {
      await createTeacher({
        name: form.name,
        email: form.email,
        password: form.password,
        subject: form.subject || undefined,
      });
      toast.success("Teacher created!");
      setAddOpen(false);
      setForm({ name: "", email: "", password: "", subject: "" });
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to create teacher.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = teachers.filter(
    (t) =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-60 flex flex-col min-h-screen">
        <Topbar
          title="Teachers"
          onMenuClick={() => setSidebarOpen(true)}
          actionLabel="Add Teacher"
          onAction={() => setAddOpen(true)}
        />

        <div className="p-6 flex-1">
          {/* Info banner */}
          <div className="mb-5 bg-gradient-to-r from-[#0d2d48] to-[#1a5276] rounded-2xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-[#7ec8e3]/15 border border-[#7ec8e3]/25 rounded-xl flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-[#7ec8e3]" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Teacher Management</p>
              <p className="text-white/50 text-xs mt-0.5">
                Add teachers by name and email. They can create courses and manage students.
              </p>
            </div>
          </div>

          {/* Table card */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-wrap gap-3">
              <div className="flex items-center gap-2 font-semibold text-[#071828] text-sm">
                <GraduationCap className="w-4 h-4 text-slate-400" />
                All Teachers
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-[#52a8c8] w-52 transition"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    {["Teacher", "Email", "Subject", "Status", "Date Added"].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 bg-slate-100 rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                        No teachers found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t, i) => (
                      <tr key={t._id} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                            >
                              {initials(t.name)}
                            </div>
                            <span className="font-medium text-sm text-[#071828]">{t.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">{t.email}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-2.5 py-0.5">
                            {t.subject ?? "General"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                              t.isActive !== false
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {t.isActive !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {formatDate(t.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ── Add Teacher Modal ── */}
      <Modal title="Add New Teacher" open={addOpen} onClose={() => setAddOpen(false)}>
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-700">
          ℹ️ Teacher will receive login credentials to manage courses and students.
        </div>
        <FormField
          label="Full Name" id="tname"
          value={form.name} onChange={(v) => setForm({ ...form, name: v })} required
        />
        <FormField
          label="Email Address" id="temail" type="email"
          value={form.email} onChange={(v) => setForm({ ...form, email: v })} required
        />
        <FormField
          label="Password" id="tpass" type="password"
          value={form.password} onChange={(v) => setForm({ ...form, password: v })} required
        />
        <FormField
          label="Subject / Department" id="tsubject"
          value={form.subject} onChange={(v) => setForm({ ...form, subject: v })}
          placeholder="e.g. Computer Science"
        />
        <div className="flex justify-end gap-3 mt-2">
          <button
            onClick={() => setAddOpen(false)}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={saving}
            className="px-4 py-2 bg-[#071828] text-white rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-1.5"
          >
            {saving && (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Add Teacher
          </button>
        </div>
      </Modal>
    </>
  );
}
