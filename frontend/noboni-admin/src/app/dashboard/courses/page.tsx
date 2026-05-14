"use client";
import { useEffect, useState } from "react";
import {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getModulesByCourse,
  createModule,
  updateModule,
  deleteModule,
  uploadVideo,
} from "@/lib/services";
import type { Course, Module } from "@/lib/types";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import toast from "react-hot-toast";
import {
  Search,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle,
} from "lucide-react";
import type { AxiosError } from "axios";

// ── Helpers ───────────────────────────────────────────────────
const GRADIENTS = [
  "from-blue-500 to-indigo-600",
  "from-teal-500 to-cyan-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-green-600",
  "from-purple-500 to-fuchsia-600",
  "from-rose-500 to-pink-600",
] as const;

function gradientFor(title: string): string {
  let h = 0;
  for (const c of title) h = (h * 31 + c.charCodeAt(0)) % GRADIENTS.length;
  return GRADIENTS[h];
}

function apiMsg(err: unknown, fallback: string): string {
  const e = err as AxiosError<{ message?: string }>;
  return e?.response?.data?.message ?? fallback;
}

// ── State shapes ──────────────────────────────────────────────
interface CourseForm {
  title: string;
  description: string;
  category: string;
  status: string;
}

interface ModuleForm {
  title: string;
  duration: string;
  description: string;
}

interface DeleteTarget {
  type: "course" | "module";
  id: string;
  name: string;
  courseId?: string;
}

// ── Component ─────────────────────────────────────────────────
export default function CoursesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Course modal
  const [courseModal, setCourseModal] = useState<"add" | "edit" | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState<CourseForm>({
    title: "", description: "", category: "", status: "Published",
  });
  const [savingCourse, setSavingCourse] = useState(false);

  // Modules (expanded per course)
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [modulesMap, setModulesMap] = useState<Record<string, Module[]>>({});

  // Module modal
  const [moduleModal, setModuleModal] = useState<"add" | "edit" | null>(null);
  const [moduleFormCourseId, setModuleFormCourseId] = useState("");
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [moduleForm, setModuleForm] = useState<ModuleForm>({
    title: "", duration: "", description: "",
  });
  const [savingModule, setSavingModule] = useState(false);

  // Video upload
  const [uploadingModuleId, setUploadingModuleId] = useState<string | null>(null);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Data loading ─────────────────────────────────────────────
  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await getAllCourses();
      const raw = res?.data ?? (res as unknown as Course[]);
      setCourses(Array.isArray(raw) ? raw : []);
    } finally {
      setLoading(false);
    }
  };

  const loadModules = async (courseId: string) => {
    try {
      const res = await getModulesByCourse(courseId);
      const raw = res?.data ?? (res as unknown as Module[]);
      setModulesMap((prev) => ({
        ...prev,
        [courseId]: Array.isArray(raw) ? raw : [],
      }));
    } catch {
      setModulesMap((prev) => ({ ...prev, [courseId]: [] }));
    }
  };

  useEffect(() => { loadCourses(); }, []);

  // ── Expand / collapse ────────────────────────────────────────
  const toggleExpand = (id: string) => {
    if (expandedCourseId === id) {
      setExpandedCourseId(null);
      return;
    }
    setExpandedCourseId(id);
    if (!modulesMap[id]) loadModules(id);
  };

  // ── Course CRUD ───────────────────────────────────────────────
  const saveCourse = async () => {
    if (!courseForm.title) { toast.error("Title is required."); return; }
    setSavingCourse(true);
    try {
      if (courseModal === "add") {
        await createCourse(courseForm);
        toast.success("Course created!");
      } else if (editingCourse) {
        const id = editingCourse._id ?? editingCourse.id ?? "";
        await updateCourse(id, courseForm);
        toast.success("Course updated!");
      }
      setCourseModal(null);
      setEditingCourse(null);
      setCourseForm({ title: "", description: "", category: "", status: "Published" });
      loadCourses();
    } catch (err) {
      toast.error(apiMsg(err, "Failed to save course."));
    } finally {
      setSavingCourse(false);
    }
  };

  // ── Module CRUD ───────────────────────────────────────────────
  const saveModule = async () => {
    if (!moduleForm.title) { toast.error("Title is required."); return; }
    setSavingModule(true);
    try {
      if (moduleModal === "add") {
        await createModule({ ...moduleForm, courseId: moduleFormCourseId });
        toast.success("Module added!");
      } else if (editingModule) {
        const id = editingModule._id ?? editingModule.id ?? "";
        await updateModule(id, moduleForm);
        toast.success("Module updated!");
      }
      setModuleModal(null);
      setEditingModule(null);
      setModuleForm({ title: "", duration: "", description: "" });
      loadModules(moduleFormCourseId);
    } catch (err) {
      toast.error(apiMsg(err, "Failed to save module."));
    } finally {
      setSavingModule(false);
    }
  };

  // ── Video upload ──────────────────────────────────────────────
  const handleVideoUpload = async (moduleId: string, courseId: string, file: File) => {
    setUploadingModuleId(moduleId);
    const fd = new FormData();
    fd.append("video", file);
    fd.append("moduleId", moduleId);
    try {
      await uploadVideo(fd);
      toast.success("Video uploaded!");
      loadModules(courseId);
    } catch (err) {
      toast.error(apiMsg(err, "Upload failed."));
    } finally {
      setUploadingModuleId(null);
    }
  };

  // ── Delete ────────────────────────────────────────────────────
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "course") {
        await deleteCourse(deleteTarget.id);
        toast.success("Course deleted.");
        loadCourses();
      } else {
        await deleteModule(deleteTarget.id);
        toast.success("Module deleted.");
        if (deleteTarget.courseId) loadModules(deleteTarget.courseId);
      }
      setDeleteTarget(null);
    } catch (err) {
      toast.error(apiMsg(err, "Delete failed."));
    } finally {
      setDeleting(false);
    }
  };

  // ── Filtered list ─────────────────────────────────────────────
  const filtered = courses.filter(
    (c) =>
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Render ────────────────────────────────────────────────────
  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-60 flex flex-col min-h-screen">
        <Topbar
          title="Courses"
          onMenuClick={() => setSidebarOpen(true)}
          actionLabel="Add Course"
          onAction={() => {
            setCourseModal("add");
            setCourseForm({ title: "", description: "", category: "", status: "Published" });
          }}
        />

        <div className="p-6 flex-1">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-wrap gap-3">
              <div className="flex items-center gap-2 font-semibold text-[#071828] text-sm">
                <BookMarked className="w-4 h-4 text-slate-400" />
                All Courses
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

            {/* Body */}
            {loading ? (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-40 bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No courses found.
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {filtered.map((c) => {
                  const id = c._id ?? c.id ?? "";
                  const expanded = expandedCourseId === id;
                  const modules = modulesMap[id] ?? [];

                  return (
                    <div key={id} className="border border-slate-200 rounded-2xl overflow-hidden">
                      {/* Course row */}
                      <div className={`bg-gradient-to-r ${gradientFor(c.title ?? "")} p-4 flex items-center gap-4`}>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-semibold text-sm truncate">{c.title}</h3>
                          <p className="text-white/60 text-xs mt-0.5">
                            {c.instructor ?? ""}{c.instructor && c.category ? " · " : ""}{c.category ?? ""}
                          </p>
                        </div>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${c.status === "Published" ? "bg-white/20 text-white" : "bg-white/10 text-white/60"}`}>
                          {c.status ?? "Draft"}
                        </span>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => {
                              setEditingCourse(c);
                              setCourseForm({
                                title: c.title ?? "",
                                description: c.description ?? "",
                                category: c.category ?? "",
                                status: c.status ?? "Published",
                              });
                              setCourseModal("edit");
                            }}
                            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
                          >
                            <Pencil className="w-3.5 h-3.5 text-white" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ type: "course", id, name: c.title ?? "" })}
                            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-red-500/40 flex items-center justify-center transition"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-white" />
                          </button>
                          <button
                            onClick={() => toggleExpand(id)}
                            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
                          >
                            {expanded
                              ? <ChevronUp className="w-3.5 h-3.5 text-white" />
                              : <ChevronDown className="w-3.5 h-3.5 text-white" />}
                          </button>
                        </div>
                      </div>

                      {/* Modules drawer */}
                      {expanded && (
                        <div className="p-4 bg-slate-50">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                              Modules ({modules.length})
                            </p>
                            <button
                              onClick={() => {
                                setModuleFormCourseId(id);
                                setModuleModal("add");
                                setModuleForm({ title: "", duration: "", description: "" });
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-[#071828] text-white text-xs font-medium rounded-lg hover:bg-[#0d2d48] transition"
                            >
                              <Plus className="w-3 h-3" />
                              Add Module
                            </button>
                          </div>

                          <div className="space-y-2">
                            {modules.length === 0 ? (
                              <p className="text-xs text-slate-400 italic py-4 text-center">
                                No modules yet. Add one above.
                              </p>
                            ) : (
                              modules.map((m, mi) => {
                                const mid = m._id ?? m.id ?? "";
                                const uploading = uploadingModuleId === mid;
                                return (
                                  <div
                                    key={mid}
                                    className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3"
                                  >
                                    <div className="w-7 h-7 bg-[#071828] rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                      {mi + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-[#071828] truncate">{m.title}</p>
                                      <p className="text-xs text-slate-400">{m.duration ?? ""}</p>
                                    </div>
                                    {m.video && (
                                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                                    )}
                                    <div className="flex gap-1.5 flex-shrink-0">
                                      {/* Video upload */}
                                      <label className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50 flex items-center justify-center cursor-pointer transition">
                                        {uploading
                                          ? <span className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                                          : <Upload className="w-3.5 h-3.5 text-slate-400" />}
                                        <input
                                          type="file"
                                          accept="video/*"
                                          className="hidden"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) handleVideoUpload(mid, id, file);
                                            e.target.value = "";
                                          }}
                                        />
                                      </label>
                                      {/* Edit */}
                                      <button
                                        onClick={() => {
                                          setEditingModule(m);
                                          setModuleFormCourseId(id);
                                          setModuleForm({
                                            title: m.title ?? "",
                                            duration: m.duration ?? "",
                                            description: m.description ?? "",
                                          });
                                          setModuleModal("edit");
                                        }}
                                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50 flex items-center justify-center transition"
                                      >
                                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                      </button>
                                      {/* Delete */}
                                      <button
                                        onClick={() =>
                                          setDeleteTarget({
                                            type: "module",
                                            id: mid,
                                            name: m.title ?? "",
                                            courseId: id,
                                          })
                                        }
                                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-red-400 hover:bg-red-50 flex items-center justify-center transition"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Course Modal ── */}
      <Modal
        title={courseModal === "add" ? "Add New Course" : "Edit Course"}
        open={!!courseModal}
        onClose={() => setCourseModal(null)}
      >
        <FormField label="Course Title" id="ctitle" value={courseForm.title} onChange={(v) => setCourseForm({ ...courseForm, title: v })} required />
        <FormField label="Description" id="cdesc" value={courseForm.description} onChange={(v) => setCourseForm({ ...courseForm, description: v })} rows={3} />
        <FormField label="Category" id="ccat" value={courseForm.category} onChange={(v) => setCourseForm({ ...courseForm, category: v })} placeholder="e.g. Technology" />
        <FormField
          label="Status" id="cstatus" value={courseForm.status}
          onChange={(v) => setCourseForm({ ...courseForm, status: v })}
          options={[
            { value: "Published", label: "Published" },
            { value: "Draft", label: "Draft" },
          ]}
        />
        <div className="flex justify-end gap-3 mt-2">
          <button onClick={() => setCourseModal(null)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={saveCourse} disabled={savingCourse} className="px-4 py-2 bg-[#071828] text-white rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-1.5">
            {savingCourse && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {courseModal === "add" ? "Create Course" : "Save Changes"}
          </button>
        </div>
      </Modal>

      {/* ── Module Modal ── */}
      <Modal
        title={moduleModal === "add" ? "Add Module" : "Edit Module"}
        open={!!moduleModal}
        onClose={() => setModuleModal(null)}
      >
        <FormField label="Module Title" id="mtitle" value={moduleForm.title} onChange={(v) => setModuleForm({ ...moduleForm, title: v })} required />
        <FormField label="Duration (e.g. 45 min / 1h 20m)" id="mdur" value={moduleForm.duration} onChange={(v) => setModuleForm({ ...moduleForm, duration: v })} />
        <FormField label="Description" id="mdesc" value={moduleForm.description} onChange={(v) => setModuleForm({ ...moduleForm, description: v })} rows={2} />
        <div className="flex justify-end gap-3 mt-2">
          <button onClick={() => setModuleModal(null)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={saveModule} disabled={savingModule} className="px-4 py-2 bg-[#071828] text-white rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-1.5">
            {savingModule && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {moduleModal === "add" ? "Add Module" : "Save Changes"}
          </button>
        </div>
      </Modal>

      {/* ── Delete Confirm ── */}
      <Modal
        title="Confirm Delete"
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 mb-5">
          Are you sure you want to delete{" "}
          <strong>&ldquo;{deleteTarget?.name}&rdquo;</strong>?{" "}
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={confirmDelete} disabled={deleting} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-1.5">
            {deleting && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}
