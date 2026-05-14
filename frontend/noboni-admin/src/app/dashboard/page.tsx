"use client";
import { useEffect, useState } from "react";
import { getAllUsers, getAllCourses } from "@/lib/services";
import { getAdminProfile } from "@/lib/auth";
import type { AppUser, AdminProfile, Course } from "@/lib/types";
import { getErrorMessage } from "@/lib/types";
import StatCard from "@/components/StatCard";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import { Users, BookMarked, GraduationCap, UserCheck } from "lucide-react";
import type { IconComponent } from "@/lib/types";

const UsersIcon = Users as IconComponent;
const BookMarkedIcon = BookMarked as IconComponent;
const GraduationCapIcon = GraduationCap as IconComponent;
const UserCheckIcon = UserCheck as IconComponent;

interface Stats {
  students: number;
  teachers: number;
  courses: number;
  total: number;
}

const AVATAR_COLORS = [
  "bg-blue-400",
  "bg-teal-400",
  "bg-purple-400",
  "bg-rose-400",
  "bg-amber-400",
] as const;

const ROLE_STYLES: Record<AppUser["role"], string> = {
  admin:   "bg-purple-100 text-purple-700",
  teacher: "bg-teal-100 text-teal-700",
  student: "bg-blue-100 text-blue-700",
};

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState<Stats>({
    students: 0, teachers: 0, courses: 0, total: 0,
  });
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [recentUsers, setRecentUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersResult, coursesResult, profileResult] =
          await Promise.allSettled([
            getAllUsers(),
            getAllCourses(),
            getAdminProfile(),
          ]);

        if (usersResult.status === "fulfilled") {
          const users: AppUser[] =
            Array.isArray(usersResult.value?.data)
              ? (usersResult.value.data as AppUser[])
              : [];
          const students = users.filter((u) => u.role === "student").length;
          const teachers = users.filter((u) => u.role === "teacher").length;
          setStats((prev) => ({
            ...prev, students, teachers, total: users.length,
          }));
          setRecentUsers(users.slice(0, 5));
        }

        if (coursesResult.status === "fulfilled") {
          const courses: Course[] =
            Array.isArray(coursesResult.value?.data)
              ? (coursesResult.value.data as Course[])
              : [];
          setStats((prev) => ({ ...prev, courses: courses.length }));
        }

        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value as AdminProfile);
        }
      } catch (err) {
        console.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-60 flex flex-col min-h-screen">
        <Topbar title="Dashboard" onMenuClick={() => setSidebarOpen(true)} />

        <div className="p-6 flex-1">
          {/* Welcome banner */}
          {profile && (
            <div className="mb-6 bg-gradient-to-r from-[#071828] to-[#0d3460] rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-[#7ec8e3]/20 border border-[#7ec8e3]/30 rounded-xl flex items-center justify-center text-[#7ec8e3] font-bold text-lg flex-shrink-0">
                {initials(profile.name ?? "Admin")}
              </div>
              <div>
                <p className="text-white font-semibold text-base">
                  Welcome back, {profile.name ?? "Admin"} 👋
                </p>
                <p className="text-white/50 text-sm">{profile.email}</p>
              </div>
            </div>
          )}

          {/* Stats */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl mb-4" />
                  <div className="h-7 bg-slate-100 rounded w-16 mb-2" />
                  <div className="h-4 bg-slate-100 rounded w-24" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Total Students" value={stats.students} icon={UsersIcon}         color="blue"   />
              <StatCard label="Total Teachers" value={stats.teachers} icon={GraduationCapIcon} color="teal"   />
              <StatCard label="Total Courses"  value={stats.courses}  icon={BookMarkedIcon}    color="amber"  />
              <StatCard label="All Users"      value={stats.total}    icon={UserCheckIcon}     color="rose"   />
            </div>
          )}

          {/* Recent users */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-[#071828] text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400" /> Recent Users
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    {["User", "Email", "Role"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-400">
                        No users yet.
                      </td>
                    </tr>
                  ) : (
                    recentUsers.map((u, i) => (
                      <tr key={u._id} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                              {initials(u.name ?? "")}
                            </div>
                            <span className="font-medium text-sm text-[#071828]">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${ROLE_STYLES[u.role] ?? "bg-slate-100 text-slate-600"}`}>
                            {u.role}
                          </span>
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
    </>
  );
}
