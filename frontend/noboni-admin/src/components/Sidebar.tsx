"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Users,
  GraduationCap,
  BookMarked,
  LogOut,
  X,
} from "lucide-react";
import { type IconComponent } from "@/lib/types";
import { logout } from "@/lib/auth";

// Use React's own FC type with SVG props — works with any lucide icon

interface NavEntry {
  label: string;
  href: string;
  icon: IconComponent;
}

const NAV: NavEntry[] = [
  { label: "Dashboard", href: "/dashboard",          icon: LayoutDashboard as IconComponent },
  { label: "Students",  href: "/dashboard/students", icon: Users            as IconComponent },
  { label: "Teachers",  href: "/dashboard/teachers", icon: GraduationCap    as IconComponent },
  { label: "Courses",   href: "/dashboard/courses",  icon: BookMarked       as IconComponent },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "fixed top-0 left-0 h-screen w-60 bg-[#071828] flex flex-col z-50 transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-6 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#7ec8e3]/15 border border-[#7ec8e3]/25 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-[18px] h-[18px] text-[#7ec8e3]" strokeWidth={1.8} />
            </div>
            <div>
              <p
                className="font-semibold text-white text-sm leading-none"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Noboni{" "}
                <span className="text-[#7ec8e3] italic">EduCare</span>
              </p>
              <p className="text-white/30 text-[9px] uppercase tracking-widest mt-0.5">
                Admin Panel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-white/50 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="px-2 mb-2 text-[9.5px] font-semibold uppercase tracking-widest text-white/25">
            Overview
          </p>
          <NavItem
            label={NAV[0].label}
            href={NAV[0].href}
            icon={NAV[0].icon}
            active={pathname === NAV[0].href}
            onClick={onClose}
          />

          <p className="px-2 mt-5 mb-2 text-[9.5px] font-semibold uppercase tracking-widest text-white/25">
            Management
          </p>
          {NAV.slice(1).map(({ label, href, icon }) => (
            <NavItem
              key={href}
              label={label}
              href={href}
              icon={icon}
              active={pathname.startsWith(href)}
              onClick={onClose}
            />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-white/[0.07]">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition text-sm"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

// ── NavItem ────────────────────────────────────────────────────
interface NavItemProps {
  label: string;
  href: string;
  icon: IconComponent;
  active: boolean;
  onClick: () => void;
}

function NavItem({ label, href, icon: Icon, active, onClick }: NavItemProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={[
        "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-all",
        active
          ? "bg-[#7ec8e3]/15 text-[#7ec8e3] font-medium"
          : "text-white/55 hover:bg-white/5 hover:text-white/90",
      ].join(" ")}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </Link>
  );
}
