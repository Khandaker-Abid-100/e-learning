"use client";
import { useEffect, useState } from "react";
import {
  getAllUsers,
  createStudent,
  assignMultipleCourses,
  getAllCourses,
} from "@/lib/services";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import toast from "react-hot-toast";
import { Search, BookOpen, UserPlus } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────
interface Course {
  _id: string;
  id?: string;
  title: string;
  instructor?: string;
  category?: string;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  role: string;
  courses?: (Course | string)[];
}

interface AddStudentForm {
  name: string;
  email: string;
  password: string;
}

const AVATAR_COLORS = [
  "bg-blue-400",
  "bg-teal-400",
  "bg-purple-400",
  "bg-rose-400",
  "bg-amber-400",
] as const;

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function courseId(c: Course | string): string {
  return typeof c === "string" ? c : c._id ?? c.id ?? "";
}

function courseTitle(c: Course | string): string {
  return typeof c === "string" ? c : c.title;
}

// ── Component ─────────────────────────────────────────────────
export default function StudentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Add student modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<AddStudentForm>({ name: "", email: "", password: "" });
  const [saving, setSaving] = useState(false);

  // Assign courses modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigningStudent, setAssigningStudent] = useState<Student | null>(null);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [usersResult, coursesResult] = await Promise.allSettled([
        getAllUsers(),
        getAllCourses(),
      ]);

      if (usersResult.status === "fulfilled") {
        const raw: unknown = usersResult.value?.data ?? usersResult.value;
        const all: Student[] = Array.isArray(raw) ? (raw as Student[]) : [];
        setStudents(all.filter((u) => u.role === "student" || !u.role));
      }

      if (coursesResult.status === "fulfilled") {
        const raw: unknown = coursesResult.value?.data ?? coursesResult.value;
        setCourses(Array.isArray(raw) ? (raw as Course[]) : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ── Handlers ──────────────────────────────────────────────────
  const handleAddStudent = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error("All fields required.");
      return;
    }
    setSaving(true);
    try {
      await createStudent(form);
      toast.success("Student created!");
      setAddOpen(false);
      setForm({ name: "", email: "", password: "" });
      load();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to create student.");
    } finally {
      setSaving(false);
    }
  };

  const openAssign = (student: Student) => {
    setAssigningStudent(student);
    const enrolled = (student.courses ?? []).map(courseId);
    setSelectedCourseIds(enrolled);
    setAssignOpen(true);
  };

  const toggleCourse = (id: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleAssign = async () => {
    if (!assigningStudent) return;
    setAssigning(true);
    try {
      await assignMultipleCourses(assigningStudent._id, selectedCourseIds);
      toast.success("Courses assigned!");
      setAssignOpen(false);
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to assign courses.");
    } finally {
      setAssigning(false);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Render ────────────────────────────────────────────────────
  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-60 flex flex-col min-h-screen">
        <Topbar
          title="Students"
          onMenuClick={() => setSidebarOpen(true)}
          actionLabel="Add Student"
          onAction={() => setAddOpen(true)}
        />

        <div className="p-6 flex-1">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Table header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-wrap gap-3">
              <div className="flex items-center gap-2 font-semibold text-[#071828] text-sm">
                <UserPlus className="w-4 h-4 text-slate-400" />
                All Students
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

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    {["Student", "Email", "Enrolled Courses", "Actions"].map((h) => (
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
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        {Array.from({ length: 4 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 bg-slate-100 rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-400">
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((s, i) => (
                      <tr
                        key={s._id}
                        className="border-t border-slate-100 hover:bg-slate-50/50"
                      >
                        {/* Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                            >
                              {initials(s.name)}
                            </div>
                            <span className="font-medium text-sm text-[#071828]">
                              {s.name}
                            </span>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-4 py-3 text-sm text-slate-500">{s.email}</td>

                        {/* Enrolled courses */}
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {(s.courses ?? []).length === 0 ? (
                              <span className="text-xs text-slate-400 italic">—</span>
                            ) : (
                              (s.courses ?? []).map((c) => (
                                <span
                                  key={courseId(c)}
                                  className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5 font-medium"
                                >
                                  {courseTitle(c)}
                                </span>
                              ))
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <button
                            onClick={() => openAssign(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            Assign Courses
                          </button>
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

      {/* ── Add Student Modal ── */}
      <Modal title="Add New Student" open={addOpen} onClose={() => setAddOpen(false)}>
        <FormField
          label="Full Name" id="sname"
          value={form.name} onChange={(v) => setForm({ ...form, name: v })} required
        />
        <FormField
          label="Email Address" id="semail" type="email"
          value={form.email} onChange={(v) => setForm({ ...form, email: v })} required
        />
        <FormField
          label="Password" id="spass" type="password"
          value={form.password} onChange={(v) => setForm({ ...form, password: v })} required
        />
        <div className="flex justify-end gap-3 mt-2">
          <button
            onClick={() => setAddOpen(false)}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAddStudent}
            disabled={saving}
            className="px-4 py-2 bg-[#071828] text-white rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-1.5"
          >
            {saving && (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Add Student
          </button>
        </div>
      </Modal>

      {/* ── Assign Courses Modal ── */}
      <Modal
        title="Assign Courses"
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        maxWidth="max-w-lg"
      >
        {assigningStudent && (
          <p className="text-sm text-slate-500 mb-4">
            {assigningStudent.name} · {assigningStudent.email}
          </p>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-blue-700">
            {selectedCourseIds.length} course(s) selected
          </span>
          <span className="text-xs text-slate-500">Tick to enroll</span>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {courses.map((c) => {
            const id = c._id ?? c.id ?? "";
            const checked = selectedCourseIds.includes(id);
            return (
              <div
                key={id}
                onClick={() => toggleCourse(id)}
                className={[
                  "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition",
                  checked
                    ? "border-blue-400 bg-blue-50"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                ].join(" ")}
              >
                {/* Checkbox */}
                <div
                  className={[
                    "w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition",
                    checked ? "border-blue-500 bg-blue-500" : "border-slate-300",
                  ].join(" ")}
                >
                  {checked && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>

                {/* Icon */}
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-4 h-4 text-white" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#071828] truncate">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.instructor ?? ""}{c.instructor && c.category ? " · " : ""}{c.category ?? ""}
                  </p>
                </div>
              </div>
            );
          })}

          {courses.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">No courses available.</p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-5">
          <button
            onClick={() => setAssignOpen(false)}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={assigning}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60 flex items-center gap-1.5"
          >
            {assigning && (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Save Enrollment
          </button>
        </div>
      </Modal>
    </>
  );
}
